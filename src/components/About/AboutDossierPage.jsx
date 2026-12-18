import React, { useEffect, useRef, useState } from 'react';
import {
  NAME,
  ROLE,
  STORY,
  ALL_PRINCIPLES,
  STACK_GROUPS,
  MILESTONES,
  EDUCATION_HISTORY,
} from '../../data/about';

const DOSSIER_NAV = [
  { id: 'dossier-focus', label: 'Focus' },
  { id: 'dossier-ideology', label: 'Ideologies' },
  { id: 'dossier-stack', label: 'Stack' },
  { id: 'dossier-milestones', label: 'Milestones' },
  { id: 'dossier-education', label: 'Education' },
];

export default function AboutDossierPage({ onBackToHome }) {
  const base = import.meta.env.BASE_URL || '/';
  const rootRef = useRef(null);
  const [scrollPct, setScrollPct] = useState(0);
  const [activeId, setActiveId] = useState('dossier-focus');

  useEffect(() => {
    const scroller = rootRef.current?.closest('.project-overlay');
    if (!scroller) return undefined;

    const onScroll = () => {
      const max = scroller.scrollHeight - scroller.clientHeight;
      setScrollPct(max > 0 ? Math.min(100, Math.round((scroller.scrollTop / max) * 100)) : 0);

      for (const item of DOSSIER_NAV) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= 160 && rect.bottom >= 120) {
          setActiveId(item.id);
          break;
        }
      }
    };

    onScroll();
    scroller.addEventListener('scroll', onScroll, { passive: true });
    return () => scroller.removeEventListener('scroll', onScroll);
  }, []);

  const jumpTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div ref={rootRef} className="sumie-washi-bg min-h-screen text-[#0A0A0A] pb-24 selection:bg-[#C8102E] selection:text-white">
      {/* Sticky Section-Aware Dossier Navigation */}
      <header className="sticky top-0 z-30 border-b border-black/15 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-3 sm:px-10">
          <button
            type="button"
            onClick={onBackToHome}
            className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#0A0A0A] hover:text-[#C8102E] transition-colors shrink-0"
          >
            <span aria-hidden="true">←</span>
            <span>Portfolio</span>
          </button>

          <nav className="hidden md:flex items-center gap-5 font-mono text-[11px] uppercase tracking-[0.14em]" aria-label="Origin dossier sections">
            {DOSSIER_NAV.map((item) => {
              const isCurrent = activeId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => jumpTo(item.id)}
                  className={`relative py-1 transition-colors ${
                    isCurrent ? 'text-[#0A0A0A] font-bold' : 'text-black/60 hover:text-[#0A0A0A]'
                  }`}
                >
                  {item.label}
                  <span
                    className={`absolute inset-x-0 -bottom-0.5 h-[2px] bg-[#C8102E] transition-transform duration-200 origin-left ${
                      isCurrent ? 'scale-x-100' : 'scale-x-0'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </nav>

          <a
            href="https://github.com/Reddirector"
            target="_blank"
            rel="noreferrer"
            className="border border-black/20 bg-white px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#0A0A0A] hover:border-[#C8102E] hover:text-[#C8102E] transition-colors shrink-0"
          >
            GitHub ↗
          </a>
        </div>
        {/* Mobile Quick-Jump Strip */}
        <nav className="md:hidden flex items-center gap-4 overflow-x-auto border-t border-black/10 px-6 py-2 font-mono text-[10px] uppercase tracking-[0.14em]" aria-label="Mobile dossier sections">
          {DOSSIER_NAV.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => jumpTo(item.id)}
              className={`shrink-0 py-0.5 ${activeId === item.id ? 'text-[#C8102E] font-bold' : 'text-black/65'}`}
            >
              {item.label}
            </button>
          ))}
        </nav>
        <div className="h-[2px] w-full bg-black/5" aria-hidden="true">
          <div className="h-full bg-[#C8102E] transition-[width] duration-75" style={{ width: `${scrollPct}%` }} />
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 pt-12 sm:px-10 space-y-16">
        {/* Hero: Portrait Frame + Identity + Sumi-e Accent */}
        <section className="grid gap-10 md:grid-cols-12 items-center border-b-2 border-black pb-12">
          <div className="md:col-span-4 flex justify-center md:justify-start">
            <div className="w-64 sm:w-72 border-[1.5px] border-black bg-white p-3 shadow-[7px_7px_0px_#C8102E]">
              <div className="aspect-[4/5] w-full overflow-hidden border border-black/15 bg-[#FAF8F5]">
                <img
                  src="https://github.com/Reddirector.png"
                  alt="Aditya Kumar Singh portrait"
                  className="h-full w-full object-cover grayscale contrast-110"
                />
              </div>
              <div className="mt-2.5 flex items-center justify-between font-mono text-[10px] text-black/75">
                <span className="font-bold text-[#0A0A0A]">ADITYA KUMAR SINGH</span>
                <span className="text-[#C8102E] font-bold">INDIA</span>
              </div>
            </div>
          </div>

          <div className="md:col-span-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="inline-flex items-center gap-2.5 border border-black/20 bg-white px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em]">
                <span className="sumie-live-dot h-2 w-2 rounded-full bg-[#C8102E]" />
                <span>{ROLE}</span>
              </div>
              <img
                src={`${base}sumie-enso.jpg`}
                alt=""
                aria-hidden="true"
                className="hidden sm:block h-12 w-12 object-contain mix-blend-multiply opacity-80"
              />
            </div>

            <h1 className="font-display text-[clamp(2.8rem,6vw,5.2rem)] font-black uppercase leading-[0.94] tracking-[-0.03em] text-[#0A0A0A]">
              {NAME}
            </h1>
            <p className="font-serif text-xl leading-[1.6] text-[#0A0A0A] max-w-[60ch] border-l-2 border-[#C8102E] pl-4">
              {STORY.lead}
            </p>
            <p className="font-sans text-[15px] leading-[1.75] text-black/80 max-w-[62ch]">
              {STORY.body}
            </p>

            {/* Verified Output Strip */}
            <div className="grid gap-3 sm:grid-cols-3 pt-2">
              {STORY.stats.map((stat) => (
                <div key={stat.label} className="border border-black/20 bg-white p-3.5">
                  <strong className="block font-serif text-xl font-bold text-[#C8102E] tabular-nums">
                    {stat.value}
                  </strong>
                  <span className="mt-0.5 block font-mono text-[10px] uppercase tracking-wider text-black/65">
                    {stat.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 01 // Engineering Intersection Visual + 3 Pillars */}
        <section id="dossier-focus" className="scroll-mt-20 space-y-6">
          <div className="border-b border-black/15 pb-3">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#C8102E]">
              01 // Focus &amp; Positioning
            </p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-black text-[#0A0A0A]">
              Where AI/ML, Backend, and Reliability Intersect
            </h2>
          </div>

          {/* Architectural Intersection Visual */}
          <div className="border-[1.5px] border-black bg-white p-5 shadow-[5px_5px_0px_#C8102E]">
            <svg viewBox="0 0 900 180" className="w-full h-auto" role="img" aria-label="Three-pillar intersection into reliable AI systems">
              <line x1="150" y1="66" x2="450" y2="122" stroke="#0A0A0A" strokeOpacity="0.28" strokeWidth="1.5" />
              <line x1="450" y1="66" x2="450" y2="122" stroke="#C8102E" strokeOpacity="0.7" strokeWidth="2" />
              <line x1="750" y1="66" x2="450" y2="122" stroke="#0A0A0A" strokeOpacity="0.28" strokeWidth="1.5" />

              <rect x="40" y="18" width="220" height="48" fill="#FAF8F5" stroke="#0A0A0A" strokeWidth="1.5" />
              <text x="150" y="47" textAnchor="middle" fill="#0A0A0A" fontSize="11" fontWeight="700" fontFamily="monospace">AI &amp; ML SYSTEMS</text>

              <rect x="340" y="18" width="220" height="48" fill="#FAF8F5" stroke="#C8102E" strokeWidth="1.5" />
              <text x="450" y="47" textAnchor="middle" fill="#C8102E" fontSize="11" fontWeight="700" fontFamily="monospace">BACKEND INFRASTRUCTURE</text>

              <rect x="640" y="18" width="220" height="48" fill="#FAF8F5" stroke="#0A0A0A" strokeWidth="1.5" />
              <text x="750" y="47" textAnchor="middle" fill="#0A0A0A" fontSize="11" fontWeight="700" fontFamily="monospace">LOCAL AI EXECUTION</text>

              <rect x="250" y="116" width="400" height="48" fill="#0A0A0A" />
              <text x="450" y="145" textAnchor="middle" fill="#FFFFFF" fontSize="11.5" fontWeight="700" fontFamily="monospace">
                AUTONOMOUS, FAULT-TOLERANT SOFTWARE
              </text>
            </svg>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {STORY.pillars.map((p) => (
              <div key={p.code} className="border border-black/20 bg-white p-5">
                <span className="font-mono text-[10px] font-bold text-[#C8102E]">PILLAR {p.code}</span>
                <h3 className="mt-1.5 font-serif text-xl font-bold text-[#0A0A0A]">{p.title}</h3>
                <p className="mt-2 font-sans text-sm leading-[1.7] text-black/80">{p.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 02 // Working Ideologies + Execution Loop Graphic */}
        <section id="dossier-ideology" className="scroll-mt-20 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-black/15 pb-3">
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#C8102E]">
                02 // Engineering Ideologies
              </p>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl font-black text-[#0A0A0A]">
                How I Build, Debug, and Evaluate Software
              </h2>
            </div>
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-black/65">
              Replicate → Break → Measure → Ship
            </span>
          </div>

          {/* 4-Step Engineering Method Visual */}
          <div className="border border-black/20 bg-white p-4">
            <svg viewBox="0 0 900 90" className="w-full h-auto" role="img" aria-label="Replicate, Break, Measure, Ship engineering cycle">
              <line x1="120" y1="45" x2="780" y2="45" stroke="#0A0A0A" strokeOpacity="0.25" strokeWidth="1.5" strokeDasharray="4 5" />
              {[
                { x: 110, num: '01', lbl: 'REPLICATE', sub: 'Primary papers & stdlib' },
                { x: 335, num: '02', lbl: 'BREAK', sub: 'Faults & bad inputs' },
                { x: 560, num: '03', lbl: 'MEASURE', sub: 'Tests, latency & RAM' },
                { x: 785, num: '04', lbl: 'SHIP', sub: 'Explicit known limits' },
              ].map((n) => (
                <g key={n.num}>
                  <rect x={n.x - 85} y="16" width="170" height="58" fill="#FAF8F5" stroke="#0A0A0A" strokeWidth="1.5" />
                  <text x={n.x} y="37" textAnchor="middle" fill="#C8102E" fontSize="9.5" fontWeight="700" fontFamily="monospace">
                    {n.num} · {n.lbl}
                  </text>
                  <text x={n.x} y="56" textAnchor="middle" fill="#0A0A0A" fontSize="9.5" fontFamily="monospace">
                    {n.sub}
                  </text>
                </g>
              ))}
            </svg>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {ALL_PRINCIPLES.map((item) => (
              <div key={item.code} className="border border-black/20 bg-white p-5">
                <div className="flex items-baseline gap-2.5">
                  <span className="font-mono text-xs font-bold text-[#C8102E] tabular-nums">{item.code}</span>
                  <h3 className="font-serif text-lg font-bold text-[#0A0A0A]">{item.title}</h3>
                </div>
                <p className="mt-2 font-sans text-sm leading-[1.7] text-black/80">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 03 // Technical Stack */}
        <section id="dossier-stack" className="scroll-mt-20 space-y-6">
          <div className="border-b border-black/15 pb-3">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#C8102E]">
              03 // Tools &amp; Technologies
            </p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-black text-[#0A0A0A]">
              Languages, AI/ML &amp; Systems Stack
            </h2>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {STACK_GROUPS.map((grp) => (
              <div key={grp.title} className="border border-black/20 bg-white p-5 space-y-3">
                <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#C8102E]">
                  {grp.title}
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {grp.items.map((tech) => (
                    <span
                      key={tech}
                      className="border border-black/15 bg-[#FAF8F5] px-2.5 py-1 font-mono text-[11px] text-[#0A0A0A]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 04 & 05 // Milestones & Education Timeline */}
        <section className="grid gap-8 lg:grid-cols-12">
          <div id="dossier-milestones" className="scroll-mt-20 lg:col-span-6 space-y-4">
            <div className="border-b border-black/15 pb-3">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#C8102E]">
                04 // Milestones
              </p>
              <h2 className="mt-1 font-display text-2xl font-black text-[#0A0A0A]">
                Verified Releases &amp; Events
              </h2>
            </div>
            <div className="divide-y divide-black/15 border border-black/20 bg-white px-5">
              {MILESTONES.map((m) => (
                <div key={m.title} className="py-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-serif text-base font-bold text-[#0A0A0A]">{m.title}</h3>
                    <span className="font-mono text-[10px] font-bold text-[#C8102E] shrink-0">{m.tag}</span>
                  </div>
                  <p className="mt-1.5 font-sans text-sm leading-[1.65] text-black/80">{m.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div id="dossier-education" className="scroll-mt-20 lg:col-span-6 space-y-4">
            <div className="border-b border-black/15 pb-3">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#C8102E]">
                05 // Academic Record
              </p>
              <h2 className="mt-1 font-display text-2xl font-black text-[#0A0A0A]">
                Education History
              </h2>
            </div>
            <div className="border border-black/20 bg-white p-5">
              <div className="border-l-2 border-[#C8102E] pl-4 space-y-6">
                {EDUCATION_HISTORY.map((ed) => (
                  <div key={ed.title} className="relative">
                    <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-[#C8102E]" aria-hidden="true" />
                    <span className="font-mono text-[10px] font-bold text-[#C8102E]">{ed.period}</span>
                    <h3 className="mt-0.5 font-serif text-base font-bold text-[#0A0A0A]">{ed.title}</h3>
                    <p className="font-mono text-[11px] text-black/70 mt-0.5">{ed.org}</p>
                    <p className="mt-1.5 font-sans text-sm leading-[1.65] text-black/80">{ed.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Bottom Back CTA */}
        <footer className="border-t-2 border-black pt-8 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackToHome}
            className="border-[1.5px] border-black bg-[#0A0A0A] px-6 py-3 font-mono text-xs font-bold uppercase tracking-[0.16em] text-white hover:bg-[#C8102E] hover:border-[#C8102E] transition-colors"
          >
            ← Return to Main Portfolio
          </button>
          <span className="font-mono text-xs text-black/65">
            {NAME} · Reddirector
          </span>
        </footer>
      </main>
    </div>
  );
}
