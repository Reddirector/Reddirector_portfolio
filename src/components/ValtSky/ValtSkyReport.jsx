import React from 'react';
import ValtSkyTelemetryLoom from './ValtSkyTelemetryLoom';
import { HiddenGemButton } from '../Game/HiddenGem';

const VALTSKY_REPO = 'https://github.com/Reddirector/ValtSky';
const VALTSKY_RELEASE = 'https://github.com/Reddirector/ValtSky/releases/tag/v2.2';

const PIPELINE_STEPS = [
  {
    step: '01',
    title: 'Discovery & Magic-Byte Guard',
    detail:
      'FileSecurityGuard inspects the first 512 header bytes before any socket opens—rejecting disguised executables, EICAR test signatures, and ../ path traversal while hashing content (idx_fileHash) to prevent duplicate uploads.',
  },
  {
    step: '02',
    title: 'SQLite WAL Queueing',
    detail:
      'Assets enter the local media_items table (PRAGMA journal_mode = WAL; synchronous = NORMAL) ordered chronologically by dateTaken ASC, transitioning deterministically across PENDING → UPLOADING → DONE / FAILED / STASHED.',
  },
  {
    step: '03',
    title: 'Dual-Lane Split Dispatch',
    detail:
      'To eliminate head-of-line blocking, Worker 0 (Photo Lane) claims 16 lightweight photos while Worker 1 (Video Lane) streams heavy 4K videos concurrently—both synchronized under a shared FLOOD_WAIT rate-limit cooldown.',
  },
  {
    step: '04',
    title: '4x Socket MTProto 2.0 & sendDocument',
    detail:
      'Files stream in 64 KB POSIX file-descriptor slices through a 4-socket MTProto 2.0 worker pool and sliding-window ring buffers strictly via sendDocument—keeping RAM under 32 MB at 2.2 GB and preserving 100% raw Bayer/ICC and EXIF metadata.',
  },
];

const ARCH_ROWS = [
  ['4x Socket MTProto Pool', 'Multi-socket worker pool with sliding-window pipeline and ring buffers for high-throughput transfers.'],
  ['< 32 MB at 2.2 GB Stream', '64 KB POSIX file descriptor piping keeps resident memory flat even on 2.2 GB continuous video streams.'],
  ['100% Bit-for-Bit Lossless', 'Uploads strictly via sendDocument—preserving raw sensor Bayer/ICC data and complete EXIF metadata.'],
  ['Zero-Knowledge & Audited', '122 / 122 automated tests, 0 analyzer errors/warnings, and 100 / 100 hostile red-team security score.'],
];

