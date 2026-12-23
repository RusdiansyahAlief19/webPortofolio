import { A } from '../assets';
import { addScrollResolver, Draggable, gsap, reducedMotion, ScrollTrigger, whenNear } from './motion';

// Shared helpers for the channels built from the Y2K desktop template (CH 04, CH 08).
export const DESK = '(min-width: 901px) and (min-height: 560px)';
export const Y = (n) => A[`y2k/${n}`];

// The template's window, frame and pill pictures, for the CSS 9-slice frames.
export const FRAMES = {
  '--y2k-pill': `url(${Y('pill')})`,
  '--y2k-frame': `url(${Y('frame')})`,
  '--y2k-winblue': `url(${Y('win-blue')})`,
  '--y2k-winbar': `url(${Y('win-bar')})`,
  '--y2k-winscroll': `url(${Y('win-scroll')})`,
  '--y2k-glass': `url(${Y('win-glass')})`,
  '--y2k-paintbg': `url(${Y('bg-paint')})`,
};

// Distance from `el` to `anc`, ignoring CSS transforms (artboards get zoomed and tilted).
export function offsetIn(el, anc) {
  let x = 0;
  let y = 0;
  while (el && el !== anc) { x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent; }
  return { x, y };
}

// Entrance for one artboard's pieces, keyed by their data-anim role. Used by the pinned
// slideshows, the scrubbed pages and the stacked phone layout.
export function enterTimeline(slide) {
  const q = gsap.utils.selector(slide);
  const tl = gsap.timeline();
  const add = (sel, vars, at) => { const els = q(sel); if (els.length) tl.from(els, vars, at); };
  add('[data-anim="title"] .os-title__cap', { xPercent: -30, opacity: 0, rotation: -12, duration: 0.5, ease: 'back.out(1.8)' }, 0);
  add('[data-anim="title"] .os-title__line > span', { yPercent: 105, duration: 0.5, stagger: 0.08, ease: 'power3.out' }, 0.05);
  add('[data-anim="rise"], [data-anim="win"]', { y: 60, scale: 0.9, opacity: 0, duration: 0.55, stagger: 0.07, ease: 'back.out(1.4)' }, 0.05);
  add('[data-anim="pop"]', { scale: 0.2, opacity: 0, duration: 0.5, stagger: 0.1, ease: 'back.out(2)' }, 0.2);
  add('[data-anim="drop"]', { y: -50, opacity: 0, duration: 0.5, ease: 'bounce.out' }, 0.3);
  add('[data-anim="fade"]', { y: 16, opacity: 0, duration: 0.4, stagger: 0.06 }, 0.35);
  add('[data-anim="deco"]', { scale: 0, rotation: () => gsap.utils.random(-60, 60), duration: 0.5, stagger: 0.04, ease: 'back.out(2)' }, 0.25);
  return tl;
}

// Pages marked .os-reveal assemble while they scroll in (scrubbed). `trigger` replaces
// the page as the scroll reference (for pages that stick in place). Each page's tweens
// and trigger are only made once it is a screen or so away: making every page's at once
// made the first seconds after opening heavy. Returns a cleanup.
export function revealPages(pages, trigger) {
  const made = [];
  const stops = pages.map((page) => whenNear(trigger ?? page, () => {
    const tl = enterTimeline(page).pause();
    const t = gsap.fromTo(tl, { progress: 0 }, { progress: 1, ease: 'none', scrollTrigger: { trigger: trigger ?? page, start: 'top 80%', end: 'top 10%', scrub: 0.8 } });
    // Made while the page is already in view (a fast jump): show it where the scroll is
    // instead of assembling it again.
    const st = t.scrollTrigger;
    if (st.progress > 0) { st.getTween?.()?.progress(1); t.progress(st.progress); }
    made.push(t);
  }, { screens: 1.2, idle: false }));
  return () => {
    stops.forEach((stop) => stop());
    made.forEach((t) => { t.scrollTrigger?.kill(); t.revert?.(); });
  };
}

