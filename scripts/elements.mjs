// Locks and unlocks the site's elements: template graphics, photos, project
// screenshots and documents.
//
//   elements/files/          the real files. Never committed (see .gitignore).
//   elements/elements.vault  the same files packed into one file and encrypted
//                            with AES-256-GCM. This is the only copy in git.
//
//   node scripts/elements.mjs unlock   vault -> elements/files (runs before dev and build)
//   node scripts/elements.mjs lock     elements/files -> vault (run after changing a file)
//   node scripts/elements.mjs key      print a new random key
//
// The key is read from the ELEMENTS_KEY environment variable (set it in Vercel),
// or from a line ELEMENTS_KEY=... in .env.local on your own computer.

import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const FILES = join(ROOT, 'elements', 'files');
const VAULT = join(ROOT, 'elements', 'elements.vault');
const STAMP = join(FILES, '.vault-sha256');
const MAGIC = Buffer.from('RTV-ELEMENTS-1\n');

const LOCKED_NOTE = `The pictures, photos and documents of this site are not public.
They are kept encrypted in elements/elements.vault, and dev/build needs ELEMENTS_KEY to open them.
The source code is yours to read and learn from (MIT). The elements are not part of that license.`;

const fail = (msg) => {
  console.error(`\n[elements] ${msg}\n`);
  process.exit(1);
};
const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');

function readKey() {
  let raw = process.env.ELEMENTS_KEY;
  const envFile = join(ROOT, '.env.local');
  if (!raw && existsSync(envFile)) {
    const m = readFileSync(envFile, 'utf8').match(/^\s*ELEMENTS_KEY\s*=\s*"?([^"\r\n]+)"?/m);
    if (m) raw = m[1];
  }
  if (!raw) return null;
  const key = Buffer.from(raw.trim(), 'base64');
  if (key.length !== 32) fail('ELEMENTS_KEY must be 32 bytes in base64 (make one with: node scripts/elements.mjs key).');
  return key;
}

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = join(dir, d.name);
    if (d.isDirectory()) return walk(p);
    return p === STAMP ? [] : [p];
  });
}

function lock() {
  const key = readKey();
  if (!key) fail('No ELEMENTS_KEY found. Add ELEMENTS_KEY=... to .env.local first.');
  if (!existsSync(FILES)) fail('elements/files does not exist, so there is nothing to lock.');

  const entries = walk(FILES)
    .map((p) => ({ path: relative(FILES, p).split(sep).join('/'), data: readFileSync(p) }))
    .sort((a, b) => (a.path < b.path ? -1 : 1));
  const index = Buffer.from(JSON.stringify(entries.map((e) => [e.path, e.data.length])));
  const head = Buffer.alloc(4);
  head.writeUInt32BE(index.length);
  const plain = Buffer.concat([head, index, ...entries.map((e) => e.data)]);

  // The IV is derived from the content, so locking unchanged files gives a
  // byte-identical vault and git sees no change.
  const ivKey = createHash('sha256').update('iv').update(key).digest();
  const iv = createHmac('sha256', ivKey).update(plain).digest().subarray(0, 12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const body = Buffer.concat([cipher.update(plain), cipher.final()]);
  const vault = Buffer.concat([MAGIC, iv, cipher.getAuthTag(), body]);

  writeFileSync(VAULT, vault);
  writeFileSync(STAMP, sha256(vault));
  console.log(`[elements] locked ${entries.length} files (${(vault.length / 1048576).toFixed(1)} MB) into elements/elements.vault`);
}

function unlock(force) {
  if (!existsSync(VAULT)) fail('elements/elements.vault is missing.');
  const vault = readFileSync(VAULT);
  const hash = sha256(vault);
  const stamp = existsSync(STAMP) ? readFileSync(STAMP, 'utf8').trim() : null;
  if (stamp === hash) return console.log('[elements] already unlocked');
  if (existsSync(FILES) && !force) {
    fail('elements/files does not match elements.vault. Run "npm run lock" to save your changes into the vault,\nor "node scripts/elements.mjs unlock --force" to replace elements/files with what is in the vault.');
  }

  const key = readKey();
  if (!key) fail(LOCKED_NOTE);
  if (!vault.subarray(0, MAGIC.length).equals(MAGIC)) fail('elements/elements.vault is not a vault file.');

  let at = MAGIC.length;
  const iv = vault.subarray(at, (at += 12));
  const tag = vault.subarray(at, (at += 16));
  const decipher = createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(tag);
  let plain;
  try {
    plain = Buffer.concat([decipher.update(vault.subarray(at)), decipher.final()]);
  } catch {
    fail('ELEMENTS_KEY is wrong: the vault could not be opened.');
  }

  const n = plain.readUInt32BE(0);
  const index = JSON.parse(plain.subarray(4, 4 + n).toString('utf8'));
  rmSync(FILES, { recursive: true, force: true });
  let pos = 4 + n;
  for (const [path, size] of index) {
    if (path.split('/').some((part) => part === '..' || part === '')) fail(`Unsafe path in vault: ${path}`);
    const out = join(FILES, ...path.split('/'));
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, plain.subarray(pos, (pos += size)));
  }
  writeFileSync(STAMP, hash);
  console.log(`[elements] unlocked ${index.length} files into elements/files`);
}

const [cmd, flag] = process.argv.slice(2);
if (cmd === 'lock') lock();
else if (cmd === 'unlock') unlock(flag === '--force');
else if (cmd === 'key') console.log(randomBytes(32).toString('base64'));
else fail('Usage: node scripts/elements.mjs <lock|unlock|key>');
