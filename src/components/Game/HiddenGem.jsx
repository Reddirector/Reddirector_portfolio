import React, { useEffect, useRef, useState } from 'react';

export const HIDDEN_GEMS = [
  {
    id: 'linux',
    label: 'Linux',
    src: 'hidden-logos/linux.svg',
    selector: '#top',
    clue: 'Look perched on the top edge of the "Unroll the Archive" button in the Hero.',
    note: 'Created by Linus Torvalds and maintained globally as free, open-source software. It powers servers, phones, supercomputers, and developer desktops without licensing fees.',
  },
  {
    id: 'freebuf',
    label: 'FreeBuf',
    src: 'hidden-logos/freebuf.png',
    selector: '#system-01',
    clue: 'Check inside the Orchestration Engine box (or Validated Features in the SAE case study).',
    note: 'Free, open-source AI coding agent infrastructure built for developers who want transparent, inspectable tooling without vendor lock-in.',
  },
  {
    id: 'winrar',
    label: 'WinRAR',
    src: 'hidden-logos/winrar.svg',
    selector: '#system-02',
    clue: 'Sitting right beside the "SAE Reproduction" project heading.',
    note: 'The iconic file compression utility famous for never locking out everyday users—letting generations archive and extract files freely.',
  },
  {
    id: 'telegram',
    label: 'Telegram',
    src: 'hidden-logos/telegram.svg',
    selector: '#system-03',
    clue: 'Hanging from a thread at the end of the "ValtSky" heading line.',
    note: 'Fast, cross-platform cloud messaging with generous open APIs and zero subscription paywalls—used as ValtSky’s encrypted transport layer.',
  },
  {
    id: 'github',
    label: 'GitHub',
    src: 'hidden-logos/github.svg',
    selector: '#ai-work',
    clue: 'Printed on the left chest of the AI binoculars robot in Verified Product Finder.',
    note: 'Home to millions of free, open-source repositories where engineers learn, publish code, and collaborate across borders.',
  },
  {
    id: 'vlc',
    label: 'VLC Media Player',
    src: 'hidden-logos/vlc.svg',
    route: 'orchestration-engine',
    clue: 'Open the Orchestration Engine case study and look under the "pip install" line.',
    note: 'Built by VideoLAN volunteers with zero ads, zero telemetry, and free universal playback for nearly every video and audio format.',
  },
  {
    id: 'core',
    label: 'CORE',
    src: 'hidden-logos/core.svg',
    route: 'sae-reproduction',
    clue: 'Open the SAE Reproduction case study and look next to the main heading.',
    note: 'An open-access research aggregator where scholars and students can freely upload, discover, and search millions of academic papers worldwide.',
  },
  {
    id: 'scihub',
    label: 'Sci-Hub',
    src: 'hidden-logos/scihub.svg',
    route: 'valtsky-lossless-cloud-vault',
    clue: 'Open the ValtSky case study and look next to "How Images & Videos Actually Move Through ValtSky".',
    note: 'Symbolized by the raven carrying a key—championing free, barrier-free access to scientific research papers across the world.',
  },
];

export function isGameActive() {
  return typeof window !== 'undefined' && Boolean(window.__REDDIRECTOR_GAME_ACTIVE__);
}

export function useGameActive() {
  const [active, setActive] = useState(() => isGameActive());
  useEffect(() => {
    const sync = () => setActive(isGameActive());
    window.addEventListener('reddirector:game-status', sync);
    return () => window.removeEventListener('reddirector:game-status', sync);
  }, []);
  return active;
}

export const HIDDEN_GEM_TOTAL = HIDDEN_GEMS.length;
const STORAGE_KEY = 'reddirector_hidden_gems_v1';

export function readFoundGems() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function markGemFound(gemId) {
  if (typeof window === 'undefined') return [];
  const current = readFoundGems();
  const next = current.includes(gemId) ? current : [...current, gemId];
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  window.dispatchEvent(new CustomEvent('reddirector:gem-found', { detail: { gemId, found: next } }));
  return next;
}

