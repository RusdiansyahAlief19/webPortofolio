// The first frame of a WebGL scene compiles every shader and uploads every texture,
// which blocks the page for most of a second. Do that while the browser is idle,
// long before the scene scrolls into view, so scrolling never pays for it.
const idle = (fn) => (window.requestIdleCallback ? requestIdleCallback(fn, { timeout: 2500 }) : setTimeout(fn, 200));

export function warmUp(renderer, scene, camera, textures = [], isCancelled = () => false) {
  const compile = renderer.compileAsync ? renderer.compileAsync(scene, camera) : Promise.resolve(renderer.compile(scene, camera));
  return compile.then(() => new Promise((resolve) => {
    const queue = [...textures];
    // One texture upload per idle slot keeps each task short.
    const next = () => idle(() => {
      if (isCancelled()) return resolve();
      const tex = queue.shift();
      if (tex) { renderer.initTexture(tex); next(); return; }
      renderer.render(scene, camera); // shadow and depth passes compile here
      resolve();
    });
    next();
  }));
}
