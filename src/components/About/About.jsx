import {
  NAME,
  ROLE,
  HEADLINE,
  STORY,
  IDEOLOGIES,
} from '../../data/about'

const CORE_STACK = [
  'Python 3.12',
  'C++ (DSA)',
  'PyTorch',
  'Sparse Autoencoders',
  'RAG & Agents',
  'Ollama / Qwen',
  'qLoRA / TinyLoRA',
  'SQLite WAL',
  'pytest · Ruff · mypy',
  'Windows',
]

export default function About({ onOpenFullAbout }) {
  return (
    <section id="about" className="sumie-washi-bg text-[#0A0A0A] py-24 sm:py-32 border-t border-black/10">
      <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-16">
        {/* Section Header */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-black pb-6">
          <div className="flex items-start gap-4">
            <span className="sumie-vertical hidden sm:block font-mono text-[0.62rem] uppercase tracking-[0.26em] text-black/55 pt-1">
              ORIGIN // 03
            </span>
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#C8102E]">
                03 // Origin
              </p>
              <h2 className="font-display mt-3 text-[clamp(2.5rem,6vw,5.2rem)] font-black leading-[0.94] tracking-[-0.03em] text-[#0A0A0A]">
                {HEADLINE}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="sumie-hanko h-10 w-10 text-sm">AKS</span>
            <div className="font-mono text-xs">
              <div className="font-bold text-[#0A0A0A]">{NAME}</div>
              <div className="text-black/65">{ROLE}</div>
            </div>
          </div>
        </div>

        {/* Clean Two-Column Editorial Spread (Zero Tabs / Zero Filter Bars) */}
        <div className="mt-12 grid gap-12 lg:grid-cols-12 items-start">
          {/* Left 7 cols: Positioning & 4 Engineering Principles */}
          <div className="lg:col-span-7 min-w-0 space-y-10">
            <div className="space-y-4">
              <p className="font-serif text-xl sm:text-2xl leading-[1.55] text-[#0A0A0A]">
                {STORY.lead}
              </p>
              <p className="font-sans text-[15px] leading-[1.75] text-black/75 max-w-[65ch]">
                {STORY.body}
              </p>
            </div>

            {/* Ruled Manifesto List */}
            <div>
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#C8102E] mb-4">
                Working Principles
              </p>
              <div className="divide-y divide-black/15 border-y border-black/15">
                {IDEOLOGIES.map((item) => (
                  <div key={item.code} className="py-4 grid gap-2 sm:grid-cols-12 items-baseline">
                    <div className="sm:col-span-5 flex items-baseline gap-2.5">
                      <span className="font-mono text-[11px] font-bold text-[#C8102E] tabular-nums">
                        {item.code}
                      </span>
                      <h3 className="font-serif text-base font-bold text-[#0A0A0A]">
                        {item.title}
                      </h3>
                    </div>
                    <p className="sm:col-span-7 font-sans text-sm leading-relaxed text-black/75">
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right 5 cols: Architectural Colophon Card */}
          <aside className="lg:col-span-5 min-w-0 border-[1.5px] border-[#0A0A0A] bg-white p-6 sm:p-7 shadow-[6px_6px_0px_#C8102E] space-y-6">
            {/* Verified Output Strip */}
            <div className="grid grid-cols-3 gap-px border border-black/20 bg-black/20 font-mono">
              {STORY.stats.map((stat) => (
                <div key={stat.label} className="bg-[#FAF8F5] p-3">
                  <strong className="block font-serif text-base font-bold text-[#C8102E] tabular-nums">
                    {stat.value}
                  </strong>
                  <span className="mt-0.5 block text-[9.5px] leading-snug text-black/70">
                    {stat.label}
                  </span>
                </div>
              ))}
            </div>

            {/* Core Stack */}
            <div>
              <span className="block font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#C8102E] mb-2.5">
                Core Stack &amp; Local AI
              </span>
              <div className="flex flex-wrap gap-1.5">
                {CORE_STACK.map((tech) => (
                  <span
                    key={tech}
                    className="border border-black/15 bg-[#FAF8F5] px-2.5 py-1 font-mono text-[11px] text-[#0A0A0A]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {/* Education & Milestones */}
            <dl className="divide-y divide-black/10 border-t border-black/15 pt-2 font-mono text-[11px]">
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-black/55 uppercase">Environment</dt>
                <dd className="text-right font-semibold text-[#0A0A0A]">
                  Windows · Python 3.12
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-black/55 uppercase">Education</dt>
                <dd className="text-right font-semibold text-[#0A0A0A]">
                  B.Tech CSE · KCC (AKTU, 2029)
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-black/55 uppercase">Competitions</dt>
                <dd className="text-right font-semibold text-[#0A0A0A]">
                  Hack India Semi-Finalist · Robo Sumo 2nd
                </dd>
              </div>
              <div className="pt-2.5 flex justify-between gap-4">
                <dt className="text-black/55 uppercase">Coursework</dt>
                <dd className="text-right font-semibold text-[#0A0A0A]">
                  CS50 AI · Vizuara LLMs · Anthropic
                </dd>
              </div>
            </dl>
            <div className="pt-2">
              <button
                type="button"
                onClick={onOpenFullAbout}
                className="w-full flex items-center justify-between bg-[#0A0A0A] px-4 py-3 font-mono text-xs font-bold uppercase tracking-[0.16em] text-white hover:bg-[#C8102E] transition-colors"
              >
                <span>Read Full Origin &amp; Portrait</span>
                <span aria-hidden="true">↗</span>
              </button>
            </div>
          </aside>
        </div>
      </div>
    </section>
  )
}