export function resetFoundGems() {
  if (typeof window === 'undefined') return [];
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
  window.dispatchEvent(new CustomEvent('reddirector:gem-found', { detail: { gemId: null, found: [] } }));
  return [];
}

export function useFoundGems() {
  const [found, setFound] = useState(() => readFoundGems());
  const [toast, setToast] = useState(null);

  useEffect(() => {
    let timer = 0;
    const onGem = (e) => {
      const next = e.detail?.found || readFoundGems();
      const gemId = e.detail?.gemId;
      setFound(next);
      const gem = HIDDEN_GEMS.find((g) => g.id === gemId);
      if (gem) {
        setToast({ label: gem.label, note: gem.note, count: next.length });
        window.clearTimeout(timer);
        timer = window.setTimeout(() => setToast(null), 4500);
      }
    };
    window.addEventListener('reddirector:gem-found', onGem);
    return () => {
      window.removeEventListener('reddirector:gem-found', onGem);
      window.clearTimeout(timer);
    };
  }, []);

  return { found, count: found.length, toast };
}

export function HiddenGemButton({ gemId, className = '', imgClassName = 'h-6 w-6', titlePrefix = '' }) {
  const gameActive = useGameActive();
  const gem = HIDDEN_GEMS.find((g) => g.id === gemId);
  const [discovered, setDiscovered] = useState(() => readFoundGems().includes(gemId));
  const [hinted, setHinted] = useState(false);

  useEffect(() => {
    const sync = (e) => {
      const next = e.detail?.found || readFoundGems();
      setDiscovered(next.includes(gemId));
    };
    let timer = 0;
    const onHint = (e) => {
      if (e.detail?.gemId === gemId) {
        setHinted(true);
        window.clearTimeout(timer);
        timer = window.setTimeout(() => setHinted(false), 3500);
      } else {
        setHinted(false);
      }
    };
    window.addEventListener('reddirector:gem-found', sync);
    window.addEventListener('reddirector:hint-highlight', onHint);
    return () => {
      window.removeEventListener('reddirector:gem-found', sync);
      window.removeEventListener('reddirector:hint-highlight', onHint);
      window.clearTimeout(timer);
    };
  }, [gemId]);

  if (!gameActive || !gem || discovered) return null;

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        markGemFound(gemId);
      }}
      title={`${titlePrefix}${gem.label} — Hidden Open-Source Gem`}
      aria-label={`Discover hidden ${gem.label} logo`}
      className={`group ${className.includes('absolute') ? '' : 'relative'} inline-flex items-center justify-center transition-transform duration-200 hover:scale-110 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8102E] ${
        hinted ? 'ring-2 ring-[#C8102E] ring-offset-2 animate-pulse' : ''
      } ${className}`}
    >
      <img
        src={`${import.meta.env.BASE_URL}${gem.src}`}
        alt={gem.label}
        className={`${imgClassName} object-contain select-none`}
        draggable={false}
      />
      {discovered ? null : null}
    </button>
  );
}

/**
 * Hanging Telegram Gem for ValtSky heading line: hides both the thread and the icon
 * once discovered (or when game is inactive) so no empty thread remains.
 */
export function HangingTelegramGem() {
  const gameActive = useGameActive();
  const [discovered, setDiscovered] = useState(() => readFoundGems().includes('telegram'));

  useEffect(() => {
    const sync = (e) => {
      const next = e.detail?.found || readFoundGems();
      setDiscovered(next.includes('telegram'));
    };
    window.addEventListener('reddirector:gem-found', sync);
    return () => window.removeEventListener('reddirector:gem-found', sync);
  }, []);

  if (!gameActive || discovered) return null;

  return (
    <div className="relative flex items-center gap-2 flex-1 min-w-[60px]">
      <span className="h-[1px] flex-1 bg-black/20" aria-hidden="true" />
      <div className="relative flex flex-col items-center self-start mt-3 animate-[swing_3.4s_ease-in-out_infinite] origin-top">
        <span className="h-4 w-[1px] bg-black/45" aria-hidden="true" />
        <HiddenGemButton
          gemId="telegram"
          imgClassName="h-5 w-5"
          className="rounded-full border border-black/20 bg-white p-1 shadow-[1px_1px_0_#0A0A0A]"
        />
      </div>
    </div>
  );
}

