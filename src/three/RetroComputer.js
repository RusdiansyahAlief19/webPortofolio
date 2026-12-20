import * as THREE from 'three';
import { warmUp } from './warmup.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

// A beige all-in-one computer like the one in the "Brainstorming Session" template,
// built from primitives so it can turn in 3D. Its screen is a canvas we type onto.
export function mountRetroComputer(container, { screenBg = ['#3d4a45', '#1f2825'] } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 3.4, 11);
  camera.lookAt(0, 1.7, 0);

  const beige = new THREE.MeshStandardMaterial({ color: '#e9ddc3', roughness: 0.62, metalness: 0 });
  const beigeDark = new THREE.MeshStandardMaterial({ color: '#d4c6a6', roughness: 0.7 });
  const black = new THREE.MeshStandardMaterial({ color: '#141414', roughness: 0.5 });

  const pc = new THREE.Group();
  scene.add(pc);
  const add = (geo, mat, x, y, z, parent = pc) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  // Case, bezel and screen recess.
  add(new RoundedBoxGeometry(3.1, 3.3, 3.0, 5, 0.2), beige, 0, 1.75, 0);
  add(new RoundedBoxGeometry(2.6, 2.05, 0.2, 4, 0.12), beigeDark, 0, 2.2, 1.45);
  add(new RoundedBoxGeometry(2.24, 1.7, 0.2, 4, 0.1), black, 0, 2.2, 1.5);

  // Curved CRT glass with a canvas texture.
  const cw = 640, ch = 480;
  const canvas = document.createElement('canvas');
  canvas.width = cw; canvas.height = ch;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const sg = new THREE.PlaneGeometry(2.08, 1.56, 24, 24);
  const pos = sg.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) / 1.04, y = pos.getY(i) / 0.78;
    pos.setZ(i, 0.07 * (1 - (x * x + y * y) / 2));
  }
  sg.computeVertexNormals();
  const screenMat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
  add(sg, screenMat, 0, 2.2, 1.6).castShadow = false;
  const glass = new THREE.MeshPhysicalMaterial({ color: '#0b0f0e', roughness: 0.06, metalness: 0.1, transparent: true, opacity: 0.22, clearcoat: 1 });
  add(sg.clone(), glass, 0, 2.2, 1.615).castShadow = false;

  // Floppy slot, vents, power LED.
  add(new THREE.BoxGeometry(0.95, 0.07, 0.06), black, 0.62, 0.72, 1.5);
  for (let i = 0; i < 6; i++) add(new THREE.BoxGeometry(0.06, 0.42, 0.05), beigeDark, -1.15 + i * 0.13, 0.72, 1.5);
  const led = add(new THREE.SphereGeometry(0.045, 12, 12), new THREE.MeshBasicMaterial({ color: '#7dff8a' }), 1.25, 0.72, 1.53);
  // Rear bulge of the CRT.
  add(new RoundedBoxGeometry(2.4, 2.3, 1.4, 4, 0.3), beige, 0, 2.05, -1.6);

  // Keyboard with instanced keys, and a mouse on a cord.
  const kb = new THREE.Group();
  kb.position.set(0, 0, 2.95);
  kb.rotation.x = 0.09;
  pc.add(kb);
  add(new RoundedBoxGeometry(3.5, 0.22, 1.25, 3, 0.06), beige, 0, 0.11, 0, kb);
  const keyGeo = new RoundedBoxGeometry(0.19, 0.1, 0.19, 2, 0.03);
  const keyMat = new THREE.MeshStandardMaterial({ color: '#f1e7d0', roughness: 0.55 });
  const keys = new THREE.InstancedMesh(keyGeo, keyMat, 4 * 14 + 1);
  const m4 = new THREE.Matrix4();
  let k = 0;
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 14; c++) {
      m4.makeTranslation(-1.43 + c * 0.22 + (r % 2) * 0.05, 0.27, -0.42 + r * 0.24);
      keys.setMatrixAt(k++, m4);
    }
  }
  m4.compose(new THREE.Vector3(0, 0.27, 0.52), new THREE.Quaternion(), new THREE.Vector3(7, 1, 1));
  keys.setMatrixAt(k, m4);
  keys.castShadow = true;
  kb.add(keys);
  add(new RoundedBoxGeometry(0.5, 0.16, 0.78, 3, 0.08), beige, 2.55, 0.08, 3.05);
  const cord = new THREE.CatmullRomCurve3([new THREE.Vector3(2.55, 0.06, 2.65), new THREE.Vector3(2.4, 0.04, 2.0), new THREE.Vector3(1.9, 0.04, 1.8), new THREE.Vector3(1.55, 0.4, 0.9)]);
  add(new THREE.TubeGeometry(cord, 40, 0.025, 6), beigeDark, 0, 0, 0);

  // Shadow catcher and lights.
  const ground = new THREE.Mesh(new THREE.CircleGeometry(4.6, 48), new THREE.ShadowMaterial({ opacity: 0.25 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);
  scene.add(new THREE.AmbientLight('#ffffff', 0.5));
  const key = new THREE.DirectionalLight('#fff3dc', 2.4);
  key.position.set(4, 8, 6);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -6; key.shadow.camera.right = 6; key.shadow.camera.top = 6; key.shadow.camera.bottom = -6;
  key.shadow.radius = 6;
  scene.add(key);
  const rim = new THREE.DirectionalLight('#9fd8ff', 1.4);
  rim.position.set(-6, 4, -5);
  scene.add(rim);
  const glow = new THREE.PointLight('#9dffd0', 3, 6, 2);
  glow.position.set(0, 2.1, 2.6);
  scene.add(glow);

  // ---- screen drawing ----
  let screen = { title: '', lines: [] };
  let typed = 0;
  let total = 0;
  let flash = 0;
  const draw = (time) => {
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, screenBg[0]); g.addColorStop(1, screenBg[1]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    ctx.textBaseline = 'top';
    const grad = ctx.createLinearGradient(0, 0, cw, 0);
    grad.addColorStop(0, '#c8ffe2'); grad.addColorStop(1, '#8fe3ff');
    ctx.fillStyle = grad;
    ctx.shadowColor = 'rgba(160,255,220,.7)'; ctx.shadowBlur = 10;
    let left = typed;
    ctx.font = '38px VT323, monospace';
    const t1 = screen.title.slice(0, Math.max(0, left)); left -= screen.title.length;
    ctx.fillText(t1, 40, 34);
    ctx.font = '29px VT323, monospace';
    let y = 96;
    for (const line of screen.lines) {
      if (left <= 0) break;
      ctx.fillText('> ' + line.slice(0, left), 48, y);
      left -= line.length;
      y += 33;
      if (y > ch - 50) break;
    }
    if (Math.floor(time / 450) % 2) ctx.fillRect(48 + 12, Math.min(y, ch - 60) + 4, 16, 26);
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(0,0,0,.22)';
    for (let sy = 0; sy < ch; sy += 4) ctx.fillRect(0, sy, cw, 2);
    const v = ctx.createRadialGradient(cw / 2, ch / 2, ch * 0.35, cw / 2, ch / 2, ch * 0.85);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.6)');
    ctx.fillStyle = v; ctx.fillRect(0, 0, cw, ch);
    if (flash > 0) { ctx.fillStyle = `rgba(220,255,240,${flash})`; ctx.fillRect(0, 0, cw, ch); }
    tex.needsUpdate = true;
  };

  // ---- loop ----
  const state = { turn: 0, mx: 0, my: 0 };
  let visible = false;
  let raf = 0;
  const clock = new THREE.Timer();
  const drawn = { typed: -1, flash: -1, blink: -1 };
  const resize = () => {
    const w = container.clientWidth, h = container.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    camera.aspect = w / h;
    camera.position.z = w / h < 0.9 ? 17 : 13.5;
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(container);
  resize();
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
  io.observe(container);
  let disposed = false;
  draw(0);
  warmUp(renderer, scene, camera, [tex], () => disposed);

  const loop = () => {
    raf = requestAnimationFrame(loop);
    if (!visible) return;
    clock.update();
    const dt = Math.min(clock.getDelta(), 0.1);
    const t = clock.getElapsed();
    typed = Math.min(total, typed + dt * 90);
    flash = Math.max(0, flash - dt * 3.5);
    // Redraw the screen texture only while it types or flashes, or when the cursor
    // blinks; the picture is otherwise identical frame to frame.
    const blink = Math.floor((t * 1000) / 450) % 2;
    if (typed !== drawn.typed || flash !== drawn.flash || blink !== drawn.blink) {
      draw(t * 1000);
      drawn.typed = typed; drawn.flash = flash; drawn.blink = blink;
    }
    pc.rotation.y += (state.turn + state.mx * 0.35 - pc.rotation.y) * 0.06;
    pc.rotation.x += (state.my * 0.12 - pc.rotation.x) * 0.06;
    pc.position.y = Math.sin(t * 1.3) * 0.06;
    led.material.color.setHSL(0.33, 1, 0.55 + Math.sin(t * 6) * 0.15);
    glow.intensity = 2.6 + Math.sin(t * 40) * 0.15 + flash * 6;
    renderer.render(scene, camera);
  };
  loop();

  const onMove = (e) => { state.mx = e.clientX / innerWidth - 0.5; state.my = e.clientY / innerHeight - 0.5; };
  window.addEventListener('pointermove', onMove);

  return {
    canvas,
    setScreen(next) {
      screen = next;
      total = next.title.length + next.lines.reduce((a, l) => a + l.length, 0);
      typed = 0;
      flash = 0.9;
    },
    setTurn(v) { state.turn = v; },
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect();
      window.removeEventListener('pointermove', onMove);
      scene.traverse((o) => { o.geometry?.dispose(); if (o.material) [].concat(o.material).forEach((m) => m.dispose()); });
      tex.dispose(); pmrem.dispose(); renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
