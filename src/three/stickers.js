import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

// Template stickers as thick 3D objects that float, get pushed by the pointer and can be
// grabbed and thrown; each springs back to its place. Every sticker's outline is traced
// from its own transparency, extruded, and the original picture is laid on the front.
// Positions are template artboard units (1440 x 810).
const ART_W = 1440;
const ART_H = 810;

function loadImage(url) {
  return new Promise((ok, fail) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => ok(img);
    img.onerror = fail;
    img.src = url;
  });
}

// Outer outline of the opaque part, normalised: centre 0,0, longest side 1, y up.
function outline(img, max = 160) {
  const k = max / Math.max(img.naturalWidth, img.naturalHeight);
  const w = Math.max(8, Math.round(img.naturalWidth * k));
  const h = Math.max(8, Math.round(img.naturalHeight * k));
  const W = w + 2;
  const H = h + 2;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, 1, 1, w, h);
  const a = g.getImageData(0, 0, W, H).data;
  const on = (x, y) => x >= 0 && y >= 0 && x < W && y < H && a[(y * W + x) * 4 + 3] > 140;
  let start = null;
  for (let y = 0; y < H && !start; y++) for (let x = 0; x < W; x++) if (on(x, y)) { start = [x, y]; break; }
  if (!start) return null;
  // Moore-neighbour tracing, clockwise on screen (y down).
  const dirs = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
  const pts = [];
  let p = start;
  let b = [start[0] - 1, start[1]];
  for (let guard = 0; guard < 40000; guard++) {
    pts.push(p);
    const i = dirs.findIndex(([dx, dy]) => p[0] + dx === b[0] && p[1] + dy === b[1]);
    let next = null;
    for (let s = 1; s <= 8; s++) {
      const j = (i + s) % 8;
      const n = [p[0] + dirs[j][0], p[1] + dirs[j][1]];
      if (on(n[0], n[1])) { const pj = (j + 7) % 8; b = [p[0] + dirs[pj][0], p[1] + dirs[pj][1]]; next = n; break; }
    }
    if (!next || (next[0] === start[0] && next[1] === start[1])) break;
    p = next;
  }
  const simple = simplify(pts, 0.9);
  const m = Math.max(w, h);
  return { w: w / m, h: h / m, p: simple.map(([x, y]) => [(x - 1 - w / 2) / m, (h / 2 - (y - 1)) / m]) };
}

// Ramer-Douglas-Peucker on the traced pixels.
function simplify(pts, eps) {
  if (pts.length < 4) return pts;
  const keep = new Uint8Array(pts.length);
  keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [s, e] = stack.pop();
    const [ax, ay] = pts[s];
    const [bx, by] = pts[e];
    const len = Math.hypot(bx - ax, by - ay) || 1;
    let far = -1;
    let at = 0;
    for (let i = s + 1; i < e; i++) {
      const d = Math.abs((bx - ax) * (ay - pts[i][1]) - (ax - pts[i][0]) * (by - ay)) / len;
      if (d > far) { far = d; at = i; }
    }
    if (far > eps) { keep[at] = 1; stack.push([s, at], [at, e]); }
  }
  return pts.filter((_, i) => keep[i]);
}

function cutout(img, shapeData) {
  const shape = new THREE.Shape(shapeData.p.map(([x, y]) => new THREE.Vector2(x, y)));
  const depth = 0.09;
  const bevel = 0.022;
  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 3, curveSegments: 4 });
  geo.translate(0, 0, -depth / 2);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + shapeData.w / 2) / shapeData.w, (pos.getY(i) + shapeData.h / 2) / shapeData.h);
  geo.computeVertexNormals();
  const tex = new THREE.Texture(img);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  const front = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55, metalness: 0.05 });
  const edge = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7, color: 0xd8d8e0 });
  return new THREE.Mesh(geo, [front, edge]);
}

export class StickerScene {
  // set: [{ url, x, y, s, r }] in artboard units
  static async create(canvas, set, { still = false } = {}) {
    const imgs = await Promise.all(set.map((s) => loadImage(s.url)));
    return new StickerScene(canvas, set, imgs, still);
  }

