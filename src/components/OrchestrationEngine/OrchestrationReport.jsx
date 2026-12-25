import { useState } from 'react'
import { HiddenGemButton } from '../Game/HiddenGem'

const OE_REPO = 'https://github.com/Reddirector/Orchestration_Engine'
const OE_PYPI = 'https://pypi.org/project/orchestration-engine/'
const OE_DOCS = 'https://reddirector.github.io/Orchestration_Engine/'

const INSTALL_TABS = [
  { id: 'pip', label: 'pip', cmd: 'pip install orchestration-engine' },
  { id: 'uv', label: 'uv', cmd: 'uv add orchestration-engine' },
]

const UPGRADES = [
  {
    code: 'UPGRADE 01',
    title: 'Durable task.inputs Persistence',
    summary:
      '_serialize_workflow() validates and persists task.inputs into SQLite runs.definition_json, and load_workflow_from_json() restores them on resume_run().',
    proof: 'Fixed 20/20 KeyError crash-before-commit failures → 20/20 clean single-effect recoveries.',
  },
  {
    code: 'UPGRADE 02',
    title: 'Deterministic Idempotency & Subworkflow Keys',
    summary:
      'Length-prefixed sha256(f"{len(run_id)}:{run_id}:{task_id}") stays identical across retries, worker kills, and resume_run(), with collision-free child subworkflow run IDs.',
    proof: '20/20 single-effect in retry-duplicate trials; 0/30 duplicates across all 6 G8 D0 crash points.',
  },
  {
    code: 'UPGRADE 03',
    title: 'TaskState.IN_DOUBT & Saga Deferral',
    summary:
      'Setting on_uncertain="halt" moves timeouts, worker deaths, and unhandled exceptions to IN_DOUBT instead of blind auto-retry. Sagas defer rollback until resolve_in_doubt().',
    proof: 'Prevents premature compensation of committed steps and blocks blind DLQ replays.',
  },
]

const SCENARIOS = {
  timeout: {
    label: 'Timeout After Commit (CP-B1)',
    fault: 'Gateway commits charge, then 504s at 0.5s timeout.',
  },
  crash: {
    label: 'Worker Kill + resume_run (CP-C)',
    fault: 'Worker commits effect, then process is killed (SIGKILL / taskkill) before ACK.',
  },
  drift: {
    label: 'Agent Action Drift (N1)',
    fault: 'After crash, retried LLM step attempts a different action payload.',
  },
}

const LAB_MODES = {
  before: {
    label: 'Before (Naive Retry)',
    badgeClass: 'border-[#C8102E] bg-[#C8102E] text-white',
  },
  key: {
    label: 'Task.idempotency_key',
    badgeClass: 'border-black bg-black text-white',
  },
  halt: {
    label: 'on_uncertain="halt"',
    badgeClass: 'border-[#C8102E] bg-white text-[#C8102E]',
  },
}

const ARCH_STAGES = [
  {
    id: 'spec',
    step: '01',
    title: 'Workflow & Inputs Spec',
    subtitle: 'JSON / Python · Task.on_uncertain',
    detail:
      'Tasks declare dependencies, retry_policy, timeout_seconds, on_uncertain ("retry" | "halt"), and JSON-serializable inputs. Validated upfront before any worker spawns.',
  },
  {
    id: 'coord',
    step: '02',
    title: 'Single-Writer Coordinator',
    subtitle: '322.55 µs/task (Win 11, 24 cores) · Zero-lock event loop',
    detail:
      'A single coordinator loop dispatches ready tasks to ThreadPoolExecutor, ProcessPoolExecutor, or asyncio runners, eliminating race conditions on state transitions.',
  },
  {
    id: 'wal',
    step: '03',
    title: 'SQLite WAL + Idempotency Key',
    subtitle: '23,367 writes/s (Win 11, 24 cores) · Append-only task_events',
    detail:
      'Every transition, serialized input, and output commits to SQLite WAL before in-memory state advances. Each task carries a deterministic length-prefixed sha256 idempotency_key.',
  },
  {
    id: 'workers',
    step: '04',
    title: 'Workers, Subworkflows & Sagas',
    subtitle: 'SIGKILL isolation · Deferred rollback',
    detail:
      'Timed-out subprocesses are terminated cleanly. Subworkflows derive deterministic child run IDs. Sagas hold off compensating step A while step B is IN_DOUBT.',
  },
]

