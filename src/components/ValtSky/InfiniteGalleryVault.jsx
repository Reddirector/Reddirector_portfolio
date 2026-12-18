import React, { useEffect, useRef, useState } from 'react';

const VAULT_MEDIA = [
  { id: '01', name: 'PINE_RIDGE.RAW', kind: 'PHOTO · 48 MB', thumb: 'vault-sketch-01.jpg', lane: 'Photo Lane', x: -34, y: -26, z0: 0.12 },
  { id: '02', name: 'CRANE_BAMBOO.DNG', kind: 'PHOTO · 36 MB', thumb: 'vault-sketch-02.jpg', lane: 'Photo Lane', x: 32, y: -26, z0: 0.25 },
  { id: '03', name: 'LANTERN_EAVE.PNG', kind: 'LOSSLESS · 22 MB', thumb: 'vault-sketch-03.jpg', lane: 'Photo Lane', x: -16, y: 26, z0: 0.38 },
  { id: '04', name: 'KOI_RIPPLE.MOV', kind: 'VIDEO · 1.8 GB', thumb: 'vault-sketch-04.jpg', lane: 'Video Lane', x: 34, y: 22, z0: 0.51 },
  { id: '05', name: 'CAIRN_STONES.HEIC', kind: 'PHOTO · 18 MB', thumb: 'vault-sketch-05.jpg', lane: 'Photo Lane', x: -36, y: 12, z0: 0.64 },
  { id: '06', name: 'FOOTBRIDGE.TIFF', kind: 'RAW · 64 MB', thumb: 'vault-sketch-06.jpg', lane: 'Photo Lane', x: 10, y: -20, z0: 0.77 },
  { id: '07', name: 'KYUSU_STEAM.MP4', kind: 'VIDEO · 640 MB', thumb: 'vault-sketch-07.jpg', lane: 'Video Lane', x: -14, y: -6, z0: 0.90 },
  { id: '08', name: 'INK_HORIZON.DNG', kind: 'PHOTO · 42 MB', thumb: 'vault-sketch-08.jpg', lane: 'Photo Lane', x: 16, y: 28, z0: 0.04 },
];