  constructor(canvas, set, imgs, still) {
    this.el = canvas;
    this.still = still;
    const r = (this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }));
    r.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    this.scene = new THREE.Scene();
    const pm = new THREE.PMREMGenerator(r);
    this.scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    pm.dispose();
    this.scene.environmentIntensity = 0.9;
    const key = new THREE.DirectionalLight(0xffffff, 2);
    key.position.set(-5, 8, 9);
    this.scene.add(key);
    this.camera = new THREE.PerspectiveCamera(26, 1, 1, 8000);
    this.world = new THREE.Vector3(1e5, 1e5, 0);
    this.items = [];
    set.forEach((s, i) => {
      const shape = outline(imgs[i]);
      if (!shape) return;
      const mesh = cutout(imgs[i], shape);
      mesh.userData = { s, i, rz: THREE.MathUtils.degToRad(-(s.r ?? 0)), p: new THREE.Vector3(), v: new THREE.Vector3(), spin: 0, vs: 0 };
      this.scene.add(mesh);
      this.items.push(mesh);
    });
    this.t = 0;
    this.bind();
    this.resize();
  }

  bind() {
    const ray = new THREE.Raycaster();
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const at = (e) => {
      const b = this.el.getBoundingClientRect();
      ray.setFromCamera(new THREE.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1), this.camera);
      ray.ray.intersectPlane(plane, this.world);
      return ray;
    };
    this.onMove = (e) => {
      const hit = at(e);
      if (this.held) {
        const d = this.held.userData;
        const nx = this.world.x + this.grab.x;
        const ny = this.world.y + this.grab.y;
        d.v.set((nx - d.p.x) * 14, (ny - d.p.y) * 14, 0);
        d.p.x = nx;
        d.p.y = ny;
        return;
      }
      if (e.pointerType !== 'touch') this.el.style.cursor = hit.intersectObjects(this.items)[0] ? 'grab' : '';
    };
    this.onDown = (e) => {
      const h = at(e).intersectObjects(this.items)[0];
      if (!h) return;
      e.preventDefault();
      this.held = h.object;
      const d = h.object.userData;
      this.grab = d.p.clone().sub(this.world);
      d.vs += 14;
      this.el.setPointerCapture(e.pointerId);
      this.el.style.cursor = 'grabbing';
    };
    this.onUp = () => {
      if (this.held) this.held.userData.vs += this.held.userData.v.length() * 0.006;
      this.held = null;
      this.el.style.cursor = '';
    };
    this.onLeave = () => this.world.set(1e5, 1e5, 0);
    this.el.addEventListener('pointermove', this.onMove);
    this.el.addEventListener('pointerdown', this.onDown);
    this.el.addEventListener('pointerup', this.onUp);
    this.el.addEventListener('pointercancel', this.onUp);
    this.el.addEventListener('pointerleave', this.onLeave);
  }

  resize() {
    const w = this.el.clientWidth;
    const h = this.el.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.position.z = h / 2 / Math.tan(THREE.MathUtils.degToRad(13));
    this.camera.updateProjectionMatrix();
    const u = (this.k = w / ART_W);
    this.items.forEach((m) => {
      const d = m.userData;
      d.home = new THREE.Vector3((d.s.x - ART_W / 2) * u, (ART_H / 2 - d.s.y) * u, 0);
      d.size = d.s.s * u;
      d.p.copy(d.home);
    });
  }

  frame(dt) {
    if (!this.k) return;
    dt = Math.min(dt, 0.033);
    this.t += dt;
    const t = this.t;
    const f = this.still ? 0 : 1;
    for (const m of this.items) {
      const d = m.userData;
      const hx = d.home.x + Math.sin(t * 0.6 + d.i * 2) * 8 * this.k * f;
      const hy = d.home.y + Math.cos(t * 0.75 + d.i) * 10 * this.k * f;
      if (this.held !== m) {
        d.v.x += ((hx - d.p.x) * 55 - d.v.x * 6.5) * dt;
        d.v.y += ((hy - d.p.y) * 55 - d.v.y * 6.5) * dt;
        // the pointer pushes stickers it passes over
        const dx = d.p.x - this.world.x;
        const dy = d.p.y - this.world.y;
        const q = Math.hypot(dx, dy);
        const R = d.size * 0.62;
        if (q < R && q > 0.01) {
          const g = ((R - q) / R) * 5200 * dt;
          d.v.x += (dx / q) * g;
          d.v.y += (dy / q) * g;
          d.vs += (dx > 0 ? 1 : -1) * dt * 9;
        }
        d.p.x += d.v.x * dt;
        d.p.y += d.v.y * dt;
      }
      d.vs += (-Math.sin(d.spin) * 16 - d.vs * 2.6) * dt;
      d.spin += d.vs * dt;
      m.position.set(d.p.x, d.p.y, this.held === m ? 60 * this.k : 0);
      m.scale.setScalar(d.size);
      m.rotation.set(
        -d.v.y * 0.0004 + Math.sin(t * 0.5 + d.i) * 0.16 * f,
        d.spin + Math.cos(t * 0.4 + d.i * 1.7) * 0.28 * f,
        d.rz + Math.sin(t * 0.35 + d.i) * 0.06 * f,
      );
    }
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.el.removeEventListener('pointermove', this.onMove);
    this.el.removeEventListener('pointerdown', this.onDown);
    this.el.removeEventListener('pointerup', this.onUp);
    this.el.removeEventListener('pointercancel', this.onUp);
    this.el.removeEventListener('pointerleave', this.onLeave);
    this.items.forEach((m) => { m.geometry.dispose(); m.material.forEach((x) => { x.map?.dispose(); x.dispose(); }); });
    this.renderer.dispose();
  }
}
