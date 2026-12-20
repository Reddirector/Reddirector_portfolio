import React, { useState } from 'react';
import { HiddenGemButton } from '../Game/HiddenGem';

const NPX_COMMAND = 'npx skills@latest add Reddirector/reddirectorskills';
const GITHUB_URL = 'https://github.com/Reddirector/reddirectorskills';

export default function VerifiedProductFinderVisual() {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(NPX_COMMAND).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <article className="mx-auto w-full max-w-[460px] sm:min-h-[505px] flex flex-col justify-between border-[1.5px] border-black bg-white p-5 sm:p-6 text-[#0A0A0A] shadow-[6px_6px_0_0_#C8102E]">
      {/* Top Strip */}
      <div className="flex items-center justify-between gap-2 border-b border-black/15 pb-3">
        <span className="bg-[#C8102E] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-white">
          AI Agent Skill
        </span>
        <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.12em] text-black/60">
          3 / Run · Judge-Gated
        </span>
      </div>

      {/* Still Sumi-e AI Binoculars Sticker Centerpiece */}
      <div className="relative my-3 flex items-center justify-center border border-black/15 bg-gradient-to-b from-[#FAF8F5] to-white py-5 px-4">
        <span className="absolute left-2.5 top-2.5 h-2 w-2 border-l-[1.5px] border-t-[1.5px] border-[#C8102E]" aria-hidden="true" />
        <span className="absolute right-2.5 top-2.5 h-2 w-2 border-r-[1.5px] border-t-[1.5px] border-[#C8102E]" aria-hidden="true" />
        <span className="absolute bottom-2.5 left-2.5 h-2 w-2 border-b-[1.5px] border-l-[1.5px] border-[#C8102E]" aria-hidden="true" />
        <span className="absolute bottom-2.5 right-2.5 h-2 w-2 border-b-[1.5px] border-r-[1.5px] border-[#C8102E]" aria-hidden="true" />

        <div className="relative inline-flex items-center justify-center">
          <img
            src={`${import.meta.env.BASE_URL}ai-binocular-sticker.jpg`}
            alt="Minimalist sumi-e AI figure inspecting products with crimson binoculars"
            className="h-36 w-36 sm:h-40 sm:w-40 object-contain mix-blend-multiply select-none"
          />
          <HiddenGemButton
            gemId="github"
            imgClassName="h-4 w-4 sm:h-[18px] sm:w-[18px]"
            className="absolute left-[32%] bottom-[15%] z-20 rounded-full bg-white/90 p-0.5 shadow-[0_0_0_1px_rgba(10,10,10,0.18)]"
          />
        </div>
      </div>

      {/* Title & Plain-English Summary */}
      <div>
        <div className="flex items-center justify-between gap-2">
          <h4 className="font-display text-xl sm:text-[1.35rem] font-black tracking-[-0.02em] text-[#0A0A0A]">
            Verified Product Finder
          </h4>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex shrink-0 items-center justify-center border-[1.5px] border-[#C8102E] bg-[#C8102E] px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-white hover:bg-[#0A0A0A] hover:border-[#0A0A0A] transition-colors"
          >
            GitHub ↗
          </a>
        </div>
        <p className="mt-2 font-serif text-[0.94rem] leading-[1.55] text-black/85">
          Verifies up to 3 unseen products per run from real listings or pasted links—tracking latest buyers, purchase volume, top helpful-voted reviews, buying &amp; price graphs, and cheaper alternatives—or says &ldquo;Could not verify&rdquo;.
        </p>

        {/* How It Works — Compact Architecture Strip */}
        <div className="mt-3 grid grid-cols-3 gap-1.5 border border-black/15 bg-[#FAF8F5] p-2 font-mono text-[9px] leading-[1.35] text-[#0A0A0A]">
          <div className="border-r border-black/10 pr-1.5">
            <span className="block font-bold uppercase tracking-wider text-[#C8102E]">1. Verify</span>
            Review, Seller &amp; Price agents in parallel
          </div>
          <div className="border-r border-black/10 px-1.5">
            <span className="block font-bold uppercase tracking-wider text-[#C8102E]">2. Score</span>
            Python 3 Trust 0–100 + Mermaid/ASCII graphs
          </div>
          <div className="pl-1.5">
            <span className="block font-bold uppercase tracking-wider text-[#C8102E]">3. Judge</span>
            1-pass evidence audit; no-repeat memory
          </div>
        </div>
      </div>

      {/* Bottom Full-Width Install Row */}
      <div className="mt-3 border-t border-black/15 pt-3">
        <div className="flex min-w-0 items-center justify-between gap-2 border border-black/25 bg-[#FAF8F5] px-2.5 py-1.5">
          <code className="min-w-0 flex-1 whitespace-nowrap font-mono text-[9px] sm:text-[9.5px] text-[#0A0A0A]">
            {NPX_COMMAND}
          </code>
          <button
            type="button"
            onClick={handleCopy}
            className="w-[58px] shrink-0 border border-black bg-[#0A0A0A] py-0.5 text-center font-mono text-[9.5px] font-bold uppercase tracking-wider text-white hover:bg-[#C8102E] hover:border-[#C8102E] transition-colors"
          >
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      </div>
    </article>
  );
}
