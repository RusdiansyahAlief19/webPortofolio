import { useEffect } from 'react';
import { CHANNELS, burst, setChannel } from './lib/channels';
import { requestRefresh, ScrollTrigger, startSmoothScroll, useGSAP } from './lib/motion';
import TVChrome from './components/TVChrome';
import Remote from './components/Remote';
import Dock from './components/Dock';
import Hero from './channels/Hero';
import AIFocus from './channels/AIFocus';
import Desk from './channels/Desk';
import Projects from './channels/Projects';
import Awards from './channels/Awards';
import Highlights from './channels/Highlights';
import OffScreen from './channels/OffScreen';
import Contact from './channels/Contact';
import Seam from './components/Seam';
import './styles/perf.css';

export default function App() {
  useEffect(() => startSmoothScroll(), []);

  useGSAP(() => {
    CHANNELS.forEach((c) => {
      const el = document.getElementById(c.id);
      // A channel that opens in a window over the one before (pulled up under it, see
      // windowZoom) starts once that window is mostly open, not where its box begins.
      const start = () => (el && parseFloat(getComputedStyle(el).marginTop) < 0 ? 'top -60%' : 'top 50%');
      ScrollTrigger.create({
        trigger: `#${c.id}`, start, end: 'bottom 50%',
        onToggle: (s) => {
          if (!s.isActive) return;
          setChannel(c.id);
          if (c.id !== 'home') burst(0.55);
        },
      });
    });
    // ScrollTrigger measures once when the pins are made. After that the page re-measures
    // only when something moved, such as text in a font that came in later, or a section
    // that changed height (lazy images). Each pass costs a few hundred ms, so requests
    // are merged.
    const refresh = () => requestRefresh();
    const main = document.querySelector('main');
    // Where every trigger sits in the layout (offsets ignore the animated transforms).
    const top = (el) => { let y = 0; for (let n = el; n; n = n.offsetParent) y += n.offsetTop; return y; };
    const shape = () => ScrollTrigger.getAll()
      .map(({ trigger: el }) => (el instanceof HTMLElement ? `${top(el)}/${el.offsetHeight}` : ''))
      .join();
    let measured = '';
    const onLoad = () => (document.fonts?.ready ?? Promise.resolve()).then(() => {
      if (shape() !== measured) refresh();
    });
    if (document.readyState === 'complete') onLoad();
    else window.addEventListener('load', onLoad, { once: true });
    let last = main.getBoundingClientRect().height;
    const ro = new ResizeObserver(([e]) => {
      if (Math.abs(e.contentRect.height - last) < 2) return;
      last = e.contentRect.height;
      refresh();
    });
    ro.observe(main);
    // A re-measure resizes the pin spacers; that is not a reason to re-measure again.
    const settle = () => { last = main.getBoundingClientRect().height; measured = shape(); };
    ScrollTrigger.addEventListener('refresh', settle);
    return () => {
      window.removeEventListener('load', onLoad);
      ro.disconnect();
      ScrollTrigger.removeEventListener('refresh', settle);
    };
  });

  return (
    <>
      <TVChrome />
      <Remote />
      <Dock />
      <main>
        <Hero />
        <AIFocus />
        <Seam from="02" to="03" />
        {/* About stays on screen while CH 04 opens over it in a foundations.txt window
            (see windowZoom). Phones and reduced motion get the pages stacked with a seam. */}
        <div className="wz-prev">
          <div className="wz-hold"><Desk part="about" /></div>
          <Seam from="03" to="04" className="seam--stacked" />
        </div>
        <Highlights />
        <Seam from="04" to="05" />
        <Desk part="skills" />
        <Seam from="05" to="06" />
        <Projects />
        <Seam from="06" to="07" />
        <Awards />
        <Seam from="07" to="08" />
        <OffScreen />
        <Seam from="08" to="09" />
        <Contact />
      </main>
    </>
  );
}