const BENCHMARK_ROWS = [
  { suite: 'Retry-Dup: Timeout (B)', before: '20/20 duplicated (3 rows/trial)', upgraded: '20/20 deduplicated (1 row, 2 rejected)' },
  { suite: 'Retry-Dup: Crash Before Commit (D)', before: '20/20 failed (KeyError: inputs)', upgraded: '20/20 recovered (1 row, attempts=2)' },
  { suite: 'Retry-Dup: Crash After Commit (C)', before: '20/20 duplicated (2 rows/trial)', upgraded: '20/20 deduplicated (1 row, 1 rejected)' },
  { suite: 'RegenBench G8: Exact Replay (D0)', before: '30/30 dup at CP-B1, B2, C, E', upgraded: '0/30 dup across all 6 crash points' },
  { suite: 'RegenBench G8: Synthetic Drift (D1, D2a, D2b, D3–D5)', before: '30/30 dup at CP-B2 & CP-C', upgraded: '0/30 dup with key; 30/30 safe halt' },
  { suite: 'RegenBench G8: Changed Payload (N1–N2) & Repeat (N3)', before: '0 blocks (naive execution)', upgraded: 'key: 30/30 blocked/variant · halt: 30/30 safe halt' },
]

const REAL_WORLD_SNIPPET = `from orchestration_engine import WorkflowBuilder, RetryPolicy, resolve_in_doubt, run_workflow

def charge_vendor(task):
    res = payment_gateway.charge(
        invoice_id=task.inputs["invoice_id"],
        amount_cents=task.inputs["amount_cents"],
        headers={"Idempotency-Key": task.idempotency_key},
    )
    return res.ok

wf = (
    WorkflowBuilder("settlement-v2", "Vendor Settlement")
    .add_task("extract", dependencies=[], inputs={"doc": "inv_8841.pdf"})
    .add_task(
        "charge",
        dependencies=["extract"],
        inputs={"invoice_id": "INV-8841", "amount_cents": 145000},
        retry_policy=RetryPolicy(max_attempts=3, delay_seconds=1.0),
        timeout_seconds=5.0,
        on_uncertain="halt",
    )
    .build()
)`

const CLI_CMDS = [
  ['plan', 'orchestration-engine plan workflow.json'],
  ['run', 'orchestration-engine run workflow.json --db prod.db'],
  ['status', 'orchestration-engine status <run_id> --db prod.db'],
  ['dlq', 'orchestration-engine dlq list --db prod.db'],
  ['trace', 'orchestration-engine trace <run_id> -o trace.json'],
  ['supervisor', 'orchestration-engine supervisor --db prod.db'],
]

