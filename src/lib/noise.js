// Draws TV static into a (small) canvas. The canvas is scaled up by CSS with
// image-rendering: pixelated, so a 200px-wide buffer covers a whole screen cheaply.
export function drawNoise(ctx, w, h, { alpha = 255, tint = [255, 255, 255], bias = 0 } = {}) {
  const img = ctx.createImageData(w, h);
  const d = img.data;
  const [r, g, b] = tint;
  for (let i = 0; i < d.length; i += 4) {
    const v = Math.min(1, Math.max(0, Math.random() + bias));
    d[i] = v * r;
    d[i + 1] = v * g;
    d[i + 2] = v * b;
    d[i + 3] = alpha;
  }
  // A brighter rolling band, like a badly tuned set.
  const band = Math.floor(((performance.now() / 9) % (h + 20)) - 10);
  for (let y = Math.max(0, band); y < Math.min(h, band + 6); y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      d[i] = Math.min(255, d[i] + 70);
      d[i + 1] = Math.min(255, d[i + 1] + 70);
      d[i + 2] = Math.min(255, d[i + 2] + 70);
    }
  }
  ctx.putImageData(img, 0, 0);
}

// Runs drawNoise at ~fps while `isOn()` is true. Returns a stop function.
export function runNoise(canvas, { fps = 24, isOn = () => true, ...opts } = {}) {
  const ctx = canvas.getContext('2d');
  let raf = 0;
  let last = 0;
  const loop = (t) => {
    raf = requestAnimationFrame(loop);
    if (t - last < 1000 / fps || !isOn()) return;
    last = t;
    drawNoise(ctx, canvas.width, canvas.height, opts);
  };
  raf = requestAnimationFrame(loop);
  return () => cancelAnimationFrame(raf);
}
