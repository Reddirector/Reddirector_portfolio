import React, { useEffect, useRef, useState } from 'react';

const INITIAL_WAL = [
  'SAVED #8412 · PINE_RIDGE.RAW · ✓',
  'SAVED #8411 · KOI_RIPPLE.MOV · ✓',
  'SAVED #8410 · CRANE_BAMBOO.DNG · ✓',
  'SAVED #8409 · KYUSU_STEAM.MP4 · ✓',
];

const SAMPLE_ASSETS = [
  'PINE_RIDGE.RAW',
  'CRANE_BAMBOO.DNG',
  'LANTERN_EAVE.PNG',
  'FOOTBRIDGE.TIFF',
  'KOI_RIPPLE.MOV',
  'KYUSU_STEAM.MP4',
];

const STAGE_CAPTIONS = {
  default:
    'Photos take an express lane so a huge 2.2 GB video never makes your camera roll wait—using less than 32 MB of memory.',
  col1: 'Step 1 (Your Device): Every photo & video is scanned for safety and kept at 100% original camera quality.',
  col2: 'Step 2 (Tiny Pieces): Huge videos are sliced into tiny 64 KB pieces so your phone never runs out of memory.',
  col3: 'Step 3 (4 Parallel Lanes): Photos zip across the Express Lane while 3 Video Lanes stream pieces side-by-side.',
  col4: 'Step 4 (Your Private Telegram): Pieces arrive, verify integrity, and save permanently to your private channel.',
};

