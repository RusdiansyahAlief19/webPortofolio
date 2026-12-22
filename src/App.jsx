import { useEffect } from 'react';
import { CHANNELS, burst, setChannel } from './lib/channels';
import { ScrollTrigger, startSmoothScroll, useGSAP } from './lib/motion';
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
      ScrollTrigger.create({
        trigger: `#${c.id}`, start: 'top 50%', end: 'bottom 50%',
        onToggle: (s) => {
          if (!s.isActive) return;
          setChannel(c.id);
          if (c.id !== 'home') burst(0.55);
        },
      });
    });
    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    window.addEventListener('load', refresh);
    // Lazy images change the page height after load; re-measure every trigger when it does.
    const main = document.querySelector('main');
    let last = 0;
    let timer = 0;
    const ro = new ResizeObserver(([e]) => {
      if (Math.abs(e.contentRect.height - last) < 2) return;
      clearTimeout(timer);
      timer = setTimeout(() => { refresh(); last = main.getBoundingClientRect().height; }, 300);
    });
    ro.observe(main);
    return () => { window.removeEventListener('load', refresh); ro.disconnect(); clearTimeout(timer); };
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
        <Desk part="about" />
        <Seam from="03" to="04" />
        <OffScreen />
        <Seam from="04" to="05" />
        <Projects />
        <Seam from="05" to="06" />
        <Awards />
        <Seam from="06" to="07" />
        <Highlights />
        <Seam from="07" to="08" />
        <Desk part="skills" />
        <Seam from="08" to="09" />
        <Contact />
      </main>
    </>
  );
}
