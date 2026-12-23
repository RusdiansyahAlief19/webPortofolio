// The page is a TV: every section is a channel. The remote (bottom right) and the
// number keys 1-9 switch channels; switching shows a burst of static.
export const CHANNELS = [
  { id: 'home', no: '01', name: 'Tune In' },
  { id: 'ai-focus', no: '02', name: 'AI Focus' },
  { id: 'about', no: '03', name: 'About Me' },
  { id: 'experience', no: '04', name: 'Highlights' },
  { id: 'skills', no: '05', name: 'Skills' },
  { id: 'projects', no: '06', name: 'Now Showing' },
  { id: 'achievements', no: '07', name: 'Awards & Orgs' },
  { id: 'off-screen', no: '08', name: 'Off Screen' },
  { id: 'contact', no: '09', name: 'Get In Touch' },
];

// Tiny store for the active channel and static bursts.
const listeners = new Set();
let active = CHANNELS[0].id;
export const getChannel = () => active;
export function setChannel(id) {
  if (id === active) return;
  active = id;
  listeners.forEach((fn) => fn(id));
}
export function onChannel(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

const burstListeners = new Set();
export const burst = (strength = 1) => burstListeners.forEach((fn) => fn(strength));
export function onBurst(fn) {
  burstListeners.add(fn);
  return () => burstListeners.delete(fn);
}