export default function ValtSkyTelemetryLoom() {
  const [dualLane, setDualLane] = useState(true);
  const [paused, setPaused] = useState(false);
  const [hoverCol, setHoverCol] = useState('default');

  const canvasRef = useRef(null);
  const ramRef = useRef(null);
  const ttfbRef = useRef(null);
  const pulseRef = useRef(null);
  const walRowsRef = useRef([]);

  const stateRef = useRef({
    dualLane: true,
    paused: false,
    packets: [],
    nextVideoSpawn: 0,
    nextPhotoSpawn: 0.4,
    videoRR: 1,
    ramMb: 22.4,
    walSeq: 8413,
    holQueueCount: 0,
    pulseAlpha: 0,
  });

  useEffect(() => {
    stateRef.current.dualLane = dualLane;
    if (dualLane) {
      stateRef.current.holQueueCount = 0;
    }
  }, [dualLane]);

  useEffect(() => {
    stateRef.current.paused = paused;
  }, [paused]);

  const injectPhoto = () => {
    const s = stateRef.current;
    s.packets.push({
      kind: 'photo',
      x: 194,
      lane: s.dualLane ? 0 : 1,
      speed: s.dualLane ? 360 : 140,
      w: 18,
      h: 12,
    });
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const s = stateRef.current;
    if (s.packets.length === 0) {
      s.packets = [
        { kind: 'photo', x: 520, lane: 0, speed: 360, w: 18, h: 12 },
        { kind: 'video', x: 470, lane: 1, speed: 140, w: 12, h: 10 },
        { kind: 'video', x: 590, lane: 2, speed: 140, w: 12, h: 10 },
        { kind: 'video', x: 530, lane: 3, speed: 140, w: 12, h: 10 },
        { kind: 'video', x: 665, lane: 1, speed: 140, w: 12, h: 10 },
      ];
    }

    const LANE_Y = [82, 142, 202, 262];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
    };
    resize();
    window.addEventListener('resize', resize);

    let rafId = 0;
    let last = performance.now();
    let uiTick = 0;

    const pushWalRow = (kind) => {
      const seq = s.walSeq++;
      const asset =
        kind === 'photo'
          ? SAMPLE_ASSETS[seq % 4]
          : SAMPLE_ASSETS[4 + (seq % 2)];
      const line = `SAVED #${seq} · ${asset} · ✓`;
      for (let i = 3; i > 0; i--) {
        const cur = walRowsRef.current[i];
        const prev = walRowsRef.current[i - 1];
        if (cur && prev) cur.textContent = prev.textContent;
      }
      if (walRowsRef.current[0]) {
        walRowsRef.current[0].textContent = line;
      }
    };

    const draw = (dt) => {
      const w = canvas.width;
      const h = canvas.height;
      const sx = w / 960;
      const sy = h / 360;

      ctx.clearRect(0, 0, w, h);
      ctx.save();
      ctx.scale(sx, sy);

      if (!s.paused && !prefersReduced) {
        s.nextVideoSpawn -= dt;
        s.nextPhotoSpawn -= dt;

        if (s.nextVideoSpawn <= 0) {
          s.nextVideoSpawn = 0.28;
          const lane = s.videoRR;
          s.videoRR = s.videoRR >= 3 ? 1 : s.videoRR + 1;
          s.packets.push({
            kind: 'video',
            x: 375,
            lane,
            speed: 140,
            w: 12,
            h: 10,
          });
        }

        if (s.nextPhotoSpawn <= 0) {
          s.nextPhotoSpawn = 1.1;
          s.packets.push({
            kind: 'photo',
            x: 194,
            lane: s.dualLane ? 0 : 1,
            speed: s.dualLane ? 360 : 140,
            w: 18,
            h: 12,
          });
        }
      }

      const nextPackets = [];
      let activePhotoStall = 0;

      for (let i = 0; i < s.packets.length; i++) {
        const p = s.packets[i];
        if (!s.paused && !prefersReduced) {
          if (!s.dualLane && p.kind === 'photo' && p.x >= 415 && p.x < 735) {
            p.x += 46 * dt;
            activePhotoStall++;
          } else {
            p.x += p.speed * dt;
          }
        }

        if (p.x >= 742) {
          s.pulseAlpha = 0.95;
          if (!s.paused && !prefersReduced) {
            pushWalRow(p.kind);
          }
          continue;
        }
        nextPackets.push(p);

        let y = LANE_Y[p.lane];
        if (p.kind === 'photo' && !s.dualLane && p.x < 275) {
          const blend = Math.max(0, Math.min(1, (p.x - 194) / 81));
          y = 82 + blend * (142 - 82);
        }

        if (p.kind === 'photo') {
          // Smooth luminous crimson trail behind Express Lane photos
          if (s.dualLane && p.x > 220) {
            const grad = ctx.createLinearGradient(p.x - 42, y, p.x, y);
            grad.addColorStop(0, 'rgba(200, 16, 46, 0)');
            grad.addColorStop(1, 'rgba(200, 16, 46, 0.30)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.roundRect(p.x - 42, y - 3, 42, 6, 3);
            ctx.fill();
          }
          // Sleek Crimson Photo Pill with miniature picture-frame silhouette
          const px = p.x - p.w / 2;
          const py = y - p.h / 2;
          ctx.fillStyle = '#C8102E';
          ctx.beginPath();
          ctx.roundRect(px - 2, py - 2, p.w + 4, p.h + 4, 4);
          ctx.fill();

          // Inner white picture border + mountain/sun glyph
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 1.2;
          ctx.strokeRect(px + 1, py + 0.5, p.w - 2, p.h - 1);
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(px + 5.5, py + 4.5, 1.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(px + 3, py + p.h - 2);
          ctx.lineTo(px + 8.5, py + 4.5);
          ctx.lineTo(px + 12, py + p.h - 2);
          ctx.lineTo(px + 14.5, py + 6);
          ctx.lineTo(px + p.w - 2.5, py + p.h - 2);
          ctx.closePath();
          ctx.fill();
        } else {
          // Sleek Ink Film-Frame Capsule for 64 KB Video Pieces (with play-triangle notch)
          const vx = p.x - p.w / 2 - 2;
          const vy = y - p.h / 2 - 1;
          const vw = p.w + 4;
          const vh = p.h + 2;
          ctx.fillStyle = '#0A0A0A';
          ctx.beginPath();
          ctx.roundRect(vx, vy, vw, vh, 5);
          ctx.fill();

          // Crisp white center play triangle
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.moveTo(vx + vw * 0.4, vy + 3);
          ctx.lineTo(vx + vw * 0.72, vy + vh * 0.5);
          ctx.lineTo(vx + vw * 0.4, vy + vh - 3);
          ctx.closePath();
          ctx.fill();
        }
      }
      s.packets = nextPackets;
      s.holQueueCount = activePhotoStall;

      // Traffic Jam Warning Badge in Legacy Single-Queue Mode
      if (!s.dualLane && activePhotoStall > 0) {
        ctx.fillStyle = '#C8102E';
        ctx.fillRect(435, 112, 118, 18);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 9px monospace';
        ctx.fillText('TRAFFIC JAM! WAITING', 442, 124);
      }

      // Draw Bounded Memory Guard Fill inside Col 2
      const targetRam = s.dualLane
        ? 21.8 + Math.sin(performance.now() * 0.0022) * 2.8 + Math.min(3.5, s.packets.length * 0.25)
        : 27.5 + Math.min(4.0, activePhotoStall * 0.9);
      s.ramMb += (targetRam - s.ramMb) * 0.08;
      const ramRatio = Math.max(0.15, Math.min(0.96, s.ramMb / 32.0));

      const meterX = 242;
      const meterY = 264;
      const meterW = 136;
      const meterH = 52;
      const fillH = Math.round(meterH * ramRatio);

      ctx.fillStyle = 'rgba(200, 16, 46, 0.14)';
      ctx.fillRect(meterX, meterY + (meterH - fillH), meterW, fillH);
      ctx.fillStyle = '#C8102E';
      ctx.fillRect(meterX, meterY + (meterH - fillH), meterW, 2.5);

      if (s.pulseAlpha > 0) {
        s.pulseAlpha = Math.max(0, s.pulseAlpha - dt * 4.5);
      }
      if (pulseRef.current) {
        pulseRef.current.style.opacity = String(s.pulseAlpha.toFixed(2));
      }

      uiTick += dt;
      if (uiTick >= 0.1) {
        uiTick = 0;
        if (ramRef.current) {
          ramRef.current.textContent = `MEMORY: ${s.ramMb.toFixed(1)} / 32 MB`;
        }
        if (ttfbRef.current) {
          ttfbRef.current.textContent = s.dualLane
            ? 'PHOTO WAIT: 0.14 s'
            : `PHOTO WAIT: +${(4.2 + activePhotoStall * 2.1).toFixed(1)} s`;
        }
      }

      ctx.restore();
    };

    const frame = (now) => {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      draw(dt);
      rafId = requestAnimationFrame(frame);
    };
    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div
      className="w-full bg-[#FAF8F5] border-[1.5px] border-[#0A0A0A] shadow-[6px_6px_0px_#C8102E] select-none font-mono text-xs text-[#0A0A0A]"
      style={{ contain: 'layout style' }}
    >
      {/* Top Fixed-Height Layman Telemetry Header */}
      <div className="h-[52px] border-b border-[#0A0A0A] bg-white px-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="sumie-live-dot h-2 w-2 rounded-full bg-[#C8102E] shrink-0" />
          <span className="truncate text-[11px] font-bold uppercase tracking-[0.12em]">
            HOW VALTSKY BACKS UP YOUR PHOTOS &amp; VIDEOS
          </span>
        </div>

        <div className="hidden md:flex items-center divide-x divide-black/20 text-[11px] tabular-nums shrink-0">
          <span ref={ramRef} className="w-[19ch] pr-3 text-right font-bold">
            MEMORY: 22.4 / 32 MB
          </span>
          <span
            ref={ttfbRef}
            className={`w-[19ch] px-3 text-right font-bold ${
              dualLane ? 'text-[#0A0A0A]' : 'text-[#C8102E]'
            }`}
          >
            PHOTO WAIT: 0.14 s
          </span>
          <span className="w-[17ch] pl-3 text-right font-bold text-[#C8102E]">
            QUALITY: 100%
          </span>
        </div>
      </div>

      {/* Main Responsive Schematic Viewport (scrolls cleanly on narrow phones without squishing) */}
      <div className="overflow-x-auto">
        <div
          className="relative min-w-[680px] h-[300px] sm:h-[360px] overflow-hidden"
          style={{
            backgroundImage: 'radial-gradient(rgba(10,10,10,0.09) 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        >
        {/* Layer 1: Static Blueprint SVG */}
        <svg
          viewBox="0 0 960 360"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full"
        >
          {/* Col 1: Your Phone / Device */}
          <rect x="18" y="44" width="174" height="76" fill="#FFFFFF" stroke={hoverCol === 'col1' ? '#C8102E' : '#0A0A0A'} strokeWidth="1.5" />
          <text x="30" y="68" fill="#C8102E" fontSize="10" fontWeight="700" fontFamily="monospace">YOUR PHOTOS</text>
          <text x="30" y="88" fill="#0A0A0A" fontSize="9.5" fontFamily="monospace">100% Original Quality</text>
          <text x="30" y="105" fill="#0A0A0A" fillOpacity="0.7" fontSize="9" fontFamily="monospace">Zero Compression · No Blur</text>

          <rect x="18" y="148" width="174" height="82" fill="#FFFFFF" stroke={hoverCol === 'col1' ? '#C8102E' : '#0A0A0A'} strokeWidth="1.5" />
          <text x="30" y="174" fill="#0A0A0A" fontSize="10" fontWeight="700" fontFamily="monospace">BIG 4K VIDEOS</text>
          <text x="30" y="194" fill="#0A0A0A" fillOpacity="0.7" fontSize="9.5" fontFamily="monospace">2.2 GB Movie Files</text>
          <text x="30" y="214" fill="#C8102E" fontSize="9" fontWeight="700" fontFamily="monospace">Safety Checked ✓</text>

          {/* Col 2: Tiny-Piece Slicer + Memory Guard */}
          <line x1="192" y1="82" x2="740" y2="82" stroke="#0A0A0A" strokeOpacity="0.22" strokeWidth="1.5" />
          <line x1="192" y1="189" x2="295" y2="189" stroke="#0A0A0A" strokeOpacity="0.3" strokeWidth="2" />
          <path d="M 375 189 L 405 142 L 740 142" fill="none" stroke="#0A0A0A" strokeOpacity="0.22" strokeWidth="1.5" />
          <path d="M 375 189 L 405 202 L 740 202" fill="none" stroke="#0A0A0A" strokeOpacity="0.22" strokeWidth="1.5" />
          <path d="M 375 189 L 405 262 L 740 262" fill="none" stroke="#0A0A0A" strokeOpacity="0.22" strokeWidth="1.5" />

          <rect x="295" y="162" width="84" height="54" fill="#FFFFFF" stroke={hoverCol === 'col2' ? '#C8102E' : '#0A0A0A'} strokeWidth="1.5" />
          <text x="337" y="185" textAnchor="middle" fill="#C8102E" fontSize="10" fontWeight="700" fontFamily="monospace">CHOP</text>
          <text x="337" y="203" textAnchor="middle" fill="#0A0A0A" fontSize="9" fontFamily="monospace">Tiny 64 KB</text>

          <rect x="230" y="245" width="160" height="86" fill="#FFFFFF" stroke={hoverCol === 'col2' ? '#C8102E' : '#0A0A0A'} strokeWidth="1.5" />
          <text x="242" y="260" fill="#0A0A0A" fontSize="9" fontWeight="700" fontFamily="monospace">PHONE MEMORY GUARD</text>
          <line x1="238" y1="270" x2="382" y2="270" stroke="#C8102E" strokeWidth="1" strokeDasharray="4 3" />
          <text x="380" y="281" textAnchor="end" fill="#C8102E" fontSize="8.5" fontWeight="700" fontFamily="monospace">32 MB LIMIT</text>

          {/* Col 3 Labels: 4 Parallel Lanes */}
          <text x="435" y="68" fill={dualLane ? '#C8102E' : '#0A0A0A'} fontSize="10" fontWeight="700" fontFamily="monospace">
            {dualLane ? 'EXPRESS PHOTO LANE (NO WAITING!)' : 'OLD SINGLE LANE (STUCK IN LINE)'}
          </text>
          <text x="435" y="130" fill="#0A0A0A" fillOpacity="0.82" fontSize="9.5" fontWeight="600" fontFamily="monospace">VIDEO LANE 1 · FILM PIECES</text>
          <text x="435" y="190" fill="#0A0A0A" fillOpacity="0.82" fontSize="9.5" fontWeight="600" fontFamily="monospace">VIDEO LANE 2 · FILM PIECES</text>
          <text x="435" y="250" fill="#0A0A0A" fillOpacity="0.82" fontSize="9.5" fontWeight="600" fontFamily="monospace">VIDEO LANE 3 · FILM PIECES</text>

          {/* Col 4: Private Telegram Channel */}
          <rect x="742" y="54" width="194" height="106" fill="#FFFFFF" stroke={hoverCol === 'col4' ? '#C8102E' : '#0A0A0A'} strokeWidth="1.5" />
          <text x="756" y="80" fill="#C8102E" fontSize="10" fontWeight="700" fontFamily="monospace">YOUR TELEGRAM VAULT</text>
          <text x="756" y="100" fill="#0A0A0A" fontSize="9.5" fontFamily="monospace">Private · Free Unlimited Space</text>
          <text x="756" y="120" fill="#0A0A0A" fillOpacity="0.65" fontSize="9" fontFamily="monospace">Encrypted · Zero Middleman</text>
          <text x="756" y="142" fill="#C8102E" fontSize="9" fontWeight="700" fontFamily="monospace">100% EXACT COPY SAVED ✓</text>
        </svg>

        {/* Endpoint Crimson Arrival Pulse */}
        <div
          ref={pulseRef}
          aria-hidden="true"
          style={{
            left: '77.3%',
            top: '15%',
            width: '20.2%',
            height: '29.4%',
            opacity: 0,
          }}
          className="pointer-events-none absolute border-2 border-[#C8102E]"
        />

        {/* Layer 2: 60fps High-DPI Canvas */}
        <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 w-full h-full" />

        {/* Layer 3: Fixed-Dimension Saved History */}
        <div
          style={{ left: '77.3%', top: '50.5%', width: '20.2%' }}
          className="hidden sm:block absolute h-[130px] border-[1.5px] border-[#0A0A0A] bg-white p-2.5 overflow-hidden"
        >
          <div className="text-[9px] font-bold uppercase tracking-wider text-[#C8102E] border-b border-black/15 pb-1 mb-1.5">
            RECENTLY SAVED
          </div>
          <div className="space-y-1 text-[8.5px] font-mono text-black/80 tabular-nums">
            {INITIAL_WAL.map((line, i) => (
              <div
                key={i}
                ref={(el) => {
                  walRowsRef.current[i] = el;
                }}
                className="truncate h-[18px] leading-[18px]"
              >
                {line}
              </div>
            ))}
          </div>
        </div>

        {/* Hover Zones */}
        <div className="absolute inset-0 grid grid-cols-4">
          {['col1', 'col2', 'col3', 'col4'].map((col) => (
            <div
              key={col}
              onMouseEnter={() => setHoverCol(col)}
              onMouseLeave={() => setHoverCol('default')}
            />
          ))}
        </div>
        </div>
      </div>

      {/* Fixed-Height Single-Line Caption Strip */}
      <div className="min-h-[38px] py-1.5 border-t border-black/15 bg-white px-4 flex items-center justify-between gap-4 overflow-hidden">
        <p className="truncate font-serif text-xs sm:text-sm text-black/80">
          {STAGE_CAPTIONS[hoverCol]}
        </p>
        <span className="hidden sm:inline text-[10px] font-bold uppercase tracking-[0.12em] text-[#C8102E] shrink-0">
          {dualLane ? 'EXPRESS LANES ON' : 'TRAFFIC JAM MODE'}
        </span>
      </div>

      {/* Bottom Interactive Control Bar */}
      <div className="min-h-[56px] py-2.5 border-t border-[#0A0A0A] bg-white px-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={injectPhoto}
            className="h-[32px] px-3 bg-[#C8102E] text-white text-[11px] font-bold uppercase tracking-wider hover:bg-[#0A0A0A] transition-colors"
          >
            + Send a Photo Now
          </button>

          <button
            type="button"
            onClick={() => setDualLane((v) => !v)}
            className="h-[32px] w-full sm:w-[250px] border border-[#0A0A0A] bg-white px-3 text-[11px] font-bold uppercase tracking-wider text-[#0A0A0A] hover:bg-[#FAF8F5] transition-colors tabular-nums"
          >
            {dualLane ? 'Compare: Fast Split Lanes' : 'Compare: Slow Single Line'}
          </button>
        </div>

        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          className="h-[32px] px-3 border border-[#0A0A0A] bg-white text-[11px] font-bold uppercase tracking-wider text-[#0A0A0A] hover:border-[#C8102E] hover:text-[#C8102E] transition-colors"
        >
          {paused ? '▶ Resume Backup' : '❚❚ Pause Backup'}
        </button>
      </div>
    </div>
  );
}