// The meadow.bmp transition: in a .wz section, each .wz-win is a full-screen page seen
// through a small Win95 window that pops up over the page before, then grows until it is
// the screen while the page's own pieces fly in. 1 unit of the timeline = 1 screen of
// scroll; WZ_STEP must match the section height in the CSS.
export const WZ_STEP = 1.85;
// `prev` is the .wz-prev whose page stays on screen while the first window opens.
export function windowZoom(section, prev = section.previousElementSibling) {
  const hold = prev?.querySelector('.wz-hold');
  const fit = () => hold?.style.setProperty('--hold-top', `${Math.min(0, innerHeight - hold.offsetHeight)}px`);
  const watch = hold && new ResizeObserver(fit);
  if (hold) { fit(); watch.observe(hold); }
  // The held page is measured where it sits in the page, not where it is stuck on screen,
  // so the scroll scenes inside it keep their places when a re-measure happens there.
  const unstick = () => hold?.classList.add('is-measuring');
  const restick = () => hold?.classList.remove('is-measuring');
  ScrollTrigger.addEventListener('refreshInit', unstick);
  ScrollTrigger.addEventListener('refresh', restick);
  const wins = gsap.utils.toArray('.wz-win', section);
  // Images in the windows load a screen and a half early, so a window never pops open empty.
  ScrollTrigger.create({
    trigger: section, start: () => `top bottom+=${innerHeight * 1.5}`, once: true,
    onEnter: () => section.querySelectorAll('img[loading="lazy"]').forEach((img) => { img.loading = 'eager'; }),
  });
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: 0.5, invalidateOnRefresh: true },
  });
  wins.forEach((win, i) => {
    const at = i * WZ_STEP;
    tl.fromTo(win, { scale: 0.5, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.25, ease: 'back.out(1.6)' }, at)
      .fromTo(win, { '--p': 0 }, { '--p': 1, duration: 0.65, ease: 'power2.inOut', immediateRender: false }, at + 0.3)
      .fromTo(win.querySelector('.os-page__bg'), { scale: 1.5 }, { scale: 1, duration: 1 }, at);
    // A page on plain paper would show an empty window, so with data-wz-shown its pieces
    // are already in place and the window simply looks into the page.
    if (!win.hasAttribute('data-wz-shown')) {
      tl.fromTo(enterTimeline(win.querySelector('.os-page')).pause(), { progress: 0 }, { progress: 1, duration: 0.55 }, at + 0.78);
    }
  });
  tl.set({}, {}, wins.length * WZ_STEP);
  // Jumps (dock, remote, links) land on a page once its window has filled the screen.
  const holdId = hold?.querySelector('.os-page')?.id;
  const ids = wins.map((w) => w.querySelector('.os-page')?.id);
  const unresolve = addScrollResolver((id) => {
    if (!id) return null;
    if (id === holdId) return prev.getBoundingClientRect().top + window.scrollY;
    const i = ids.indexOf(id);
    const s = tl.scrollTrigger;
    if (i < 0 || !s) return null;
    return s.start + ((i * WZ_STEP + 1.4) / tl.duration()) * (s.end - s.start);
  });
  return () => {
    watch?.disconnect();
    unresolve();
    ScrollTrigger.removeEventListener('refreshInit', unstick);
    ScrollTrigger.removeEventListener('refresh', restick);
    restick();
  };
}

const finePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;

// The pointer, eased, as --mx / --my (-0.5 to 0.5) on `el`: floating pieces and
// decorations shift by their own depth.
export function pointerVars(el) {
  if (!finePointer() || reducedMotion()) return () => {};
  const p = { x: 0, y: 0 };
  const write = () => { el.style.setProperty('--mx', p.x.toFixed(3)); el.style.setProperty('--my', p.y.toFixed(3)); };
  const qx = gsap.quickTo(p, 'x', { duration: 0.9, ease: 'power3', onUpdate: write });
  const qy = gsap.quickTo(p, 'y', { duration: 0.9, ease: 'power3', onUpdate: write });
  const move = (e) => { qx(e.clientX / innerWidth - 0.5); qy(e.clientY / innerHeight - 0.5); };
  el.addEventListener('pointermove', move);
  return () => el.removeEventListener('pointermove', move);
}

// Brings an artboard to life: floating pieces drift only while their page is on screen,
// photos tilt in 3D under the pointer, and windows and photos can be dragged around
// (mouse only, on the desktop layout).
export function livePieces(root) {
  const io = new IntersectionObserver((list) => list.forEach((e) => e.target.classList.toggle('os-live', e.isIntersecting)));
  root.querySelectorAll('.os-page, .os-show, .os-desk').forEach((el) => io.observe(el));
  const undo = [() => io.disconnect()];
  if (!finePointer() || reducedMotion() || !window.matchMedia(DESK).matches) return () => undo.forEach((f) => f());

  undo.push(pointerVars(root));
  root.querySelectorAll('[data-tilt]').forEach((el) => {
    gsap.set(el, { transformPerspective: 900 });
    const rx = gsap.quickTo(el, 'rotationX', { duration: 0.5, ease: 'power3' });
    const ry = gsap.quickTo(el, 'rotationY', { duration: 0.5, ease: 'power3' });
    const move = (e) => {
      const b = el.getBoundingClientRect();
      ry(((e.clientX - b.left) / b.width - 0.5) * 26);
      rx(((e.clientY - b.top) / b.height - 0.5) * -26);
    };
    const leave = () => gsap.to(el, { rotationX: 0, rotationY: 0, duration: 1.1, ease: 'elastic.out(1, .4)', overwrite: 'auto' });
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    undo.push(() => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); });
  });
  let top = 50;
  const drags = Draggable.create(root.querySelectorAll('[data-drag]'), {
    type: 'x,y',
    minimumMovement: 4,
    onPress() { const w = this.target.closest('.os-fl') ?? this.target; w.style.zIndex = ++top; gsap.to(this.target, { scale: 1.04, duration: 0.2 }); },
    onRelease() { gsap.to(this.target, { scale: 1, duration: 0.6, ease: 'elastic.out(1, .5)' }); },
  });
  undo.push(() => drags.forEach((d) => d.kill()));
  return () => undo.forEach((f) => f());
}