export default function ValtSkyReport({ onBackToHome, onNavigateProject }) {
  return (
    <div className="mx-auto max-w-5xl px-6 py-12 sm:px-10 sm:py-16 space-y-14 text-[#0A0A0A]">
      {/* Hero */}
      <header className="border-b-2 border-black pb-10">
        <div className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.16em] text-[#C8102E] font-bold">
          <span className="sumie-hanko h-7 w-7 text-[0.65rem]">03</span>
          <span>Case Study · Flutter &amp; Dart · MTProto 2.0 · v2.2.0-production</span>
        </div>
        <h1 className="mt-4 font-display text-[clamp(2.4rem,5.5vw,4.6rem)] font-black uppercase leading-[0.88] tracking-[-0.04em] text-[#0A0A0A]">
          ValtSky
        </h1>
        <p className="mt-5 max-w-3xl font-serif text-lg leading-[1.7] text-black/75">
          An unmetered, 100% bit-for-bit lossless personal cloud vault that turns private Telegram channels into encrypted backups across Android, iOS, Windows, macOS, Linux &amp; Web—streaming 2.2 GB payloads under 32 MB RAM via a 4-socket MTProto 2.0 worker pool.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href={VALTSKY_REPO}
            target="_blank"
            rel="noreferrer"
            className="border-[1.5px] border-black bg-black px-4 py-2 font-mono text-xs font-bold uppercase text-white hover:bg-[#C8102E] hover:border-[#C8102E] transition-colors"
          >
            GitHub ↗
          </a>
          <a
            href={VALTSKY_RELEASE}
            target="_blank"
            rel="noreferrer"
            className="border border-black/25 bg-white px-4 py-2 font-mono text-xs font-semibold uppercase text-black/80 hover:border-black transition-colors"
          >
            v2.2 Release ↗
          </a>
        </div>
      </header>

      {/* Metrics */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-px border-[1.5px] border-black bg-black">
        {[
          ['v2.2', '6-Platform Native + Web'],
          ['< 32 MB', 'RAM on 2.2 GB stream'],
          ['122 / 122', 'Automated test suites'],
          ['100 / 100', 'Hostile security score'],
        ].map(([val, lbl]) => (
          <div key={lbl} className="bg-white p-4 sm:p-5">
            <strong className="font-display block text-2xl sm:text-3xl font-black text-[#C8102E] tabular-nums">{val}</strong>
            <span className="mt-1 block font-mono text-[0.62rem] uppercase tracking-wider text-black/60">{lbl}</span>
          </div>
        ))}
      </section>

      {/* 01 // Architectural Telemetry Loom */}
      <section className="space-y-4">
        <div className="border-b border-black/15 pb-3">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#C8102E]">
            01 // Living Architecture · Zero-HoL Dual-Lane Loom
          </p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-black text-[#0A0A0A]">
            Dual-Lane 64 KB Streaming &amp; 4-Socket MTProto 2.0
          </h2>
        </div>

        <ValtSkyTelemetryLoom />
      </section>

      {/* 02 // Detailed Technical Breakdown: How Images & Videos Actually Move Through ValtSky */}
      <section className="space-y-8">
        <div className="border-b border-black/15 pb-3">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#C8102E]">
            02 // Deep Dive · End-to-End Media Pipeline
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <h2 className="font-display text-2xl sm:text-3xl font-black text-[#0A0A0A]">
              How Images &amp; Videos Actually Move Through ValtSky
            </h2>
            <HiddenGemButton gemId="scihub" imgClassName="h-8 w-8" className="shrink-0" />
          </div>
        </div>

        {/* 4-Stage Pipeline Cards */}
        <div className="grid gap-4 sm:grid-cols-2">
          {PIPELINE_STEPS.map((item) => (
            <div key={item.step} className="border border-black/20 bg-white p-5 space-y-2">
              <div className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#C8102E]">
                STAGE {item.step}
              </div>
              <h3 className="font-serif text-xl font-bold leading-snug text-[#0A0A0A]">{item.title}</h3>
              <p className="font-sans text-sm leading-relaxed text-black/75">{item.detail}</p>
            </div>
          ))}
        </div>

        {/* Dual-Lane Segregation Comparison: Photo Lane vs Video Lane */}
        <div className="grid gap-6 md:grid-cols-2">
          <div className="border-[1.5px] border-black bg-[#FAF8F5] p-6 space-y-3">
            <div className="flex items-center justify-between border-b border-black/15 pb-2.5 font-mono text-xs">
              <span className="font-bold text-[#C8102E]">PHOTO LANE (WORKER 0)</span>
              <span className="text-black/55">claimPendingPhotoBatch(limit: 16)</span>
            </div>
            <ul className="space-y-2 font-serif text-sm text-black/80 leading-relaxed list-disc pl-5">
              <li>
                Atomically claims rows where <code className="font-mono text-xs">status = 'PENDING'</code> and{' '}
                <code className="font-mono text-xs">mimeType NOT LIKE '%video%'</code>.
              </li>
              <li>
                Transmits 2–15 MB photos via <code className="font-mono text-xs">sendDocument</code> so raw Bayer
                sensor patterns, ICC color profiles, and GPS/ISO EXIF tags remain 100% untouched.
              </li>
              <li>
                Yields cooperatively every 2 seconds when idle—never starving behind multi-gigabyte video streams.
              </li>
            </ul>
          </div>

          <div className="border-[1.5px] border-black bg-[#FAF8F5] p-6 space-y-3">
            <div className="flex items-center justify-between border-b border-black/15 pb-2.5 font-mono text-xs">
              <span className="font-bold text-[#C8102E]">VIDEO LANE (WORKER 1)</span>
              <span className="text-black/55">claimPendingVideoBatch(limit: 8)</span>
            </div>
            <ul className="space-y-2 font-serif text-sm text-black/80 leading-relaxed list-disc pl-5">
              <li>
                Atomically claims rows where <code className="font-mono text-xs">mimeType LIKE '%video%'</code> (50 MB – 2.2 GB payloads).
              </li>
              <li>
                Streams chunks via bounded 64 KB POSIX file-descriptor pipes and ring buffers—holding resident heap
                below <strong>32 MB</strong> with zero whole-file RAM buffering.
              </li>
              <li>
                Coordinates with <code className="font-mono text-xs">flutter_foreground_task</code> on Android and shares{' '}
                <code className="font-mono text-xs">_rateLimitUntil</code> backoff on Telegram <code className="font-mono text-xs">FLOOD_WAIT</code>.
              </li>
            </ul>
          </div>
        </div>

        {/* Cryptography, SQLite WAL & Self-Healing */}
        <div className="border border-black/20 bg-white p-6 space-y-4">
          <div className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#C8102E]">
            03 // Storage Engine, Cryptography &amp; Diagnostics
          </div>
          <div className="grid gap-6 md:grid-cols-3 font-sans text-sm text-black/80 leading-relaxed">
            <div>
              <h4 className="font-serif text-lg font-bold text-[#0A0A0A]">Salted SHA-256 Vault PIN</h4>
              <p className="mt-1.5">
                Optional 4-digit privacy lock hashes via <code className="font-mono text-xs">SHA-256(32B Salt || PIN)</code>.
                Plaintext PINs never touch disk, and cold boot or OS resume immediately engage a full-screen lock barrier.
              </p>
            </div>
            <div>
              <h4 className="font-serif text-lg font-bold text-[#0A0A0A]">Zero-Intermediary MTProto 2.0</h4>
              <p className="mt-1.5">
                Direct phone OTP login with 2048-bit Diffie-Hellman key exchange—no <code className="font-mono text-xs">@BotFather</code>,
                no developer proxy server, and archival immutability (deleting local copies never deletes Telegram backups).
              </p>
            </div>
            <div>
              <h4 className="font-serif text-lg font-bold text-[#0A0A0A]">0ms Snapshot &amp; Self-Healing</h4>
              <p className="mt-1.5">
                Snapshot fast-cache delivers instant cold starts, built-in latency ping measures edge RTT to{' '}
                <code className="font-mono text-xs">api.telegram.org</code>, and 1-click self-healing resets sockets and
                recovers stuck <code className="font-mono text-xs">UPLOADING</code> rows.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Architecture Highlights */}
      <section className="grid gap-4 sm:grid-cols-2">
        {ARCH_ROWS.map(([title, desc]) => (
          <div key={title} className="border border-black/20 bg-white p-5">
            <h3 className="font-serif text-lg font-bold text-[#0A0A0A]">{title}</h3>
            <p className="mt-1.5 font-sans text-sm leading-relaxed text-black/75">{desc}</p>
          </div>
        ))}
      </section>

      {/* Footer Nav */}
      <footer className="flex flex-wrap items-center justify-between gap-4 border-t-2 border-black pt-8">
        {onBackToHome && (
          <button
            type="button"
            onClick={onBackToHome}
            className="border-[1.5px] border-black bg-white px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-black hover:bg-black hover:text-white transition-colors"
          >
            ← Back to Archive
          </button>
        )}
        {onNavigateProject && (
          <button
            type="button"
            onClick={() => onNavigateProject('orchestration-engine')}
            className="border-[1.5px] border-[#C8102E] bg-[#C8102E] px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-white hover:bg-black hover:border-black transition-colors"
          >
            Next: 01 Orchestration Engine →
          </button>
        )}
      </footer>
    </div>
  );
}
