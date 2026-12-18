import React, { useEffect, useRef, useState } from 'react';

const DECK_ITEMS = [
  { id: '01', name: 'PINE_RIDGE.RAW', type: 'PHOTO', size: '48 MB', thumb: 'vault-sketch-01.jpg' },
  { id: '02', name: 'KOI_RIPPLE.MOV', type: 'VIDEO', size: '2.2 GB', thumb: 'vault-sketch-04.jpg' },
  { id: '03', name: 'CRANE_BAMBOO.DNG', type: 'PHOTO', size: '36 MB', thumb: 'vault-sketch-02.jpg' },
  { id: '04', name: 'KYUSU_STEAM.MP4', type: 'VIDEO', size: '640 MB', thumb: 'vault-sketch-07.jpg' },
  { id: '05', name: 'LANTERN_EAVE.PNG', type: 'PHOTO', size: '22 MB', thumb: 'vault-sketch-03.jpg' },
  { id: '06', name: 'FOOTBRIDGE.TIFF', type: 'PHOTO', size: '64 MB', thumb: 'vault-sketch-06.jpg' },
];

const CYCLE_SECONDS = 5.4;

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const smoothstep = (v) => {
  const x = clamp01(v);
  return x * x * (3 - 2 * x);
};

// Cubic Bezier evaluation + exact derivative for C1-continuous banking flight
function cubicBezier(p0, p1, p2, p3, t) {
  const u = 1 - t;
  const x = u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x;
  const y = u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y;
  const dx =
    3 * u * u * (p1.x - p0.x) +
    6 * u * t * (p2.x - p1.x) +
    3 * t * t * (p3.x - p2.x);
  const dy =
    3 * u * u * (p1.y - p0.y) +
    6 * u * t * (p2.y - p1.y) +
    3 * t * t * (p3.y - p2.y);
  return { x, y, dx, dy };
}

