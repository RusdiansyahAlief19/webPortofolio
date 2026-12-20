// Every picture taken from the four PPT templates, keyed by "<template>/<name>",
// e.g. A['tv/telephone'] or A['cinema/curtain'].
//   tv/       "Group Project" template (TV static, stickers, Win95 buttons)
//   history/  "History of Computers" template (halftone computers, navy/cream)
//   desk/     "Brainstorming Session" template (meadow, folders, browser windows)
//   cinema/   "Cinema" template (red seats, curtain, audience)
// The files sit in the locked elements folder (see elements/README.md).
const ROOT = '/elements/files/tpl/';
const files = import.meta.glob('/elements/files/tpl/**/*.{webp,png}', { eager: true, import: 'default' });

export const A = Object.fromEntries(
  Object.entries(files).map(([k, v]) => [k.replace(ROOT, '').replace(/\.(webp|png)$/, ''), v]),
);
