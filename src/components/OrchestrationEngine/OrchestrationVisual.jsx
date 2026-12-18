import { useEffect, useState } from 'react'

const NODES = {
  ingest: {
    id: 'ingest',
    code: '01',
    title: 'Save Task Inputs',
    sub: 'Before starting',
    info: 'Saves what each step needs to disk so nothing is lost if the app restarts.',
  },
  subwf: {
    id: 'subwf',
    code: '02A',
    title: 'Track Sub-Tasks',
    sub: 'Unique step ID',
    info: 'Gives nested sub-tasks a fixed ID so they never run twice after a crash.',
  },
  worker: {
    id: 'worker',
    code: '02B',
    title: 'Run With Safety Key',
    sub: 'Blocks duplicates',
    info: 'Sends a unique safety key so retries never double-charge or duplicate work.',
  },
  gate: {
    id: 'gate',
    code: '03',
    title: 'Timeout / Crash Check',
    sub: 'Pause & verify',
    info: 'If a step times out or crashes, it pauses instead of blindly retrying.',
  },
  succeed: {
    id: 'succeed',
    code: '04A',
    title: 'Confirm Done',
    sub: 'Keep & continue',
    info: 'Verified the step finished—continue to the next step without repeating it.',
  },
  rollback: {
    id: 'rollback',
    code: '04B',
    title: 'Undo Previous Steps',
    sub: 'Safe rollback',
    info: 'Confirmed it failed—cleanly undo earlier steps in reverse order.',
  },
}

