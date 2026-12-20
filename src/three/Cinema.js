import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import { warmUp } from './warmup.js';

// A small 3D movie theatre (the "Cinema" template in 3D): rows of red velvet seats,
// curtains, a projector beam full of dust, and a screen that plays each project.
const SW = 16, SH = 9, SZ = -15, SY = 6.2;

// One 1600x900 "frame" per project: the screenshot, or a title card when there is none.
async function projectFrame(p) {
  const c = document.createElement('canvas');
  c.width = 1600; c.height = 900;
  const g = c.getContext('2d');
  g.fillStyle = '#0b0606';
  g.fillRect(0, 0, 1600, 900);
  const img = p.image_path ? await new Promise((res) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = () => res(null);
    i.src = p.image_path;
  }) : null;
  if (img) {
    const contain = p.image_fit === 'contain';
    if (contain) { g.fillStyle = '#fff'; g.fillRect(0, 0, 1600, 900); }
    const s = contain ? Math.min(1500 / img.width, 820 / img.height) : Math.max(1600 / img.width, 900 / img.height);
    const w = img.width * s, h = img.height * s;
    g.drawImage(img, (1600 - w) / 2, contain ? (900 - h) / 2 : 0, w, h);
  } else {
    // Honest title card instead of a stock picture.
    const grad = g.createRadialGradient(800, 380, 50, 800, 450, 900);
    grad.addColorStop(0, '#3a0d0a'); grad.addColorStop(1, '#0b0606');
    g.fillStyle = grad; g.fillRect(0, 0, 1600, 900);
    g.textAlign = 'center';
    g.fillStyle = '#ff2121';
    g.font = '400 150px Gloock, Georgia, serif';
    g.fillText(p.short || p.title, 800, 430, 1440);
    g.fillStyle = '#f3e7dc';
    g.font = '500 44px Poppins, sans-serif';
    g.fillText(p.highlight || p.category, 800, 560, 1400);
    g.font = '400 30px Poppins, sans-serif';
    g.fillStyle = 'rgba(243,231,220,.6)';
    g.fillText('NOW SHOWING', 800, 250);
  }
  // Average colour, used to tint the light the screen throws on the seats.
  const s = document.createElement('canvas');
  s.width = 8; s.height = 8;
  const sg = s.getContext('2d');
  sg.drawImage(c, 0, 0, 8, 8);
  const d = sg.getImageData(0, 0, 8, 8).data;
  let r = 0, gr = 0, b = 0;
  for (let i = 0; i < d.length; i += 4) { r += d[i]; gr += d[i + 1]; b += d[i + 2]; }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return { tex, color: new THREE.Color(r / 64 / 255, gr / 64 / 255, b / 64 / 255) };
}