export default function InfiniteGalleryVault() {
  const base = import.meta.env.BASE_URL || '/';
  const [depthPhase, setDepthPhase] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hoveredId, setHoveredId] = useState(null);
  const [selectedId, setSelectedId] = useState('01');
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragRef = useRef({ active: false, startX: 0, startY: 0, baseX: 0, baseY: 0 });
  const pausedRef = useRef(false);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    let rafId = 0;
    let last = performance.now();
    const tick = (now) => {
      const dt = (now - last) / 1000;
      last = now;
      if (!pausedRef.current) {
        setDepthPhase((prev) => (prev + dt * 0.12) % 1);
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handlePointerDown = (e) => {
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      baseX: pan.x,
      baseY: pan.y,
    };
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current.active) return;
    const dx = Math.max(-32, Math.min(32, dragRef.current.baseX + (e.clientX - dragRef.current.startX) * 0.16));
    const dy = Math.max(-24, Math.min(24, dragRef.current.baseY + (e.clientY - dragRef.current.startY) * 0.16));
    setPan({ x: dx, y: dy });
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const activeItem = VAULT_MEDIA.find((m) => m.id === (hoveredId || selectedId)) || VAULT_MEDIA[0];

  return (
    <div className="space-y-3">
      {/* Dedicated Non-Overlapping Status Bar Above Canvas */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[9.5px] font-mono uppercase tracking-[0.12em]">
        <div className="inline-flex items-center gap-1.5 text-[#0A0A0A]">
          <span className="sumie-live-dot h-1.5 w-1.5 rounded-full bg-[#C8102E]" aria-hidden="true" />
          <span>{paused ? 'Paused · Drag or Inspect' : '∞ 3D Drift · Drag to Pan'}</span>
        </div>
        <span className="text-[#C8102E] font-bold tabular-nums">AES-256-IGE · O(1)</span>
      </div>

      {/* Endless 3D Field Canvas */}
      <div
        role="region"
        aria-label="ValtSky 3D Infinite Cloud Gallery"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => {
          setPaused(false);
          setHoveredId(null);
          handlePointerUp();
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        className="relative h-[240px] overflow-hidden border-[1.5px] border-black/20 bg-[#FAF8F5] select-none cursor-grab active:cursor-grabbing"
        style={{
          backgroundImage:
            'radial-gradient(rgba(10,10,10,0.09) 1px, transparent 1px)',
          backgroundSize: '22px 22px',
          perspective: '800px',
        }}
      >
        {/* Subtle depth crosshair */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-15" aria-hidden="true">
          <div className="h-32 w-32 rounded-full border border-dashed border-black" />
        </div>

        {/* 3D Drifting Media Tiles */}
        {VAULT_MEDIA.map((item) => {
          const z = (item.z0 + depthPhase) % 1; // 0 (far) -> 1 (near)
          const isHovered = hoveredId === item.id;
          const isSelected = selectedId === item.id;
          const scale = 0.45 + z * 0.48;
          const spread = 0.52 + z * 0.72;
          const leftPct = 50 + item.x * spread + pan.x * (0.35 + z * 0.5);
          const topPct = 50 + item.y * spread + pan.y * (0.35 + z * 0.5);
          const depthOpacity = isHovered ? 1 : z < 0.14 ? z / 0.14 : z > 0.9 ? (1 - z) / 0.1 : 0.35 + z * 0.65;

          return (
            <button
              key={item.id}
              type="button"
              onMouseEnter={() => {
                setHoveredId(item.id);
                setSelectedId(item.id);
                setPaused(true);
              }}
              onFocus={() => {
                setHoveredId(item.id);
                setSelectedId(item.id);
                setPaused(true);
              }}
              onBlur={() => {
                setHoveredId(null);
                setPaused(false);
              }}
              onClick={() => setSelectedId(item.id)}
              style={{
                left: `${leftPct}%`,
                top: `${topPct}%`,
                transform: `translate(-50%, -50%) scale(${isHovered ? 1.04 : scale})`,
                opacity: Math.max(0.08, Math.min(1, depthOpacity)),
                zIndex: isHovered ? 40 : Math.round(z * 25),
                transition: 'transform 220ms cubic-bezier(0.2, 0, 0, 1), border-color 150ms ease',
              }}
              className={`absolute w-20 sm:w-24 bg-white p-1 border text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C8102E] ${
                isHovered || isSelected
                  ? 'border-[#C8102E] shadow-[4px_4px_0px_#C8102E]'
                  : 'border-black/45 shadow-[2px_2px_0px_rgba(10,10,10,0.16)]'
              }`}
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#FAF8F5] border border-black/10">
                <img
                  src={`${base}${item.thumb}`}
                  alt={item.name}
                  className="h-full w-full object-cover mix-blend-multiply grayscale contrast-110"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="mt-1 flex items-center justify-between gap-1 px-0.5">
                <span className="truncate text-[8.5px] font-mono font-bold text-[#0A0A0A]">
                  {item.name}
                </span>
                <span className="text-[7.5px] font-mono text-[#C8102E] shrink-0">#{item.id}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Vault Asset Readout */}
      <div className="flex flex-wrap items-center justify-between gap-2 border border-black/15 bg-black/[0.02] px-3 py-2 text-[10px] font-mono">
        <div className="flex items-center gap-2">
          <span className="px-1.5 py-0.5 bg-[#0A0A0A] text-white font-bold">#{activeItem.id}</span>
          <span className="font-bold text-[#0A0A0A]">{activeItem.name}</span>
          <span className="text-black/55">· {activeItem.kind}</span>
        </div>
        <span className="text-[#C8102E] font-bold">64 KB POSIX STREAM · &lt; 28 MB RAM</span>
      </div>
    </div>
  );
}