function TreeNode({ node, active, halted, selected, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full text-left border px-2.5 py-2 transition-colors ${
        halted
          ? 'border-[#C8102E] bg-[#C8102E]/10 text-[#0A0A0A]'
          : active
          ? 'border-black bg-black text-white'
          : selected
          ? 'border-[#C8102E] bg-white text-[#0A0A0A]'
          : 'border-black/20 bg-white text-[#0A0A0A] hover:border-black'
      }`}
    >
      <div className="flex items-center justify-between gap-1 font-mono text-[0.58rem]">
        <span className={active && !halted ? 'text-[#E5484D] font-bold' : 'text-[#C8102E] font-bold'}>
          {node.code}
        </span>
        <span className={`h-1.5 w-1.5 rounded-full ${halted ? 'bg-[#C8102E] animate-ping' : active ? 'bg-[#E5484D]' : 'bg-black/20'}`} />
      </div>
      <div className="mt-0.5 truncate font-mono text-[0.66rem] font-bold">{node.title}</div>
      <div className={`truncate font-mono text-[0.56rem] ${active && !halted ? 'text-white/70' : 'text-black/55'}`}>
        {node.sub}
      </div>
    </button>
  )
}

export default function OrchestrationVisual() {
  const [mode, setMode] = useState('flow') // 'flow' | 'halt'
  const [step, setStep] = useState(0) // 0: ingest, 1: branches, 2: gate, 3: leaf
  const [resolution, setResolution] = useState('succeed') // 'succeed' | 'fail'
  const [selectedId, setSelectedId] = useState('worker')
  const [running, setRunning] = useState(true)

  useEffect(() => {
    if (!running || mode === 'halt') return undefined
    const timer = setInterval(() => {
      setStep((prev) => (prev + 1) % 4)
    }, 1500)
    return () => clearInterval(timer)
  }, [running, mode])

  const switchMode = (next) => {
    setMode(next)
    if (next === 'halt') {
      setStep(2)
      setSelectedId('gate')
      setRunning(false)
    } else {
      setResolution('succeed')
      setStep(0)
      setRunning(true)
    }
  }

  const isFlowActive = (level) => (mode === 'halt' ? level <= 2 : step >= level)
  const leafSucceedActive = mode === 'flow' ? step === 3 : resolution === 'succeed' && step === 3
  const leafRollbackActive = mode === 'halt' && resolution === 'fail' && step === 3

  return (
    <div className="flex flex-col h-full bg-white p-4 sm:p-5 font-mono text-xs text-[#0A0A0A]">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/15 pb-2.5">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[#C8102E]" />
          <span className="text-[0.65rem] font-bold uppercase tracking-widest text-black/80">
            HOW TASKS RUN SAFELY
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => switchMode('flow')}
            className={`border px-2 py-0.5 text-[0.58rem] font-bold uppercase transition-colors ${
              mode === 'flow' ? 'border-black bg-black text-white' : 'border-black/20 text-black/65 hover:border-black'
            }`}
          >
            NORMAL FLOW
          </button>
          <button
            type="button"
            onClick={() => switchMode('halt')}
            className={`border px-2 py-0.5 text-[0.58rem] font-bold uppercase transition-colors ${
              mode === 'halt' ? 'border-[#C8102E] bg-[#C8102E] text-white' : 'border-black/20 text-black/65 hover:border-black'
            }`}
          >
            PAUSE ON CRASH
          </button>
        </div>
      </div>

      {/* Tree Graph */}
      <div className="my-auto py-3 space-y-2.5">
        {/* Level 0: Root */}
        <div className="mx-auto max-w-[190px]">
          <TreeNode
            node={NODES.ingest}
            active={isFlowActive(0)}
            selected={selectedId === 'ingest'}
            onClick={() => setSelectedId('ingest')}
          />
        </div>

        {/* SVG Branch Connectors: Root -> 02A & 02B */}
        <svg viewBox="0 0 360 24" className="mx-auto h-5 w-full max-w-[360px] overflow-visible" aria-hidden="true">
          <path
            d="M180,0 C180,14 90,10 90,24"
            fill="none"
            stroke={isFlowActive(1) ? '#C8102E' : 'rgba(10,10,10,0.2)'}
            strokeWidth="1.5"
          />
          <path
            d="M180,0 C180,14 270,10 270,24"
            fill="none"
            stroke={isFlowActive(1) ? '#C8102E' : 'rgba(10,10,10,0.2)'}
            strokeWidth="1.5"
          />
          {isFlowActive(1) && (
            <>
              <circle cx="90" cy="24" r="2.5" fill="#C8102E" />
              <circle cx="270" cy="24" r="2.5" fill="#C8102E" />
            </>
          )}
        </svg>

        {/* Level 1: Parallel Branches (02A & 02B) */}
        <div className="grid grid-cols-2 gap-3 mx-auto max-w-[380px]">
          <TreeNode
            node={NODES.subwf}
            active={isFlowActive(1)}
            selected={selectedId === 'subwf'}
            onClick={() => setSelectedId('subwf')}
          />
          <TreeNode
            node={NODES.worker}
            active={isFlowActive(1)}
            selected={selectedId === 'worker'}
            onClick={() => setSelectedId('worker')}
          />
        </div>

        {/* SVG Connector: 02B -> 03 Gate */}
        <svg viewBox="0 0 360 20" className="mx-auto h-4 w-full max-w-[360px] overflow-visible" aria-hidden="true">
          <path
            d="M270,0 C270,10 180,10 180,20"
            fill="none"
            stroke={isFlowActive(2) ? '#C8102E' : 'rgba(10,10,10,0.2)'}
            strokeWidth="1.5"
          />
          {isFlowActive(2) && <circle cx="180" cy="20" r="2.5" fill="#C8102E" />}
        </svg>

        {/* Level 2: Uncertainty Gate */}
        <div className="mx-auto max-w-[200px]">
          <TreeNode
            node={NODES.gate}
            active={isFlowActive(2)}
            halted={mode === 'halt' && step === 2}
            selected={selectedId === 'gate'}
            onClick={() => setSelectedId('gate')}
          />
        </div>

        {/* SVG Branch Connectors: Gate -> 04A & 04B */}
        <svg viewBox="0 0 360 22" className="mx-auto h-5 w-full max-w-[360px] overflow-visible" aria-hidden="true">
          <path
            d="M180,0 C180,12 90,10 90,22"
            fill="none"
            stroke={leafSucceedActive ? '#C8102E' : 'rgba(10,10,10,0.2)'}
            strokeWidth="1.5"
          />
          <path
            d="M180,0 C180,12 270,10 270,22"
            fill="none"
            stroke={leafRollbackActive ? '#C8102E' : 'rgba(10,10,10,0.2)'}
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />
        </svg>

        {/* Level 3: Resolution Leaves (04A & 04B) */}
        <div className="grid grid-cols-2 gap-3 mx-auto max-w-[380px]">
          <TreeNode
            node={NODES.succeed}
            active={leafSucceedActive}
            selected={selectedId === 'succeed'}
            onClick={() => {
              setSelectedId('succeed')
              if (mode === 'halt') {
                setResolution('succeed')
                setStep(3)
              }
            }}
          />
          <TreeNode
            node={NODES.rollback}
            active={leafRollbackActive}
            halted={leafRollbackActive}
            selected={selectedId === 'rollback'}
            onClick={() => {
              setSelectedId('rollback')
              setMode('halt')
              setResolution('fail')
              setStep(3)
            }}
          />
        </div>
      </div>

      {/* Selected Node Readout & Controls */}
      <div className="border-t border-black/15 pt-2.5 flex flex-wrap items-center justify-between gap-2 text-[0.6rem]">
        <span className="text-black/75 truncate max-w-[78%]" title={NODES[selectedId].info}>
          <strong className="text-[#C8102E] mr-1.5">{NODES[selectedId].code}:</strong>
          {NODES[selectedId].info}
        </span>
        {mode === 'flow' && (
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="font-bold text-black underline decoration-black/30 hover:text-[#C8102E]"
          >
            {running ? 'PAUSE' : 'RUN'}
          </button>
        )}
      </div>
    </div>
  )
}