export default function ValtSkyOrigamiAnimation() {
  const base = import.meta.env.BASE_URL || '/';
  const [elapsed, setElapsed] = useState(0);
  const [paused, setPaused] = useState(false);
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
      const dt = Math.max(0, (now - last) / 1000);
      last = now;
      if (!pausedRef.current) {
        setElapsed((prev) => prev + dt);
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const safeElapsed = Math.max(0, elapsed);
  const totalCycles = Math.floor(safeElapsed / CYCLE_SECONDS);
  const t = (safeElapsed % CYCLE_SECONDS) / CYCLE_SECONDS; // 0..1
  const activeIdx = ((totalCycles % DECK_ITEMS.length) + DECK_ITEMS.length) % DECK_ITEMS.length;
  const currentItem = DECK_ITEMS[activeIdx] || DECK_ITEMS[0];
  const nextItem = DECK_ITEMS[(activeIdx + 1) % DECK_ITEMS.length] || DECK_ITEMS[0];
  const backItem = DECK_ITEMS[(activeIdx + 2) % DECK_ITEMS.length] || DECK_ITEMS[0];

  // Smooth sequential phases:
  // 0.00 - 0.16: Card lifts off Media Deck to Fold Stage (x: 14% -> 35%)
  // 0.16 - 0.34: Left corner triangle folds inward along diagonal crease
  // 0.24 - 0.42: Right corner triangle folds inward symmetrically to form nose
  // 0.40 - 0.56: Left & Right wings crease along center spine + pitch forward
  // 0.56 - 0.90: Smooth Cubic Bezier flight into the Cloud in the Sky
  // 0.86 - 1.00: Cloud pulses crimson as lossless asset seals
  const liftP = smoothstep(t / 0.16);
  const leftCornerP = smoothstep((t - 0.16) / 0.18);
  const rightCornerP = smoothstep((t - 0.24) / 0.18);
  const wingFoldP = smoothstep((t - 0.40) / 0.16);
  const flyP = smoothstep((t - 0.56) / 0.34);
  const sealFlash = t >= 0.85;

  let phaseLabel = '01 · LIFTING FROM MEDIA DECK';
  let phaseDesc = `Reading ${currentItem.name} (${currentItem.size}) in 64 KB POSIX slices (< 32 MB RAM).`;
  if (t >= 0.16 && t < 0.40) {
    phaseLabel = '02 · FOLDING CORNERS ALONG CREASES';
    phaseDesc = `Creasing ${currentItem.name} into an encrypted MTProto 2.0 origami nose cone.`;
  } else if (t >= 0.40 && t < 0.56) {
    phaseLabel = '03 · CREASING WINGS & PITCHING';
    phaseDesc = `Folding left & right wings along the central spine (100% EXIF & Bayer intact).`;
  } else if (t >= 0.56 && t < 0.86) {
    phaseLabel = '04 · FLYING TO TELEGRAM CLOUD';
    phaseDesc = `Streaming over 4-socket MTProto 2.0 worker pool directly to your private channel.`;
  } else if (t >= 0.86) {
    phaseLabel = '05 · SEALED IN CLOUD VAULT';
    phaseDesc = `${currentItem.name} committed to SQLite WAL with zero intermediaries.`;
  }

  // Smooth C1 position & rotation
  let actorX = 14 + liftP * 21; // 14% -> 35%
  let actorY = 58 - Math.sin(liftP * Math.PI) * 6;
  let tiltZ = -2 + liftP * 2 + wingFoldP * 54; // turns nose (originally UP) toward flight tangent!
  let tiltX = wingFoldP * 44; // pitches plane into 3D perspective
  let actorScale = 1 - wingFoldP * 0.06;
  let actorOpacity = 1;

  if (t >= 0.56) {
    const bez = cubicBezier(
      { x: 35, y: 58 },
      { x: 48, y: 24 },
      { x: 68, y: 20 },
      { x: 82, y: 42 },
      flyP,
    );
    actorX = bez.x;
    actorY = bez.y;
    // Analytical flight angle (in degrees, +90 because paper-plane nose points UP at 0deg)
    const tangentDeg = (Math.atan2(bez.dy, bez.dx) * 180) / Math.PI + 90;
    // Blend smoothly from wingFoldP's 54deg into tangentDeg
    const blend = smoothstep((t - 0.56) / 0.08);
    tiltZ = 54 * (1 - blend) + tangentDeg * blend;
    tiltX = 44 + flyP * 10;
    actorScale = 0.94 - flyP * 0.42;
    actorOpacity = t > 0.83 ? Math.max(0, 1 - (t - 0.83) / 0.08) : 1;
  }

  const vaultedCount = totalCycles + (t >= 0.86 ? 1 : 0);

  return (
    <div className="border-[1.5px] border-black bg-white p-5 sm:p-6 shadow-[6px_6px_0px_#C8102E] font-mono text-xs space-y-5">
      {/* Top Status & Pause Control */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="sumie-live-dot h-2 w-2 rounded-full bg-[#C8102E]" />
          <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] text-[#C8102E]">
            {phaseLabel}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          className="border border-black/25 bg-white px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-black hover:border-[#C8102E] hover:text-[#C8102E] transition-colors"
        >
          {paused ? '▶ Resume Flight' : '❚❚ Pause'}
        </button>
      </div>

      {/* Open Sky 3D Stage */}
      <div
        className="relative h-[320px] sm:h-[350px] overflow-hidden border-[1.5px] border-black/20 bg-gradient-to-b from-[#FAF8F5] via-white to-[#F7F4EE] select-none"
        style={{
          backgroundImage: 'radial-gradient(rgba(10,10,10,0.06) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
          perspective: '1100px',
        }}
      >
        {/* LEFT: Media Deck */}
        <div
          style={{ left: '14%', top: '58%', transform: 'translate(-50%, -50%)' }}
          className="absolute w-24 sm:w-28"
        >
          <div className="relative h-28 sm:h-32 w-full">
            <div className="absolute inset-0 translate-x-2.5 translate-y-2.5 rotate-3 border border-black/25 bg-white p-1">
              <img
                src={`${base}${backItem.thumb}`}
                alt=""
                className="h-full w-full object-cover opacity-50 grayscale mix-blend-multiply"
              />
            </div>
            <div className="absolute inset-0 translate-x-1 translate-y-1 -rotate-2 border border-black/45 bg-white p-1">
              <img
                src={`${base}${nextItem.thumb}`}
                alt=""
                className="h-full w-full object-cover opacity-80 grayscale mix-blend-multiply"
              />
            </div>
            <div className="relative h-full w-full border-[1.5px] border-black bg-white p-1.5 shadow-[3px_3px_0px_rgba(10,10,10,0.15)] flex flex-col justify-between">
              <div className="flex-1 overflow-hidden bg-[#FAF8F5] border border-black/10">
                <img
                  src={`${base}${nextItem.thumb}`}
                  alt={nextItem.name}
                  className="h-full w-full object-cover grayscale mix-blend-multiply"
                />
              </div>
              <div className="mt-1 flex items-center justify-between text-[8px]">
                <span className="font-bold truncate">{nextItem.type}</span>
                <span className="text-[#C8102E] font-bold">{nextItem.size}</span>
              </div>
            </div>
          </div>
          <div className="mt-3 text-center text-[9px] uppercase tracking-[0.14em] text-black/60 font-bold">
            Photos &amp; Videos
          </div>
        </div>

        {/* MOVING 3D HINGED ORIGAMI SHEET -> PAPER AIRPLANE */}
        <div
          style={{
            left: `${actorX}%`,
            top: `${actorY}%`,
            transform: `translate(-50%, -50%) scale(${actorScale}) rotateZ(${tiltZ}deg) rotateX(${tiltX}deg)`,
            transformStyle: 'preserve-3d',
            opacity: actorOpacity,
          }}
          className="pointer-events-none absolute z-20 w-28 h-28 sm:w-32 sm:h-32"
        >
          {/* LEFT WING HALF (folds along vertical center spine x=50%) */}
          <div
            style={{
              transformStyle: 'preserve-3d',
              transformOrigin: '50% 50%',
              transform: `rotateY(${wingFoldP * 54}deg)`,
            }}
            className="absolute inset-0"
          >
            {/* Lower-left main wing body (stays flat on left wing) */}
            <div
              style={{
                clipPath: 'polygon(50% 0%, 50% 100%, 0% 100%, 0% 50%)',
                WebkitClipPath: 'polygon(50% 0%, 50% 100%, 0% 100%, 0% 50%)',
              }}
              className="absolute inset-0 bg-white border border-black overflow-hidden"
            >
              <img
                src={`${base}${currentItem.thumb}`}
                alt={currentItem.name}
                className="h-full w-full object-cover grayscale contrast-115"
              />
              {/* Dynamic crease shading as wing folds */}
              <div
                style={{ opacity: wingFoldP * 0.18 }}
                className="absolute inset-0 bg-black pointer-events-none"
              />
            </div>

            {/* Top-left corner triangle that physically folds INWARD 170° over the wing */}
            <div
              style={{
                transformStyle: 'preserve-3d',
                transformOrigin: '50% 0%',
                transform: `rotate3d(1, 1, 0, ${leftCornerP * 172}deg)`,
              }}
              className="absolute inset-0"
            >
              {/* Front of corner (the actual image corner) */}
              <div
                style={{
                  clipPath: 'polygon(0% 0%, 50% 0%, 0% 50%)',
                  WebkitClipPath: 'polygon(0% 0%, 50% 0%, 0% 50%)',
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                }}
                className="absolute inset-0 bg-white overflow-hidden"
              >
                <img
                  src={`${base}${currentItem.thumb}`}
                  alt=""
                  className="h-full w-full object-cover grayscale contrast-115"
                />
              </div>
              {/* Back of corner (crimson-tinted Washi underside revealed as it folds in!) */}
              <div
                style={{
                  clipPath: 'polygon(0% 0%, 50% 0%, 0% 50%)',
                  WebkitClipPath: 'polygon(0% 0%, 50% 0%, 0% 50%)',
                  transform: 'rotateY(180deg)',
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                }}
                className="absolute inset-0 bg-[#C8102E]/85 border border-[#0A0A0A]"
              />
            </div>
          </div>

          {/* RIGHT WING HALF (folds symmetrically along vertical center spine x=50%) */}
          <div
            style={{
              transformStyle: 'preserve-3d',
              transformOrigin: '50% 50%',
              transform: `rotateY(${-wingFoldP * 54}deg)`,
            }}
            className="absolute inset-0"
          >
            {/* Lower-right main wing body */}
            <div
              style={{
                clipPath: 'polygon(50% 0%, 100% 50%, 100% 100%, 50% 100%)',
                WebkitClipPath: 'polygon(50% 0%, 100% 50%, 100% 100%, 50% 100%)',
              }}
              className="absolute inset-0 bg-white border border-black overflow-hidden"
            >
              <img
                src={`${base}${currentItem.thumb}`}
                alt=""
                className="h-full w-full object-cover grayscale contrast-115"
              />
              <div
                style={{ opacity: wingFoldP * 0.08 }}
                className="absolute inset-0 bg-[#C8102E] pointer-events-none"
              />
            </div>

            {/* Top-right corner triangle that physically folds INWARD 170° */}
            <div
              style={{
                transformStyle: 'preserve-3d',
                transformOrigin: '50% 0%',
                transform: `rotate3d(-1, 1, 0, ${rightCornerP * 172}deg)`,
              }}
              className="absolute inset-0"
            >
              <div
                style={{
                  clipPath: 'polygon(50% 0%, 100% 0%, 100% 50%)',
                  WebkitClipPath: 'polygon(50% 0%, 100% 0%, 100% 50%)',
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                }}
                className="absolute inset-0 bg-white overflow-hidden"
              >
                <img
                  src={`${base}${currentItem.thumb}`}
                  alt=""
                  className="h-full w-full object-cover grayscale contrast-115"
                />
              </div>
              <div
                style={{
                  clipPath: 'polygon(50% 0%, 100% 0%, 100% 50%)',
                  WebkitClipPath: 'polygon(50% 0%, 100% 0%, 100% 50%)',
                  transform: 'rotateY(180deg)',
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                }}
                className="absolute inset-0 bg-[#0A0A0A]/85"
              />
            </div>
          </div>

          {/* Center Spine Crease Line */}
          <div
            style={{ opacity: Math.max(leftCornerP, wingFoldP) }}
            className="pointer-events-none absolute inset-y-0 left-1/2 w-[1.5px] -translate-x-1/2 bg-[#C8102E]"
          />
        </div>

        {/* RIGHT: Cloud in the Sky */}
        <div
          style={{ left: '82%', top: '42%', transform: 'translate(-50%, -50%)' }}
          className="absolute w-44 sm:w-52 flex flex-col items-center"
        >
          <div
            className={`relative w-full transition-transform duration-300 ${
              sealFlash ? 'scale-105' : 'scale-100'
            }`}
          >
            <svg viewBox="0 0 240 140" className="w-full h-auto drop-shadow-[4px_6px_0px_rgba(10,10,10,0.12)]" aria-hidden="true">
              <path
                d="M 52 114 C 28 114, 14 97, 14 78 C 14 60, 28 45, 47 44 C 53 23, 74 10, 98 10 C 122 10, 142 22, 150 40 C 157 36, 166 34, 175 34 C 202 34, 224 54, 224 79 C 224 99, 207 114, 184 114 Z"
                fill="#FFFFFF"
                stroke={sealFlash ? '#C8102E' : '#0A0A0A'}
                strokeWidth={sealFlash ? '2.5' : '2'}
                strokeLinejoin="round"
              />
              <path
                d="M 56 106 C 36 106, 24 93, 24 78 C 24 64, 35 53, 50 52"
                fill="none"
                stroke="#C8102E"
                strokeOpacity={sealFlash ? '0.85' : '0.28'}
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center pt-3 text-center">
              <span className="text-[8.5px] font-bold uppercase tracking-[0.18em] text-[#C8102E]">
                TELEGRAM CLOUD
              </span>
              <span className="font-serif text-sm sm:text-base font-bold text-[#0A0A0A] leading-tight">
                ValtSky Vault
              </span>
              <span
                className={`mt-1 px-2 py-0.5 text-[8px] font-bold tabular-nums border ${
                  sealFlash
                    ? 'bg-[#C8102E] text-white border-[#C8102E]'
                    : 'bg-[#FAF8F5] text-[#0A0A0A] border-black/20'
                }`}
              >
                {sealFlash ? 'SEALED ✓' : `${String(vaultedCount).padStart(2, '0')} VAULTED`}
              </span>
            </div>
          </div>
          <span className="mt-1 text-[8.5px] uppercase tracking-[0.14em] text-black/55 font-bold">
            MTProto 2.0 · Zero Intermediary
          </span>
        </div>
      </div>

      {/* Live Process Narration Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-black/15 bg-black/[0.02] px-4 py-3">
        <p className="font-serif text-sm text-[#0A0A0A] leading-snug">{phaseDesc}</p>
        <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#C8102E] shrink-0 tabular-nums">
          {currentItem.name} · &lt; 32 MB RAM
        </span>
      </div>
    </div>
  );
}
