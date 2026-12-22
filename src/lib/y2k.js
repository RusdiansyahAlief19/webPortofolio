import { A } from '../assets';
import { gsap } from './motion';

// Shared helpers for the channels built from the Y2K desktop template (CH 07, CH 08).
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

// Pages marked .os-reveal assemble while they scroll in (scrubbed).
export function revealPages(pages) {
  pages.forEach((page) => {
    const tl = enterTimeline(page).pause();
    gsap.fromTo(tl, { progress: 0 }, { progress: 1, ease: 'none', scrollTrigger: { trigger: page, start: 'top 80%', end: 'top 10%', scrub: 0.8 } });
  });
}
