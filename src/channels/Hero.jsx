import { useRef } from 'react';
import { A } from '../assets';
import { gsap, ScrollTrigger, SplitText, useGSAP, reducedMotion, playWhileVisible } from '../lib/motion';
import { runNoise } from '../lib/noise';
import { goToChannel } from '../lib/nav';
import '../styles/tv.css';

// CH 01: "Group Project" template: a TV full of static, giant white type and
// collage stickers. Scrolling zooms into the screen and the static takes over.
export default function Hero() {
  const root = useRef(null);

  useGSAP((context, contextSafe) => {
    const q = gsap.utils.selector(root);
    const noise = q('.hero__noise')[0];
    noise.width = 220; noise.height = 168;
    let visible = true;
    const stopNoise = runNoise(noise, { fps: 20, isOn: () => visible, bias: -0.08 });
    ScrollTrigger.create({ trigger: root.current, start: 'top bottom', end: 'bottom top', onToggle: (s) => { visible = s.isActive; } });

    const split = SplitText.create(q('.hero__name span'), { type: 'chars', charsClass: 'hero__char' });
    if (reducedMotion()) return () => { stopNoise(); split.revert(); };

    // Power on: the picture opens from a bright line, like an old CRT.
    const remote = document.getElementById('remote');
    // The scroll dive animates the same elements, so it is only built once the intro has
    // finished (its start values then come from the finished picture).
    let dive = null;
    const intro = gsap.timeline({ defaults: { ease: 'expo.out' }, onComplete: () => { buildDive(); startLoops(); } });
    intro
      .from(q('.hero__tv'), { scaleY: 0.012, scaleX: 1.15, filter: 'brightness(4)', duration: 1.1 })
      .from(split.chars, { yPercent: 120, rotate: () => gsap.utils.random(-25, 25), opacity: 0, duration: 1, stagger: 0.025 }, '-=0.55')
      .from(q('.hero__kicker, .hero__cc, .hero__cta'), { y: 30, opacity: 0, duration: 0.8, stagger: 0.08 }, '-=0.8')
      .from(q('.sticker'), { y: -260, rotate: () => gsap.utils.random(-60, 60), opacity: 0, duration: 1.3, ease: 'elastic.out(1, 0.55)', stagger: 0.12 }, '-=0.9')
      .from(remote, { x: 320, y: 220, rotate: 25, duration: 1.2, ease: 'back.out(1.4)' }, '<0.2');

    // The phone swings on its cord; the note and cursor never sit still. They start once
    // the stickers have landed, so they move around their resting place instead of
    // swinging between the off-screen start of the entrance and the rest position.
    let loopsStarted = false;
    const startLoops = contextSafe(() => {
      if (loopsStarted) return;
      loopsStarted = true;
      const loops = [
        gsap.to(q('.sticker--phone'), { rotate: 5, duration: 1.9, ease: 'sine.inOut', yoyo: true, repeat: -1, transformOrigin: '50% 0%' }),
        gsap.to(q('.sticker--note'), { rotate: '+=6', y: 8, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1 }),
      ];
      loops.push(gsap.timeline({ repeat: -1, repeatDelay: 0.6 })
        .to(q('.sticker--cursor'), { x: -70, y: 40, duration: 1.1, ease: 'power2.inOut' })
        .to(q('.sticker--cursor'), { scale: 0.85, duration: 0.08, yoyo: true, repeat: 1 })
        .to(q('.sticker--cursor'), { x: 0, y: 0, duration: 1.2, ease: 'power2.inOut', delay: 0.4 }));
      playWhileVisible(root.current, loops);
    });

    // Scroll: dive into the screen. The pin exists from the start; the timeline joins later.
    const pin = ScrollTrigger.create({
      trigger: root.current, start: 'top top', end: '+=140%', pin: q('.hero__pin')[0], anticipatePin: 1,
      onUpdate: (s) => {
        if (!dive) { if (s.progress > 0.01) intro.progress(1); return; }
        gsap.to(dive, { progress: s.progress, duration: 0.8, ease: 'power3.out', overwrite: true });
      },
    });
    function buildDive() {
      if (dive) return;
      dive = gsap.timeline({ paused: true, defaults: { ease: 'none' } })
        .to(q('.hero__tv'), { scale: 4.2, duration: 1 }, 0)
        .to(q('.hero__noise'), { opacity: 1, duration: 0.7 }, 0.1)
        .to(q('.hero__photo'), { opacity: 0, duration: 0.4 }, 0)
        .to(split.chars, {
          x: () => gsap.utils.random(-900, 900), y: () => gsap.utils.random(-700, 700),
          rotate: () => gsap.utils.random(-120, 120), scale: () => gsap.utils.random(0.4, 2.4), opacity: 0,
          duration: 0.7, stagger: { each: 0.008, from: 'center' },
        }, 0)
        .to(q('.hero__kicker, .hero__cc, .hero__cta'), { y: 80, opacity: 0, duration: 0.3 }, 0)
        .to(q('.sticker--phone'), { x: -500, y: -200, duration: 0.6 }, 0)
        .to(q('.sticker--note'), { x: 600, y: -300, duration: 0.6 }, 0)
        .to(q('.sticker--cursor'), { opacity: 0, duration: 0.3 }, 0)
        .to(q('.hero__flash'), { opacity: 1, duration: 0.12 }, 0.88);
      dive.progress(pin.progress);
    }
    // The remote starts big and settles into the corner as you scroll. Phones skip the
    // zoom: there a big remote would cover the caption and buttons.
    gsap.matchMedia().add('(min-width: 801px)', () => {
      gsap.fromTo(remote.querySelector('.remote__body'), { scale: 1.75 }, {
        scale: 1, ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top top', end: '+=70%', scrub: true },
      });
    });

    // Mouse: the collage tilts in 3D, stickers float at different depths.
    const stage = q('.hero__stage')[0];
    const rx = gsap.quickTo(stage, 'rotationX', { duration: 0.8, ease: 'power3' });
    const ry = gsap.quickTo(stage, 'rotationY', { duration: 0.8, ease: 'power3' });
    const move = (e) => {
      const nx = e.clientX / innerWidth - 0.5;
      const ny = e.clientY / innerHeight - 0.5;
      ry(nx * 10); rx(-ny * 8);
    };
    root.current.addEventListener('pointermove', move);
    return () => { stopNoise(); root.current?.removeEventListener('pointermove', move); split.revert(); };
  }, { scope: root });

  return (
    <section id="home" ref={root} className="channel hero" style={{ '--tv-mask': `url(${A['tv/tv-static']})` }}>
      <div className="hero__pin">
        <div className="hero__stage">
          <div className="hero__tv">
            <img decoding="async" className="hero__tv-img" src={A['tv/tv-static']} alt="" draggable="false" />
            <img decoding="async" className="hero__photo" src="/assets/images/profil tengah.jpeg" alt="Portrait of Rusdiansyah Alief Prasetya" />
            <canvas className="hero__noise" aria-hidden="true" />
            <div className="hero__scan" aria-hidden="true" />
          </div>

          <p className="hero__kicker">AI / ML &amp; Data Engineer · Software Engineer</p>
          <h1 className="hero__name">
            <span>Rusdiansyah</span>
            <span>Alief</span>
            <span>Prasetya</span>
          </h1>

          <p className="hero__cc">
            <span>[CC]</span> I build <mark>AI systems</mark> end to end, from data pipelines and RAG to fine-tuned LLMs, and ship them as production software.
          </p>
          <div className="hero__cta">
            <button type="button" className="w95-btn" onClick={() => goToChannel('projects')}>
              <span className="hero__win" aria-hidden="true" />Start ▸ View My Projects
            </button>
            <a className="w95-btn w95-btn--dark" href="/docs/Rusdiansyah_Alief_Prasetya_CV.pdf" download="Rusdiansyah_Alief_Prasetya_CV.pdf">
              Download CV (PDF)
            </a>
          </div>

          <button type="button" className="sticker sticker--phone" onClick={() => goToChannel('contact')} aria-label="Get in touch">
            <img decoding="async" src={A['tv/telephone']} alt="" draggable="false" />
          </button>
          <img decoding="async" className="sticker sticker--note" src={A['tv/exclaim-note']} alt="" draggable="false" />
          <svg className="sticker sticker--cursor" viewBox="0 0 213 363" aria-hidden="true"><image href={A['tv/cursor']} width="213" height="363" /></svg>
        </div>
        <div className="hero__flash" aria-hidden="true" />
        <p className="hero__scroll" aria-hidden="true">SCROLL TO CHANGE CHANNEL ▾</p>
      </div>
    </section>
  );
}