export default function OrchestrationEngineReport({ onBackToHome, onNavigateProject }) {
  const [installTab, setInstallTab] = useState(0)
  const [copied, setCopied] = useState(false)
  const [scenario, setScenario] = useState('timeout')
  const [labMode, setLabMode] = useState('key')
  const [resolution, setResolution] = useState(null)
  const [archIdx, setArchIdx] = useState(2)

  const copyInstall = () => {
    navigator.clipboard?.writeText(INSTALL_TABS[installTab].cmd)
    setCopied(true)
    setTimeout(() => setCopied(false), 1600)
  }

  const getLabOutcome = () => {
    if (labMode === 'before') {
      if (scenario === 'drift') {
        return {
          status: 'DRIFTED ACTION EXECUTED',
          rows: '1 original + 1 drifted',
          saga: 'No guard',
          note: 'Without an idempotency key or halt policy, the retried worker executes the drifted action blindly.',
        }
      }
      return {
        status: 'DUPLICATE SIDE EFFECT',
        rows: scenario === 'timeout' ? '3 rows committed' : '2 rows committed',
        saga: 'Corrupted state',
        note: 'Worker 1 committed before timing out/crashing. Engine re-ran the task without a key, duplicating the external write.',
      }
    }
    if (labMode === 'key') {
      if (scenario === 'drift') {
        return {
          status: 'FALSE BLOCK (TRADEOFF)',
          rows: '1 row (new action blocked)',
          saga: 'Key-only server',
          note: 'Because Task.idempotency_key stays constant for the step, a key-only server rejects the changed action (30/30 blocked per variant in G8 N1–N3).',
        }
      }
      return {
        status: 'EXACT-ONCE PROTECTED',
        rows: '1 row (retries rejected)',
        saga: 'Consistent',
        note: 'task.inputs restored from SQLite WAL and identical sha256 Task.idempotency_key forwarded (0/30 duplicates in G8).',
      }
    }
    if (resolution === 'succeed') {
      return {
        status: 'RESOLVED → SUCCEEDED',
        rows: '1 row (confirmed)',
        saga: 'Proceeds downstream',
        note: 'Operator verified the external commit and called resolve_in_doubt(..., "succeed"). Downstream tasks resume cleanly.',
      }
    }
    if (resolution === 'fail') {
      return {
        status: 'RESOLVED → FAILED + SAGA ROLLBACK',
        rows: '0 net effects (compensated)',
        saga: 'Reverse rollback executed',
        note: 'Operator called resolve_in_doubt(..., "fail"). Deferred Saga compensation safely rolls back upstream step A.',
      }
    }
    return {
      status: 'HALTED IN TaskState.IN_DOUBT',
      rows: '0 blind retries',
      saga: 'Rollback deferred',
      note: 'Uncertain failure halts execution instead of guessing. Upstream Saga step A is NOT rolled back until resolve_in_doubt().',
    }
  }

  const outcome = getLabOutcome()

  return (
    <div className="mx-auto max-w-5xl px-6 py-12 sm:px-10 sm:py-16 space-y-14 text-[#0A0A0A]">
      {/* Hero */}
      <header className="relative border-b-2 border-black pb-10">
        <div className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.16em] text-[#C8102E] font-bold">
          <span className="sumie-hanko h-7 w-7 text-[0.65rem]">01</span>
          <span>Case Study · Pure Python Stdlib · SQLite WAL</span>
        </div>
        <h1 className="mt-4 font-display text-[clamp(2.6rem,6vw,5rem)] font-black uppercase leading-[0.86] tracking-[-0.04em] text-[#0A0A0A]">
          Orchestration Engine
        </h1>
        <p className="mt-5 max-w-3xl font-serif text-lg leading-[1.7] text-black/75">
          A fault-tolerant workflow and agentic graph engine written strictly in the Python standard library on SQLite WAL—upgraded with durable{' '}
          <code className="bg-black/5 px-1.5 py-0.5 font-mono text-sm text-black">task.inputs</code> recovery, deterministic{' '}
          <code className="bg-black/5 px-1.5 py-0.5 font-mono text-sm text-black">sha256</code> idempotency keys, and{' '}
          <code className="bg-black/5 px-1.5 py-0.5 font-mono text-sm text-black">TaskState.IN_DOUBT</code> halts.
        </p>

        {/* Install & External Links */}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center border-[1.5px] border-black bg-white px-2 py-1.5 font-mono text-xs">
            {INSTALL_TABS.map((t, i) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setInstallTab(i)}
                className={`px-2 py-0.5 text-[0.65rem] uppercase ${
                  installTab === i ? 'bg-[#C8102E] text-white font-bold' : 'text-black/55 hover:text-black'
                }`}
              >
                {t.label}
              </button>
            ))}
            <code className="px-3 text-black font-semibold">{INSTALL_TABS[installTab].cmd}</code>
            <button
              type="button"
              onClick={copyInstall}
              className="border border-black/20 px-2 py-0.5 text-[0.62rem] font-bold hover:border-black"
            >
              {copied ? 'COPIED' : 'COPY'}
            </button>
          </div>
          <a href={OE_PYPI} target="_blank" rel="noreferrer" className="border-[1.5px] border-black bg-black px-4 py-2 font-mono text-xs font-bold uppercase text-white hover:bg-[#C8102E] hover:border-[#C8102E] transition-colors">
            PyPI ↗
          </a>
          <a href={OE_REPO} target="_blank" rel="noreferrer" className="border-[1.5px] border-black bg-white px-4 py-2 font-mono text-xs font-bold uppercase text-black hover:bg-black hover:text-white transition-colors">
            GitHub ↗
          </a>
          <a href={OE_DOCS} target="_blank" rel="noreferrer" className="border border-black/25 bg-white px-4 py-2 font-mono text-xs font-semibold uppercase text-black/80 hover:border-black transition-colors">
            Docs ↗
          </a>
        </div>
        <HiddenGemButton gemId="vlc" imgClassName="h-7 w-7" className="absolute bottom-2 right-0" />
      </header>

      {/* Metrics */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-px border-[1.5px] border-black bg-black">
        {[
          ['v1.2.1', 'PyPI · 0 runtime deps · 159 exports'],
          ['322.55 µs', 'Coordinator latency/task (Win 11, 24 cores)'],
          ['23,367 /s', 'SQLite WAL write rate (Win 11, 24 cores)'],
          ['0 / 5,400', 'G8 exact-replay duplicates'],
        ].map(([val, lbl]) => (
          <div key={lbl} className="bg-white p-4 sm:p-5">
            <strong className="font-display block text-2xl sm:text-3xl font-black text-[#C8102E]">{val}</strong>
            <span className="mt-1 block font-mono text-[0.62rem] uppercase tracking-wider text-black/60">{lbl}</span>
          </div>
        ))}
      </section>
      <p className="font-mono text-[0.65rem] text-black/60">
        Single machine (Windows 11, 24 logical cores, Python 3.12.16), synthetic workload (<code>benchmarks/run_all.py</code>) · 340/340 Linux CI tests passing (92.15% cov).{' '}
        <a href="https://github.com/Reddirector/Orchestration_Engine/blob/main/docs/performance.md" target="_blank" rel="noreferrer" className="underline text-[#C8102E] hover:text-black">
          Benchmarks (Linux vs Windows) ↗
        </a>
      </p>

      {/* 3 Core Upgrades */}
      <section className="grid gap-6 md:grid-cols-3">
        {UPGRADES.map((u) => (
          <article key={u.code} className="border-[1.5px] border-black bg-white p-5 shadow-[5px_5px_0px_#C8102E] flex flex-col justify-between">
            <div>
              <span className="font-mono text-[0.62rem] font-bold tracking-widest text-[#C8102E]">{u.code}</span>
              <h2 className="mt-1.5 font-serif text-lg font-bold leading-snug text-[#0A0A0A]">{u.title}</h2>
              <p className="mt-2 font-serif text-sm leading-relaxed text-black/75">{u.summary}</p>
            </div>
            <p className="mt-4 border-t border-black/15 pt-3 font-mono text-[0.64rem] font-semibold text-black">
              {u.proof}
            </p>
          </article>
        ))}
      </section>

      {/* Interactive Fault Lab & Architecture */}
      <section className="space-y-6">
        <div className="border-b border-black/15 pb-3">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#C8102E]">01 // Interactive Fault Lab</p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-black text-[#0A0A0A]">
            Simulate Timeouts, Process Kills &amp; IN_DOUBT Resolution
          </h2>
        </div>

        <div className="border-[1.5px] border-black bg-white p-5 sm:p-6 shadow-[6px_6px_0px_#0A0A0A] font-mono text-xs space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <div className="text-[0.62rem] uppercase tracking-wider text-black/50 mb-2">1. Crash Scenario</div>
              <div className="flex flex-wrap gap-1.5">
                {Object.entries(SCENARIOS).map(([k, v]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => {
                      setScenario(k)
                      setResolution(null)
                    }}
                    className={`border px-2.5 py-1.5 text-[0.64rem] transition-colors ${
                      scenario === k
                        ? 'border-[#C8102E] bg-[#C8102E] text-white font-bold'
                        : 'border-black/20 text-black/70 hover:border-black'
                    }`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="text-[0.62rem] uppercase tracking-wider text-black/50 mb-2">2. Engine Policy</div>
              <div className="flex flex-wrap gap-1.5">
                {Object.entries(LAB_MODES).map(([k, v]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => {
                      setLabMode(k)
                      setResolution(null)
                    }}
                    className={`border px-2.5 py-1.5 text-[0.64rem] transition-colors ${
                      labMode === k
                        ? 'border-black bg-black text-white font-bold'
                        : 'border-black/20 text-black/70 hover:border-black'
                    }`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="border border-black/15 bg-black/[0.02] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className={`border px-2 py-0.5 text-[0.64rem] font-bold ${LAB_MODES[labMode].badgeClass}`}>
                {outcome.status}
              </span>
              <span className="text-[0.64rem] text-black/60">
                FAULT: <strong className="text-black">{SCENARIOS[scenario].fault}</strong>
              </span>
            </div>

            <div className="grid gap-2 sm:grid-cols-3 text-[0.66rem]">
              <div className="border border-black/15 bg-white p-2.5">
                <span className="text-black/45 block text-[0.58rem]">EXTERNAL EFFECTS</span>
                <strong className="text-black">{outcome.rows}</strong>
              </div>
              <div className="border border-black/15 bg-white p-2.5">
                <span className="text-black/45 block text-[0.58rem]">IDEMPOTENCY KEY</span>
                <strong className="text-black">{labMode === 'before' ? 'none' : 'sha256(len:run_id:task_id)'}</strong>
              </div>
              <div className="border border-black/15 bg-white p-2.5">
                <span className="text-black/45 block text-[0.58rem]">SAGA STATE</span>
                <strong className="text-[#C8102E]">{outcome.saga}</strong>
              </div>
            </div>

            <p className="font-serif text-sm leading-relaxed text-black/80">{outcome.note}</p>

            {labMode === 'halt' && (
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-black/10">
                <span className="text-[0.64rem] font-bold text-[#C8102E]">Operator action:</span>
                <button
                  type="button"
                  onClick={() => setResolution('succeed')}
                  className="border border-black bg-black px-2.5 py-1 text-[0.64rem] font-bold text-white hover:bg-black/85"
                >
                  resolve_in_doubt(&quot;succeed&quot;)
                </button>
                <button
                  type="button"
                  onClick={() => setResolution('fail')}
                  className="border border-[#C8102E] bg-[#C8102E] px-2.5 py-1 text-[0.64rem] font-bold text-white hover:bg-[#A40000]"
                >
                  resolve_in_doubt(&quot;fail&quot;) → Saga Rollback
                </button>
                {resolution && (
                  <button
                    type="button"
                    onClick={() => setResolution(null)}
                    className="text-[0.64rem] text-black/55 hover:text-black underline ml-auto"
                  >
                    Reset
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* 4-Stage Architecture Selector */}
        <div className="space-y-3">
          <div className="grid gap-2.5 sm:grid-cols-4">
            {ARCH_STAGES.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setArchIdx(idx)}
                className={`text-left border p-3.5 transition-colors ${
                  archIdx === idx
                    ? 'border-[#C8102E] bg-[#C8102E]/5 text-black'
                    : 'border-black/15 bg-white text-black/65 hover:border-black'
                }`}
              >
                <span className="font-mono text-[0.62rem] text-[#C8102E] font-bold">{s.step}</span>
                <div className="mt-1 font-serif text-sm font-bold text-black">{s.title}</div>
                <div className="mt-1 font-mono text-[0.6rem] text-black/55">{s.subtitle}</div>
              </button>
            ))}
          </div>
          <div className="border border-black/15 bg-white p-4 text-sm leading-relaxed text-black/80">
            <strong className="font-mono text-black mr-2">{ARCH_STAGES[archIdx].title}:</strong>
            {ARCH_STAGES[archIdx].detail}
          </div>
        </div>
      </section>

      {/* Empirical Verification */}
      <section className="space-y-4">
        <div className="border-b border-black/15 pb-3">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#C8102E]">02 // Empirical Verification</p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-black text-[#0A0A0A]">
            5,400 RegenBench G8 Trials &amp; Process-Kill Experiments
          </h2>
        </div>

        <div className="overflow-x-auto border-[1.5px] border-black bg-white">
          <table className="w-full text-left font-mono text-xs">
            <thead className="border-b border-black bg-black text-white text-[0.64rem] uppercase">
              <tr>
                <th className="px-4 py-3">Suite / Crash Point</th>
                <th className="px-4 py-3">Before (v1.0.0 baseline)</th>
                <th className="px-4 py-3 text-[#E5484D]">Upgraded Engine</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10 text-[0.72rem]">
              {BENCHMARK_ROWS.map((row) => (
                <tr key={row.suite}>
                  <td className="px-4 py-2.5 font-semibold text-black">{row.suite}</td>
                  <td className="px-4 py-2.5 text-[#C8102E]">{row.before}</td>
                  <td className="px-4 py-2.5 font-semibold text-black">{row.upgraded}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Real-World Use Case */}
      <section className="space-y-4">
        <div className="border-b border-black/15 pb-3">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#C8102E]">03 // Real-World Use Case</p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-black text-[#0A0A0A]">
            Autonomous Vendor Invoice &amp; Settlement Pipeline
          </h2>
        </div>
        <p className="font-serif text-base leading-relaxed text-black/75">
          When a payment gateway commits a charge and times out at 504—or the worker crashes mid-flight—<code className="bg-black/5 px-1 font-mono text-xs">task.inputs</code> survives via SQLite WAL, <code className="bg-black/5 px-1 font-mono text-xs">task.idempotency_key</code> prevents double-charging, and <code className="bg-black/5 px-1 font-mono text-xs">on_uncertain=&quot;halt&quot;</code> pauses ambiguous steps in <code className="bg-black/5 px-1 font-mono text-xs">IN_DOUBT</code> until reconciliation confirms the ledger.
        </p>

        <pre className="overflow-x-auto border-[1.5px] border-black bg-white p-4 font-mono text-[0.72rem] leading-relaxed text-black">
          <code>{REAL_WORLD_SNIPPET}</code>
        </pre>

        <div className="grid gap-2 sm:grid-cols-3 font-mono text-[0.68rem]">
          {CLI_CMDS.map(([name, cmd]) => (
            <div key={name} className="border border-black/15 bg-white px-3 py-2">
              <span className="text-[#C8102E] font-bold uppercase">{name}</span>
              <div className="mt-0.5 text-black/75 truncate" title={cmd}>{cmd}</div>
            </div>
          ))}
        </div>

        <div className="border-[1.5px] border-black bg-white p-5 space-y-2">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#C8102E]">
            What I Measured (G8 &amp; G8c Key-Scope Trade-Off)
          </p>
          <p className="font-serif text-sm leading-relaxed text-black/80">
            Crashes and timeouts can duplicate side effects. On <code className="bg-black/5 px-1 font-mono text-xs">CHANGED</code> (<code className="bg-black/5 px-1 font-mono text-xs">N1+N2</code>, 60 changed-payload trials at CP-B2/CP-C), forwarding <code className="bg-black/5 px-1 font-mono text-xs">task.idempotency_key</code> prevents duplicates on identical/reworded retries (<code className="bg-black/5 px-1 font-mono text-xs">0/180</code> on <code className="bg-black/5 px-1 font-mono text-xs">D1, D2a, D2b, D3–D5</code>) but silently drops all 60/60 changed payloads. Opt-in <code className="bg-black/5 px-1 font-mono text-xs">task.idempotency_key_for(payload)</code> passes 60/60 changed payloads through (<code className="bg-black/5 px-1 font-mono text-xs">0/60</code> drops) while allowing 90/180 reworded duplicates and deduplicating 30/30 explicit identical-payload repeats (<code className="bg-black/5 px-1 font-mono text-xs">N3</code>). Using <code className="bg-black/5 px-1 font-mono text-xs">task.idempotency_key_for(stable_id)</code> passes 60/60 <code className="bg-black/5 px-1 font-mono text-xs">CHANGED</code> and 30/30 <code className="bg-black/5 px-1 font-mono text-xs">N3</code> with 0/180 duplicates only because the harness supplies the correct <code className="bg-black/5 px-1 font-mono text-xs">intent_id</code> (an oracle).
          </p>
          <div className="flex flex-wrap gap-4 font-mono text-[0.68rem]">
            <a href="https://github.com/Reddirector/Orchestration_Engine/blob/main/benchmarks/regenbench/docs/G8_RESULTS.md" target="_blank" rel="noreferrer" className="underline text-[#C8102E] hover:text-black">
              G8_RESULTS.md ↗
            </a>
            <a href="https://github.com/Reddirector/Orchestration_Engine/blob/main/docs/demos/crash_recovery_output.txt" target="_blank" rel="noreferrer" className="underline text-[#C8102E] hover:text-black">
              Crash Recovery Demo Output ↗
            </a>
            <a href="https://reddirector.github.io/Orchestration_Engine/walkthrough/timeout-path/" target="_blank" rel="noreferrer" className="underline text-[#C8102E] hover:text-black">
              Timeout Path Walkthrough (Stage 8) ↗
            </a>
            <a href="https://github.com/Reddirector/Orchestration_Engine/blob/main/docs/decisions/016-timeout-side-effects.md" target="_blank" rel="noreferrer" className="underline text-[#C8102E] hover:text-black">
              ADR 016 ↗
            </a>
          </div>
          <p className="font-mono text-[0.62rem] text-black/60">
            Limitations: Synthetic drift, mock server, 30 trials per variant, single node — not real-world drift rates. AI-assisted development with human design decisions, code review, and automated quality gates.
          </p>
        </div>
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
            onClick={() => onNavigateProject('sae-reproduction')}
            className="border-[1.5px] border-[#C8102E] bg-[#C8102E] px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-white hover:bg-black hover:border-black transition-colors"
          >
            Next: 02 SAE Reproduction →
          </button>
        )}
      </footer>
    </div>
  )
}
