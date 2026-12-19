import React, { useEffect, useRef, useState } from 'react';
import { HIDDEN_GEMS, HIDDEN_GEM_TOTAL, readFoundGems, resetFoundGems, useFoundGems } from './HiddenGem';

const AI_TARGETS = [
  { id: 'gemini', alt: 'Gemini', src: 'game-logos/gemini.svg' },
  { id: 'claude', alt: 'Claude', src: 'game-logos/claude.svg' },
  { id: 'openai', alt: 'OpenAI Codex', src: 'game-logos/openai.svg' },
  { id: 'perplexity', alt: 'Perplexity', src: 'game-logos/perplexity.svg' },
  { id: 'manus', alt: 'Manus', src: 'game-logos/manus.svg' },
  { id: 'ollama', alt: 'Ollama', src: 'game-logos/ollama.svg' },
];

const BOMB_SRC = 'game-logos/bomb.svg';

const CONFIG = {
  maxActive: 3,
  spawnIntervalMs: 2200,
  minSpeed: 48,
  maxSpeed: 68,
  bombChance: 0.12,
  safeSpawnRadius: 120,
  hitRadius: 28,
};

export default function PortfolioGame({
  status,
  setStatus,
  paused = false,
}) {
  const { count: hiddenFound, toast } = useFoundGems();
  const [sniped, setSniped] = useState(0);
  const [streak, setStreak] = useState(0);
  const [items, setItems] = useState([]);
  const [shards, setShards] = useState([]);
  const [hintMsg, setHintMsg] = useState(null);
  const hintTimerRef = useRef(0);

  const handleHint = () => {
    const found = readFoundGems();
    const nextGem = HIDDEN_GEMS.find((g) => !found.includes(g.id));
    window.clearTimeout(hintTimerRef.current);
    if (!nextGem) {
      setHintMsg({ label: 'All Found', clue: 'You have already discovered every hidden open-source gem!' });
    } else {
      setHintMsg({ label: nextGem.label, clue: nextGem.clue });
      window.dispatchEvent(new CustomEvent('reddirector:hint-highlight', { detail: { gemId: nextGem.id } }));
      window.dispatchEvent(new CustomEvent('reddirector:hint-navigate', { detail: { gem: nextGem } }));
    }
    hintTimerRef.current = window.setTimeout(() => setHintMsg(null), 4500);
  };

  const pointerRef = useRef({ x: -999, y: -999 });
  const itemsRef = useRef([]);
  const shardsRef = useRef([]);
  const lastSpawnRef = useRef(0);
  const idSeqRef = useRef(1);
  const streakRef = useRef(0);

  const resetRun = () => {
    itemsRef.current = [];
    shardsRef.current = [];
    lastSpawnRef.current = 0;
    streakRef.current = 0;
    setItems([]);
    setShards([]);
    setSniped(0);
    setStreak(0);
  };

  const startGame = () => {
    resetRun();
    setStatus('active');
  };

  const stopGame = () => {
    resetRun();
    setStatus('idle');
  };

  // Broadcast active state so hidden gems only appear after clicking Play -> Start Game
  useEffect(() => {
    const isPlaying = status === 'active' || status === 'busted';
    window.__REDDIRECTOR_GAME_ACTIVE__ = isPlaying;
    window.dispatchEvent(new CustomEvent('reddirector:game-status', { detail: { active: isPlaying, status } }));
  }, [status]);

  // Close rules modal on Escape
  useEffect(() => {
    if (status !== 'rules') return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setStatus('idle');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [status, setStatus]);

  // Track pointer position & hit-test without blocking underlying UI clicks
  useEffect(() => {
    if (status !== 'active' || paused) return undefined;

    const checkHits = (px, py) => {
      const current = itemsRef.current;
      if (!current.length) return;

      let hitBomb = false;
      let brokenCount = 0;
      const newShards = [];
      const surviving = [];

      for (const item of current) {
        const dx = px - item.x;
        const dy = py - item.y;
        if (Math.hypot(dx, dy) <= CONFIG.hitRadius) {
          // Spawn 6 ink/crimson shatter particles
          for (let i = 0; i < 6; i += 1) {
            const angle = (Math.PI * 2 * i) / 6 + (Math.random() - 0.5) * 0.4;
            const speed = 70 + Math.random() * 90;
            newShards.push({
              id: idSeqRef.current++,
              x: item.x,
              y: item.y,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed,
              life: 1,
              crimson: item.isBomb || i % 2 === 0,
            });
          }
          if (item.isBomb) {
            hitBomb = true;
          } else {
            brokenCount += 1;
          }
        } else {
          surviving.push(item);
        }
      }

      if (newShards.length) {
        shardsRef.current = [...shardsRef.current, ...newShards];
      }

      if (hitBomb) {
        itemsRef.current = [];
        streakRef.current = 0;
        setItems([]);
        setStreak(0);
        setStatus('busted');
        return;
      }

      if (brokenCount > 0) {
        itemsRef.current = surviving;
        const nextStreak = streakRef.current + brokenCount;
        streakRef.current = nextStreak;
        const multiplier = nextStreak >= 5 ? 2 : 1;
        setStreak(nextStreak);
        setSniped((prev) => prev + brokenCount * multiplier);
      }
    };

    const onPointerMove = (e) => {
      pointerRef.current = { x: e.clientX, y: e.clientY };
    };

    const onPointerDown = (e) => {
      pointerRef.current = { x: e.clientX, y: e.clientY };
      checkHits(e.clientX, e.clientY);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [status, paused, setStatus]);

  // Main animation loop (spawning, falling, particle decay)
  useEffect(() => {
    if (status !== 'active' && shardsRef.current.length === 0) return undefined;

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (status === 'active' && !paused) {
        // Spawn new falling logo or bomb
        if (
          itemsRef.current.length < CONFIG.maxActive &&
          now - lastSpawnRef.current >= CONFIG.spawnIntervalMs
        ) {
          const vw = window.innerWidth;
          const pad = 44;
          let spawnX = pad + Math.random() * Math.max(100, vw - pad * 2);

          // Avoid spawning directly on top of the cursor
          const px = pointerRef.current.x;
          if (px > 0 && Math.abs(spawnX - px) < CONFIG.safeSpawnRadius) {
            spawnX = px > vw / 2 ? Math.max(pad, px - CONFIG.safeSpawnRadius - 20) : Math.min(vw - pad, px + CONFIG.safeSpawnRadius + 20);
          }

          const isBomb = Math.random() < CONFIG.bombChance;
          const target = AI_TARGETS[Math.floor(Math.random() * AI_TARGETS.length)];
          itemsRef.current = [
            ...itemsRef.current,
            {
              id: idSeqRef.current++,
              x: spawnX,
              y: -30,
              speed: CONFIG.minSpeed + Math.random() * (CONFIG.maxSpeed - CONFIG.minSpeed),
              drift: (Math.random() - 0.5) * 14,
              isBomb,
              alt: isBomb ? 'Bomb' : target.alt,
              src: isBomb ? BOMB_SRC : target.src,
            },
          ];
          lastSpawnRef.current = now;
        }

        // Advance falling items
        const vh = window.innerHeight;
        itemsRef.current = itemsRef.current
          .map((item) => ({
            ...item,
            x: item.x + item.drift * dt,
            y: item.y + item.speed * dt,
          }))
          .filter((item) => item.y < vh + 48);

        setItems(itemsRef.current);
      }

      // Advance shatter particles even after bomb hit
      if (shardsRef.current.length > 0) {
        shardsRef.current = shardsRef.current
          .map((s) => ({
            ...s,
            x: s.x + s.vx * dt,
            y: s.y + s.vy * dt + 90 * dt,
            life: s.life - dt * 2.4,
          }))
          .filter((s) => s.life > 0);
        setShards(shardsRef.current);
      }

      if (status === 'active' || shardsRef.current.length > 0) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [status, paused]);

  return (
    <>
      {/* Non-blocking Falling Targets & Shatter Particles Layer */}
      {(status === 'active' || shards.length > 0) && (
        <div
          className="pointer-events-none fixed inset-0 z-30 overflow-hidden select-none"
          aria-hidden="true"
        >
          {items.map((item) => (
            <div
              key={item.id}
              style={{ transform: `translate3d(${item.x}px, ${item.y}px, 0) translate(-50%, -50%)` }}
              className={`absolute left-0 top-0 flex h-10 w-10 items-center justify-center rounded-full border-[1.5px] bg-white/95 p-2 ${
                item.isBomb
                  ? 'border-[#C8102E] shadow-[2px_2px_0_#C8102E]'
                  : 'border-[#0A0A0A] shadow-[2px_2px_0_#0A0A0A]'
              }`}
            >
              <img
                src={`${import.meta.env.BASE_URL}${item.src}`}
                alt={item.alt}
                className="h-full w-full object-contain"
                draggable={false}
              />
            </div>
          ))}

          {shards.map((s) => (
            <span
              key={s.id}
              style={{
                transform: `translate3d(${s.x}px, ${s.y}px, 0)`,
                opacity: Math.max(0, s.life),
              }}
              className={`absolute left-0 top-0 h-1.5 w-1.5 ${
                s.crimson ? 'bg-[#C8102E]' : 'bg-[#0A0A0A]'
              }`}
            />
          ))}
        </div>
      )}

      {/* Rules Briefing Modal (Opened from Right-Side Play Button) */}
      {status === 'rules' && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="Portfolio Mini-Game Rules"
          onClick={() => setStatus('idle')}
        >
          <div
            className="w-full max-w-md border-[1.5px] border-black bg-white p-6 text-[#0A0A0A] shadow-[6px_6px_0_0_#C8102E]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-black/15 pb-3">
              <span className="bg-[#C8102E] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-white">
                Portfolio Mini-Game
              </span>
              <button
                type="button"
                onClick={() => setStatus('idle')}
                className="font-mono text-xs font-bold uppercase text-black/55 hover:text-[#C8102E]"
                aria-label="Close rules"
              >
                Esc ×
              </button>
            </div>

            <h3 className="font-display mt-4 text-2xl font-black tracking-[-0.02em] text-[#0A0A0A]">
              Snipe &amp; Explore.
            </h3>
            <p className="mt-1 font-serif text-sm text-black/75">
              A lightweight game layered over the portfolio—browse normally while you play.
            </p>

            <ul className="mt-4 space-y-2.5 border-l-2 border-[#C8102E] pl-4 font-sans text-xs sm:text-[13px] leading-relaxed text-black/85">
              <li>
                <strong className="font-mono text-[11px] uppercase text-[#0A0A0A]">Snipe AI Logos:</strong>{' '}
                Click falling AI logos (Gemini, Claude, Codex, Perplexity, Manus, Ollama) with your red crosshair to break them (<strong className="text-[#C8102E]">+1 pt</strong>; <strong className="text-[#C8102E]">2×</strong> at 5+ streak).
              </li>
              <li>
                <strong className="font-mono text-[11px] uppercase text-[#C8102E]">Avoid Crimson Bombs:</strong>{' '}
                Touching a red bomb ends your current run immediately.
              </li>
              <li>
                <strong className="font-mono text-[11px] uppercase text-[#0A0A0A]">Find Hidden Gems:</strong>{' '}
                Explore the portfolio to discover hidden open-source logos tucked into sections.
              </li>
              <li>
                <strong className="font-mono text-[11px] uppercase text-[#0A0A0A]">Two Counters:</strong>{' '}
                <strong>Sniped</strong> tracks broken falling logos; <strong>Hidden</strong> tracks discovered open-source gems.
              </li>
            </ul>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-2.5 border-t border-black/15 pt-4">
              {hiddenFound > 0 ? (
                <button
                  type="button"
                  onClick={() => resetFoundGems()}
                  className="border border-black/25 bg-[#FAF8F5] px-3 py-2 font-mono text-[10.5px] font-bold uppercase tracking-wider text-black/70 hover:border-[#C8102E] hover:text-[#C8102E] transition-colors"
                >
                  Reset Gems ({hiddenFound}/{HIDDEN_GEM_TOTAL})
                </button>
              ) : (
                <span />
              )}
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setStatus('idle')}
                  className="border border-black/25 bg-white px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-black/75 hover:border-black hover:text-black transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={startGame}
                  className="border-[1.5px] border-black bg-[#C8102E] px-5 py-2 font-mono text-xs font-bold uppercase tracking-[0.12em] text-white hover:bg-[#0A0A0A] transition-colors"
                >
                  Start Game ▶
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Compact Floating Score HUD (Only visible while game is active or run ended) */}
      {(status === 'active' || status === 'busted') && (
        <aside
          className="fixed bottom-6 left-6 z-[55] flex flex-wrap items-center gap-3 border-[1.5px] border-black bg-white/95 px-3.5 py-2 font-mono text-[11px] text-[#0A0A0A] shadow-[4px_4px_0_0_#0A0A0A] backdrop-blur-sm"
          aria-label="Portfolio game scoreboard"
        >
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-black/55">Sniped</span>
            <strong className="text-sm font-black tabular-nums text-[#C8102E]">
              {String(sniped).padStart(2, '0')}
            </strong>
            {streak >= 5 && status === 'active' && (
              <span className="bg-[#C8102E] px-1 py-0.5 text-[9px] font-bold text-white">2×</span>
            )}
          </div>

          <span className="h-4 w-[1px] bg-black/20" aria-hidden="true" />

          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-black/55">Hidden</span>
            <strong className="text-sm font-black tabular-nums text-[#0A0A0A]">
              {hiddenFound}/{HIDDEN_GEM_TOTAL}
            </strong>
          </div>

          <span className="h-4 w-[1px] bg-black/20" aria-hidden="true" />

          {status === 'busted' ? (
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase text-[#C8102E]">Bomb Hit</span>
              <button
                type="button"
                onClick={startGame}
                className="border border-black bg-[#C8102E] px-2 py-0.5 text-[10px] font-bold uppercase text-white hover:bg-[#0A0A0A] transition-colors"
              >
                Retry
              </button>
              <button
                type="button"
                onClick={stopGame}
                className="border border-black/25 bg-white px-2 py-0.5 text-[10px] font-bold uppercase text-black/75 hover:border-black"
              >
                Exit
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setStatus('rules')}
                className="border border-black/25 bg-[#FAF8F5] px-2 py-0.5 text-[10px] font-bold uppercase text-black/75 hover:border-[#C8102E] hover:text-[#C8102E]"
                aria-label="Show game rules"
              >
                ?
              </button>
              <button
                type="button"
                onClick={handleHint}
                className="border border-[#C8102E] bg-[#C8102E] px-2 py-0.5 text-[10px] font-bold uppercase text-white hover:bg-[#0A0A0A] hover:border-[#0A0A0A] transition-colors"
                aria-label="Hint for next hidden gem"
              >
                Hint
              </button>
              <button
                type="button"
                onClick={stopGame}
                className="border border-black/25 bg-white px-2 py-0.5 text-[10px] font-bold uppercase text-black/75 hover:border-[#C8102E] hover:text-[#C8102E]"
              >
                Stop
              </button>
            </div>
          )}
        </aside>
      )}
      {/* 2–3 Line Hidden Gem Discovery Pop-up (or Active Hint Clue) */}
      {(toast || hintMsg) && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-6 z-[55] w-[calc(100vw-3rem)] max-w-sm border-[1.5px] border-black bg-white p-3.5 font-mono text-[11px] text-[#0A0A0A] shadow-[4px_4px_0_0_#C8102E]"
        >
          {toast ? (
            <>
              <div className="flex items-center justify-between gap-2 border-b border-black/10 pb-1.5">
                <span className="font-bold uppercase tracking-wider text-[#C8102E]">
                  {toast.count === HIDDEN_GEM_TOTAL
                    ? `All Gems Found · ${toast.label} (${toast.count}/${HIDDEN_GEM_TOTAL})`
                    : `Gem Found · ${toast.label} (${toast.count}/${HIDDEN_GEM_TOTAL})`}
                </span>
              </div>
              <p className="mt-1.5 font-sans text-xs leading-relaxed text-black/80">{toast.note}</p>
            </>
          ) : (
            <>
              <div className="flex items-center justify-between gap-2 border-b border-black/10 pb-1.5">
                <span className="font-bold uppercase tracking-wider text-[#C8102E]">
                  Hint · Find {hintMsg.label}
                </span>
              </div>
              <p className="mt-1.5 font-sans text-xs leading-relaxed text-black/80">{hintMsg.clue}</p>
            </>
          )}
        </div>
      )}
    </>
  );
}
