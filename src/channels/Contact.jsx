import { useRef, useState } from 'react';
import { A } from '../assets';
import { burst } from '../lib/channels';
import { gsap, scrollToY, SplitText, useGSAP } from '../lib/motion';
import '../styles/contact.css';

// CH 09: "Cinema" Get In Touch + "Thank you" slides, with a Win95 mail window
// and the ringing phone from "Group Project". The page ends with the TV switching off.
const EMAIL = 'rusdiasputre@gmail.com';
const SUBJECT = 'Hello Alief - AI Engineering Opportunities';
const LINKS = [
  { label: 'Email', value: EMAIL, href: `mailto:${EMAIL}` },
  { label: 'LinkedIn', value: 'in/rusdiansyah-prasetya', href: 'https://www.linkedin.com/in/rusdiansyah-prasetya-aa80b0227/' },
  { label: 'GitHub', value: '@RusdiansyahAlief19', href: 'https://github.com/RusdiansyahAlief19' },
  { label: 'Curriculum Vitae', value: 'Download (PDF)', href: '/docs/Rusdiansyah_Alief_Prasetya_CV.pdf' },
];

function MailWindow() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const send = (e) => {
    e.preventDefault();
    const body = [form.message, '', form.name && `Regards, ${form.name}`, form.email].filter((x) => x !== false && x !== undefined).join('\n');
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(SUBJECT)}&body=${encodeURIComponent(body.trim())}`;
  };
  return (
    <form className="w95-win ct-mail" onSubmit={send}>
      <header className="w95-title"><span>new_message.eml</span><i aria-hidden="true"><b>_</b><b>□</b><b>×</b></i></header>
      <div className="ct-mail__body">
        <p className="ct-mail__to">To: <b>{EMAIL}</b><br />Subject: <b>{SUBJECT}</b></p>
        <label>Name<input value={form.name} onChange={set('name')} placeholder="John Doe" autoComplete="name" /></label>
        <label>Email<input type="email" value={form.email} onChange={set('email')} placeholder="john@example.com" autoComplete="email" /></label>
        <label>Message<textarea rows="4" value={form.message} onChange={set('message')} placeholder="Write your message..." /></label>
        <div className="ct-mail__btns">
          <button type="submit" className="w95-btn">Send Email ▸</button>
          <span className="ct-mail__note">opens your mail app</span>
        </div>
      </div>
    </form>
  );
}

export default function Contact() {
  const root = useRef(null);
  const year = new Date().getFullYear();

  const rewind = () => {
    burst(1);
    gsap.delayedCall(0.15, () => burst(1));
    scrollToY(0, { duration: 2.4 });
  };

  useGSAP(() => {
    const q = gsap.utils.selector(root);
    const title = SplitText.create(q('.ct-title span'), { type: 'chars' });
    const thanks = SplitText.create(q('.ct-thanks__word'), { type: 'chars' });
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from(title.chars, { yPercent: 110, rotate: () => gsap.utils.random(-25, 25), stagger: 0.04, duration: 1, ease: 'back.out(1.8)', scrollTrigger: { trigger: q('.ct-main')[0], start: 'top 70%' } });
      gsap.from(q('.ct-strip img'), { clipPath: 'inset(100% 0 0 0)', stagger: 0.15, duration: 1, ease: 'power3.inOut', scrollTrigger: { trigger: q('.ct-main')[0], start: 'top 70%' } });
      q('.ct-strip img').forEach((img, i) => gsap.fromTo(img, { objectPosition: '50% 0%' }, { objectPosition: '50% 100%', ease: 'none', scrollTrigger: { trigger: img, start: 'top bottom', end: 'bottom top', scrub: true, id: `strip${i}` } }));
      gsap.from(q('.ct-info > *'), { x: 60, opacity: 0, stagger: 0.08, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: q('.ct-info')[0], start: 'top 80%' } });
      gsap.from(q('.ct-mail'), { scale: 0.1, opacity: 0, rotate: -8, duration: 0.9, ease: 'back.out(1.5)', scrollTrigger: { trigger: q('.ct-desk')[0], start: 'top 75%' } });
      gsap.from(q('.ct-phone'), { x: 300, rotate: 60, opacity: 0, duration: 1.2, ease: 'elastic.out(1, .6)', scrollTrigger: { trigger: q('.ct-desk')[0], start: 'top 70%' } });

      // Finale: "Thank you", the curtain closes, the TV switches off, credits.
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: q('.ct-finale')[0], start: 'top top', end: '+=220%', pin: true, scrub: 1, anticipatePin: 1 },
      });
      tl.from(thanks.chars, { yPercent: 120, opacity: 0, stagger: 0.03, duration: 0.3, ease: 'back.out(2)' }, 0)
        .from(q('.ct-thanks__rule'), { scaleX: 0, duration: 0.25 }, 0.15)
        .to(q('.ct-finale__bg'), { scale: 1.18, duration: 1 }, 0)
        .fromTo(q('.ct-finale__half--l'), { xPercent: -101 }, { xPercent: 0, duration: 0.3, ease: 'power2.in' }, 0.42)
        .fromTo(q('.ct-finale__half--r'), { xPercent: 101 }, { xPercent: 0, duration: 0.3, ease: 'power2.in' }, 0.42)
        .to(q('.ct-finale__screen'), { scaleY: 0.006, filter: 'brightness(3)', duration: 0.14, ease: 'power3.in' }, 0.74)
        .to(q('.ct-finale__screen'), { scaleX: 0, duration: 0.08, ease: 'power2.in' }, 0.88)
        .fromTo(q('.ct-finale__dot'), { opacity: 0, scale: 1 }, { opacity: 1, scale: 1, duration: 0.02 }, 0.93)
        .to(q('.ct-finale__dot'), { opacity: 0, scale: 0, duration: 0.05 }, 0.96)
        .from(q('.ct-credits > *'), { y: 30, opacity: 0, stagger: 0.02, duration: 0.06 }, 0.97);
    });
    return () => { mm.revert(); title.revert(); thanks.revert(); };
  }, { scope: root });

  return (
    <section id="contact" ref={root} className="channel ct">
      <div className="ct-main">
        <h2 className="ct-title"><span>Get In</span><span>Touch</span></h2>
        <div className="ct-strip" aria-hidden="true">
          <img loading="lazy" decoding="async" src={A['cinema/curtain']} alt="" />
          <img loading="lazy" decoding="async" src={A['cinema/seats-rows']} alt="" />
          <img loading="lazy" decoding="async" src={A['cinema/seats-red']} alt="" />
        </div>
        <div className="ct-info">
          <p className="ct-info__lead">Open to internship opportunities in <b>AI / Machine Learning</b>, discussions on sequential recommendation &amp; RAG research, and collaboration on system development.</p>
          {LINKS.map((l) => (
            <a key={l.label} className="ct-link" href={l.href} target={l.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
              <span>{l.label}</span>
              <b>{l.value} ↗</b>
            </a>
          ))}
        </div>
      </div>

      <div className="ct-desk">
        <MailWindow />
        <a className="ct-phone" href={`mailto:${EMAIL}?subject=${encodeURIComponent(SUBJECT)}`} aria-label={`Email ${EMAIL}`}>
          <svg className="ct-phone__rings" viewBox="0 0 100 100" aria-hidden="true"><path d="M70 20 a40 40 0 0 1 0 60" /><path d="M80 8 a56 56 0 0 1 0 84" /></svg>
          <img loading="lazy" decoding="async" src={A['tv/telephone']} alt="" />
          <span className="ct-phone__label">ring ring · pick up to email</span>
        </a>
      </div>

      <div className="ct-finale">
        <div className="ct-finale__screen">
          <img loading="lazy" decoding="async" className="ct-finale__bg" src={A['cinema/audience-dark']} alt="" aria-hidden="true" />
          <h2 className="ct-thanks">
            <span className="ct-thanks__word">Thank</span>
            <span className="ct-thanks__rule" aria-hidden="true" />
            <span className="ct-thanks__word ct-thanks__word--you">you</span>
          </h2>
          <div className="ct-finale__half ct-finale__half--l" style={{ backgroundImage: `url(${A['cinema/curtain']})` }} aria-hidden="true" />
          <div className="ct-finale__half ct-finale__half--r" style={{ backgroundImage: `url(${A['cinema/curtain']})` }} aria-hidden="true" />
        </div>
        <div className="ct-finale__dot" aria-hidden="true" />
        <footer className="ct-credits">
          <p className="ct-credits__end">CH 09 · end of transmission</p>
          <p>&copy; {year} Rusdiansyah Alief Prasetya. All rights reserved.</p>
          <button type="button" className="w95-btn" onClick={rewind}>⏮ Rewind to top</button>
        </footer>
      </div>
    </section>
  );
}