/**
 * FreeBuf Gravity Gem: reacts with downward gravity, scroll-velocity bounce,
 * and subtle screen/pointer movement inertia inside its host box.
 */
export function FreeBufGravityGem({ className = '' }) {
  const gameActive = useGameActive();
  const [discovered, setDiscovered] = useState(() => readFoundGems().includes('freebuf'));
  const [pos, setPos] = useState({ x: 0, y: 0, rot: 0 });

  useEffect(() => {
    const sync = (e) => {
      const next = e.detail?.found || readFoundGems();
      setDiscovered(next.includes('freebuf'));
    };
    window.addEventListener('reddirector:gem-found', sync);
    return () => window.removeEventListener('reddirector:gem-found', sync);
  }, []);
  const stateRef = useRef({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    rot: 0,
    vrot: 0,
    lastScrollY: typeof window !== 'undefined' ? window.scrollY : 0,
    lastPointerX: 0,
  });

  useEffect(() => {
    const onScroll = () => {
      const sy = window.scrollY;
      const dy = sy - stateRef.current.lastScrollY;
      stateRef.current.lastScrollY = sy;
      // Inject upward/downward bounce + rotational sway from scroll velocity
      const clampedDy = Math.max(-45, Math.min(45, dy));
      stateRef.current.vy -= clampedDy * 4.2;
      stateRef.current.vx += clampedDy * 0.65;
      stateRef.current.vrot += clampedDy * 0.45;
    };

    const onPointerMove = (e) => {
      const dx = e.clientX - (stateRef.current.lastPointerX || e.clientX);
      stateRef.current.lastPointerX = e.clientX;
      stateRef.current.vx += Math.max(-18, Math.min(18, dx)) * 0.12;
      stateRef.current.vrot += Math.max(-12, Math.min(12, dx)) * 0.08;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let rafId = 0;
    let lastTime = performance.now();

    const step = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const s = stateRef.current;

      // Gravity pulls down toward resting floor (y = 0) and gentle centering spring on x
      const gravity = 460;
      s.vy += gravity * dt;
      s.vx += -s.x * 18 * dt;
      s.vrot += -s.rot * 22 * dt;

      // Damping
      s.vx *= Math.pow(0.18, dt);
      s.vrot *= Math.pow(0.12, dt);

      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.rot += s.vrot * dt;

      // Floor collision (y = 0) with gentle bounce
      if (s.y > 0) {
        s.y = 0;
        if (Math.abs(s.vy) > 18) {
          s.vy = -s.vy * 0.42;
        } else {
          s.vy = 0;
        }
      }
      // Ceiling clamp inside box
      if (s.y < -95) {
        s.y = -95;
        s.vy = Math.abs(s.vy) * 0.4;
      }
      // Horizontal bounds inside box
      if (s.x < -36) {
        s.x = -36;
        s.vx = Math.abs(s.vx) * 0.5;
      } else if (s.x > 16) {
        s.x = 16;
        s.vx = -Math.abs(s.vx) * 0.5;
      }

      setPos({
        x: Math.round(s.x * 10) / 10,
        y: Math.round(s.y * 10) / 10,
        rot: Math.round(s.rot * 10) / 10,
      });

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  if (!gameActive || discovered) return null;

  return (
    <div
      style={{
        transform: `translate3d(${pos.x}px, ${pos.y}px, 0) rotate(${pos.rot}deg)`,
      }}
      className={`z-20 will-change-transform ${className}`}
    >
      <HiddenGemButton
        gemId="freebuf"
        imgClassName="h-7 w-7"
        className="rounded-full border border-black/20 bg-white/95 p-1 shadow-[2px_2px_0_#0A0A0A]"
      />
    </div>
  );
}