const screenVert = /* glsl */`
varying vec2 vUv;
void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const screenFrag = /* glsl */`
uniform sampler2D tA; uniform sampler2D tB; uniform float mixP; uniform float time; uniform float power;
varying vec2 vUv;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main() {
  vec2 uv = vUv;
  float jitter = (hash(vec2(floor(time * 24.0), 1.0)) - 0.5) * 0.002;
  uv.y += jitter;
  vec3 a = texture2D(tA, uv).rgb;
  vec3 b = texture2D(tB, uv).rgb;
  float n = hash(floor(uv * vec2(160.0, 90.0)) + floor(time * 30.0));
  float m = mixP * 1.16 - 0.08;
  float edge = smoothstep(m - 0.08, m + 0.08, n * 0.84 + uv.x * 0.16);
  vec3 col = mix(a, b, edge);
  float flash = 1.0 - abs(mixP - 0.5) * 2.0;
  col += flash * flash * 0.55;
  float grain = hash(uv * 900.0 + time * 60.0) - 0.5;
  col += grain * 0.07;
  float scratch = step(0.9985, hash(vec2(floor(uv.x * 700.0), floor(time * 8.0)))) * 0.12;
  col += scratch;
  float vig = smoothstep(0.95, 0.35, length((vUv - 0.5) * vec2(1.25, 1.6)));
  col *= mix(0.55, 1.0, vig);
  col *= 0.94 + 0.06 * sin(time * 50.0) * hash(vec2(floor(time * 9.0)));
  gl_FragColor = vec4(col * power, 1.0);
  #include <colorspace_fragment>
}`;

const beamFrag = /* glsl */`
varying vec2 vUv; uniform float time; uniform vec3 tint;
void main() {
  float along = vUv.y;
  float side = abs(vUv.x - 0.5) * 2.0;
  float a = pow(1.0 - side, 2.0) * (0.03 + 0.05 * along) * (0.85 + 0.15 * sin(time * 3.0 + vUv.x * 40.0));
  gl_FragColor = vec4(tint * 1.4 + 0.2, a);
}`;

export async function mountCinema(container, projects) {
  RectAreaLightUniformsLib.init();
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#0f0a06');
  scene.fog = new THREE.FogExp2('#0f0a06', 0.022);
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 120);
  const look = new THREE.Vector3(0, SY - 0.6, SZ);

  // ---- room ----
  const wallMat = new THREE.MeshStandardMaterial({ color: '#2a0c09', roughness: 0.85 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ color: '#1b0907', roughness: 0.95 }));
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);
  for (const side of [-1, 1]) {
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(40, 16), wallMat);
    wall.position.set(side * 13, 8, 2);
    wall.rotation.y = -side * Math.PI / 2;
    scene.add(wall);
    // Acoustic panels + warm sconces.
    for (let i = 0; i < 6; i++) {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(0.25, 6, 3.2), new THREE.MeshStandardMaterial({ color: '#3a100c', roughness: 0.9 }));
      panel.position.set(side * 12.85, 6, -12 + i * 4.6);
      scene.add(panel);
      const sconce = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.5, 0.7), new THREE.MeshBasicMaterial({ color: '#ffb46b' }));
      sconce.position.set(side * 12.7, 9.6, -9.7 + i * 4.6);
      scene.add(sconce);
    }
    const warm = new THREE.PointLight('#ff9a52', 12, 18, 2);
    warm.position.set(side * 11.5, 9, -2);
    scene.add(warm);
  }
  const back = new THREE.Mesh(new THREE.PlaneGeometry(30, 18), wallMat);
  back.position.set(0, 8, SZ - 0.4);
  scene.add(back);

  // ---- curtains (wavy velvet) ----
  const velvet = new THREE.MeshPhysicalMaterial({ color: '#8f0d12', roughness: 0.75, sheen: 1, sheenColor: new THREE.Color('#ff4a4a'), sheenRoughness: 0.4, side: THREE.DoubleSide });
  const curtainGeo = new THREE.PlaneGeometry(4.2, 13, 60, 1);
  const cp = curtainGeo.attributes.position;
  for (let i = 0; i < cp.count; i++) cp.setZ(i, Math.sin(cp.getX(i) * 6.5) * 0.22);
  curtainGeo.computeVertexNormals();
  for (const side of [-1, 1]) {
    const c = new THREE.Mesh(curtainGeo, velvet);
    c.position.set(side * (SW / 2 + 1.6), 6.5, SZ + 0.4);
    scene.add(c);
  }
  const valanceGeo = new THREE.PlaneGeometry(SW + 8, 1.8, 120, 1);
  const vp = valanceGeo.attributes.position;
  for (let i = 0; i < vp.count; i++) vp.setZ(i, Math.sin(vp.getX(i) * 5) * 0.18);
  valanceGeo.computeVertexNormals();
  const valance = new THREE.Mesh(valanceGeo, velvet);
  valance.position.set(0, SY + SH / 2 + 1.2, SZ + 0.5);
  scene.add(valance);

  // ---- screen ----
  const frames = await Promise.all(projects.map(projectFrame));
  const screenMat = new THREE.ShaderMaterial({
    uniforms: { tA: { value: frames[0].tex }, tB: { value: frames[0].tex }, mixP: { value: 0 }, time: { value: 0 }, power: { value: 1 } },
    vertexShader: screenVert, fragmentShader: screenFrag, toneMapped: false,
  });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(SW, SH), screenMat);
  screen.position.set(0, SY, SZ);
  scene.add(screen);
  const border = new THREE.Mesh(new THREE.PlaneGeometry(SW + 0.6, SH + 0.6), new THREE.MeshBasicMaterial({ color: '#050303' }));
  border.position.set(0, SY, SZ - 0.05);
  scene.add(border);
  const spill = new THREE.RectAreaLight(frames[0].color, 7, SW, SH);
  spill.position.set(0, SY, SZ + 0.2);
  spill.lookAt(0, SY - 1, 10);
  scene.add(spill);
  scene.add(new THREE.AmbientLight('#ff7a5a', 0.18));
  const fill = new THREE.HemisphereLight('#ffd7c2', '#200805', 0.35);
  scene.add(fill);

  // ---- seats ----
  const parts = [];
  const add = (geo, x, y, z, rx = 0) => { geo.rotateX(rx); geo.translate(x, y, z); parts.push(geo); };
  add(new RoundedBoxGeometry(0.92, 1.05, 0.2, 3, 0.08), 0, 0.98, 0.34, -0.16);
  add(new RoundedBoxGeometry(0.92, 0.22, 0.78, 3, 0.08), 0, 0.5, 0);
  add(new RoundedBoxGeometry(0.1, 0.32, 0.82, 2, 0.04), -0.52, 0.7, 0.02);
  add(new RoundedBoxGeometry(0.1, 0.32, 0.82, 2, 0.04), 0.52, 0.7, 0.02);
  add(new THREE.BoxGeometry(0.5, 0.42, 0.5), 0, 0.2, 0.05);
  const seatGeo = mergeGeometries(parts.map((g) => (g.index ? g.toNonIndexed() : g)));
  const seatMat = new THREE.MeshPhysicalMaterial({ color: '#b5121b', roughness: 0.8, sheen: 1, sheenColor: new THREE.Color('#ff6b6b'), sheenRoughness: 0.35 });
  const ROWS = 9, COLS = 16;
  const seats = new THREE.InstancedMesh(seatGeo, seatMat, ROWS * COLS);
  const dummy = new THREE.Object3D();
  let n = 0;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const x = (c - (COLS - 1) / 2) * 1.12 + (c >= COLS / 2 ? 0.9 : -0.9);
      const z = -6 + r * 1.75 + 0.012 * x * x;
      dummy.position.set(x, r * 0.42, z);
      dummy.rotation.set(0, Math.atan2(x, z - SZ) * 0.6, 0);
      dummy.updateMatrix();
      seats.setMatrixAt(n++, dummy.matrix);
    }
  }
  scene.add(seats);
  // Stepped risers under the rows, and aisle lights.
  for (let r = 0; r < ROWS; r++) {
    const riser = new THREE.Mesh(new THREE.BoxGeometry(24, r * 0.42 + 0.01, 1.75), new THREE.MeshStandardMaterial({ color: '#160705', roughness: 1 }));
    riser.position.set(0, (r * 0.42) / 2, -6 + r * 1.75);
    scene.add(riser);
    for (const side of [-1, 1]) {
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), new THREE.MeshBasicMaterial({ color: '#ffcf7a' }));
      dot.position.set(side * 0.2, r * 0.42 + 0.05, -6 + r * 1.75 + 0.8);
      scene.add(dot);
    }
  }

  // ---- projector beam + dust ----
  // Three crossed trapezoids (narrow at the projector, wide at the screen) fake a volumetric beam.
  const proj = new THREE.Vector3(0, 12.5, 18);
  const beamLen = proj.distanceTo(new THREE.Vector3(0, SY, SZ));
  const trap = new THREE.BufferGeometry();
  trap.setAttribute('position', new THREE.Float32BufferAttribute([-0.15, 0, 0, 0.15, 0, 0, -5.2, 0, beamLen, 5.2, 0, beamLen], 3));
  trap.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 1, 1], 2));
  trap.setIndex([0, 2, 1, 1, 2, 3]);
  const beamMat = new THREE.ShaderMaterial({
    uniforms: { time: { value: 0 }, tint: { value: frames[0].color.clone() } },
    vertexShader: screenVert, fragmentShader: beamFrag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  });
  const beam = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const m = new THREE.Mesh(trap, beamMat);
    m.rotation.z = (i * Math.PI) / 3;
    beam.add(m);
  }
  beam.position.copy(proj);
  beam.lookAt(0, SY, SZ);
  scene.add(beam);
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.35, 24), new THREE.MeshBasicMaterial({ color: '#fff6e0' }));
  lens.position.copy(proj);
  lens.lookAt(0, SY, SZ);
  scene.add(lens);
  const DUST = 900;
  const dpos = new Float32Array(DUST * 3);
  const dseed = new Float32Array(DUST);
  for (let i = 0; i < DUST; i++) {
    const t = 0.3 + Math.random() * 0.7;
    const p = proj.clone().lerp(new THREE.Vector3((Math.random() - 0.5) * SW, SY + (Math.random() - 0.5) * SH, SZ), t);
    dpos.set([p.x, p.y, p.z], i * 3);
    dseed[i] = Math.random();
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dpos, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: '#ffe3c4', size: 0.04, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false }));
  scene.add(dust);

  if (import.meta.env.DEV) window.__cinema = { scene, beam, dust, spill, valance, camera };

  // ---- state + loop ----
  let current = 0;
  const mix = { p: 1 };
  const cam = { z: 15.5, x: 0 };
  let visible = false;
  let raf = 0;
  const timer = new THREE.Timer();
  const targetColor = frames[0].color.clone();

  const resize = () => {
    const w = container.clientWidth, h = container.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    camera.aspect = w / h;
    // Push the picture to the right of the info panel on wide screens.
    if (w > 900) camera.setViewOffset(w, h, -w * 0.16, 0, w, h); else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(container);
  resize();
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
  io.observe(container);
  let disposed = false;
  warmUp(renderer, scene, camera, frames.map((f) => f.tex), () => disposed);

  const loop = () => {
    raf = requestAnimationFrame(loop);
    if (!visible) return;
    timer.update();
    const t = timer.getElapsed();
    screenMat.uniforms.time.value = t;
    screenMat.uniforms.mixP.value = mix.p;
    beamMat.uniforms.time.value = t;
    spill.color.lerp(targetColor, 0.06);
    beamMat.uniforms.tint.value.lerp(targetColor, 0.06);
    spill.intensity = 6.5 + Math.sin(t * 47) * 0.25;
    const pa = dustGeo.attributes.position;
    for (let i = 0; i < DUST; i++) {
      pa.array[i * 3 + 1] += Math.sin(t * 0.6 + dseed[i] * 20) * 0.0016;
      pa.array[i * 3] += Math.cos(t * 0.4 + dseed[i] * 11) * 0.0012;
    }
    pa.needsUpdate = true;
    camera.position.set(cam.x + Math.sin(t * 0.3) * 0.25, 7.4 + Math.sin(t * 0.5) * 0.08, cam.z);
    camera.lookAt(look);
    renderer.render(scene, camera);
  };
  loop();

  return {
    show(i) {
      if (i === current || !frames[i]) return;
      screenMat.uniforms.tB.value = screenMat.uniforms.tA.value;
      screenMat.uniforms.tA.value = frames[i].tex;
      targetColor.copy(frames[i].color);
      current = i;
      mix.p = 0;
      // GSAP-free tween so this module has no extra dependency.
      const start = performance.now();
      const step = () => {
        const k = Math.min(1, (performance.now() - start) / 700);
        mix.p = k;
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    },
    setProgress(p) {
      cam.z = 15.5 - p * 5;
      cam.x = Math.sin(p * Math.PI * 2) * 1.2;
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect();
      frames.forEach((f) => f.tex.dispose());
      scene.traverse((o) => { o.geometry?.dispose(); if (o.material) [].concat(o.material).forEach((m) => m.dispose()); });
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
