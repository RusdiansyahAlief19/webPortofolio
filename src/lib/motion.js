import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { Draggable } from 'gsap/Draggable';
import { useGSAP } from '@gsap/react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

gsap.registerPlugin(ScrollTrigger, SplitText, Draggable, useGSAP);
// The page re-measures once after load and fonts, through requestRefresh (see App.jsx),
// instead of ScrollTrigger's own extra pass on the load event.
ScrollTrigger.config({ autoRefreshEvents: 'visibilitychange,DOMContentLoaded,resize' });
if (import.meta.env.DEV) Object.assign(window, { __gsap: gsap, __ST: ScrollTrigger });

export const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let lenis = null;

// One Lenis instance driven by GSAP's ticker so pins and scrubs stay in sync.
export function startSmoothScroll() {
  if (reducedMotion()) return () => {};
  lenis = new Lenis({ autoRaf: false, lerp: 0.09 });
  lenis.on('scroll', ScrollTrigger.update);
  const tick = (t) => lenis.raf(t * 1000);
  // Scroll first, then let GSAP render: scrolling after GSAP has written styles
  // forces an extra style and layout pass on every frame.
  gsap.ticker.add(tick, false, true);
  gsap.ticker.lagSmoothing(0);
  return () => {
    gsap.ticker.remove(tick);
    lenis.destroy();
    lenis = null;
  };
}

// Every re-measure costs a few hundred ms with this many triggers, so requests from
// anywhere are merged into one.
let refreshTimer = 0;
export function requestRefresh(delay = 250) {
  clearTimeout(refreshTimer);
  refreshTimer = setTimeout(() => ScrollTrigger.refresh(), delay);
}

// Work that is not needed in the first seconds runs once its section is near (within
// `screens` screens). Heavy scenes (WebGL) also pass `warm`: they then start earlier, one
// at a time, once the page has loaded and the visitor is not scrolling, so that they are
// ready before the visitor gets there. Returns a cancel.
const idleCall = window.requestIdleCallback ?? ((f) => setTimeout(f, 60));
const idleCancel = window.cancelIdleCallback ?? clearTimeout;
const warmQueue = [];
let lastScroll = 0;
let warming = false;
addEventListener('scroll', () => { lastScroll = performance.now(); }, { passive: true });
function warmNext() {
  const job = warmQueue.shift();
  if (!job) { warming = false; return; }
  if (performance.now() - lastScroll < 900) { warmQueue.unshift(job); setTimeout(warmNext, 500); return; }
  idleCall(() => { job(); setTimeout(warmNext, 700); }, { timeout: 1500 });
}
function startWarming() {
  if (warming) return;
  warming = true;
  const go = () => setTimeout(warmNext, 3500); // after the TV intro has played
  if (document.readyState === 'complete') go(); else addEventListener('load', go, { once: true });
}
export function whenNear(el, fn, { screens = 1.5, idle = true, warm = false } = {}) {
  let done = false;
  let id = 0;
  const run = () => { if (!done) { done = true; io.disconnect(); fn(); } };
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting || done) return;
    io.disconnect();
    if (idle) id = idleCall(run, { timeout: 600 }); else run();
  }, { rootMargin: `${Math.round(innerHeight * screens)}px 0px` });
  io.observe(el);
  if (warm) { warmQueue.push(run); startWarming(); }
  return () => {
    done = true;
    io.disconnect();
    idleCancel(id);
    const i = warmQueue.indexOf(run);
    if (i >= 0) warmQueue.splice(i, 1);
  };
}

// Endless decorative loops (spinning bursts, swinging stickers) only need to run while
// their section is on screen; offscreen they would still cost a style update every frame.
export function playWhileVisible(trigger, anims) {
  const list = [].concat(anims).filter(Boolean);
  list.forEach((a) => a.pause());
  return ScrollTrigger.create({
    trigger, start: 'top bottom', end: 'bottom top',
    onToggle: (s) => list.forEach((a) => (s.isActive ? a.resume() : a.pause())),
  });
}

export function scrollToY(y, opts = {}) {
  if (lenis) lenis.scrollTo(y, { duration: 1.4, ...opts });
  else window.scrollTo({ top: y, behavior: reducedMotion() ? 'auto' : 'smooth' });
}

// Some targets live inside pinned scenes (a project inside the cinema, a stop on the
// history timeline). Those scenes register a resolver that returns the scroll Y.
const resolvers = new Set();
export function addScrollResolver(fn) {
  resolvers.add(fn);
  return () => resolvers.delete(fn);
}

// The scroll Y at which a page, slide or channel (by id) is on screen.
export function targetY(id) {
  for (const fn of resolvers) {
    const y = fn(id);
    if (y != null) return y;
  }
  const el = document.getElementById(id);
  return el ? el.getBoundingClientRect().top + window.scrollY : null;
}

function targetOf(selectorOrEl) {
  const el = typeof selectorOrEl === 'string' ? document.querySelector(selectorOrEl) : selectorOrEl;
  const id = typeof selectorOrEl === 'string' ? selectorOrEl.replace(/^#/, '') : el?.id;
  for (const fn of resolvers) {
    const y = fn(id);
    if (y != null) return y;
  }
  return el ? el.getBoundingClientRect().top + window.scrollY : null;
}

// Pictures that load on the way can push the target down while the page scrolls there,
// so on arrival the target is measured again and the last bit is scrolled too.
export function scrollToTarget(selectorOrEl, opts = {}) {
  const y = targetOf(selectorOrEl);
  if (y == null) return;
  const settle = () => {
    const again = targetOf(selectorOrEl);
    if (again != null && Math.abs(again - window.scrollY) > 4) scrollToY(again, { duration: 0.6 });
  };
  scrollToY(y, lenis ? { ...opts, onComplete: settle } : opts);
}

export { gsap, ScrollTrigger, SplitText, Draggable, useGSAP };
