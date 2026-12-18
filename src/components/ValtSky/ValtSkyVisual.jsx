import React from 'react';
import InfiniteGalleryVault from './InfiniteGalleryVault';

export default function ValtSkyVisual() {
  return (
    <div className="flex flex-col h-full bg-white p-4 sm:p-5 font-mono text-xs text-[#0A0A0A]">
      {/* Top Vault Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/15 pb-3 mb-3">
        <div className="flex items-center gap-2">
          <span className="sumie-live-dot h-2 w-2 rounded-full bg-[#C8102E]" />
          <span className="text-[0.66rem] font-bold uppercase tracking-widest text-black/75">
            ∞ UNLIMITED CLOUD VAULT
          </span>
        </div>
        <span className="border border-black/25 bg-black/[0.03] px-2 py-0.5 text-[0.6rem] font-bold text-black">
          INFINITE 3D GALLERY
        </span>
      </div>

      {/* 3D Infinite Gallery Showcase */}
      <div className="my-auto">
        <InfiniteGalleryVault />
      </div>
    </div>
  );
}
