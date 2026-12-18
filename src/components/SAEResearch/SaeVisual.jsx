import React from 'react';
import GlassCoinsPipeline from './GlassCoinsPipeline';

export default function SaeVisual() {
  return (
    <div className="flex flex-col h-full bg-white p-4 sm:p-5 font-mono text-xs text-[#0A0A0A]">
      <div className="flex items-center justify-between border-b border-black/15 pb-3 mb-4">
        <div className="flex items-center gap-2">
          <span className="sumie-live-dot h-2 w-2 rounded-full bg-[#C8102E]" />
          <span className="text-[0.66rem] font-bold uppercase tracking-widest text-black/75">
            8-STAGE REPRODUCTION PIPELINE
          </span>
        </div>
        <div className="text-[0.6rem] text-[#C8102E] font-bold border border-[#C8102E] px-2 py-0.5">
          GELU-1L · 2,048 → 4,096
        </div>
      </div>

      <GlassCoinsPipeline compact />
    </div>
  );
}
