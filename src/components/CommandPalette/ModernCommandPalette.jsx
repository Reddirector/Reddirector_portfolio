import { useEffect, useRef, useState } from 'react'

export default function ModernCommandPalette({ isOpen, onClose, onSelectAction }) {
  const [query, setQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef(null)

  const COMMANDS = [
    { id: 'oe-work', label: 'Jump to Orchestration Engine (01)', group: 'Archive', action: () => document.querySelector('#work')?.scrollIntoView({ behavior: 'smooth' }) },
    { id: 'sae-work', label: 'Jump to SAE Reproduction (02)', group: 'Archive', action: () => document.querySelector('#work')?.scrollIntoView({ behavior: 'smooth' }) },
    { id: 'valtsky-work', label: 'Jump to ValtSky Multiplatform (03)', group: 'Archive', action: () => document.querySelector('#work')?.scrollIntoView({ behavior: 'smooth' }) },
    { id: 'ai-work', label: 'Jump to AI Work · Verified Product Finder', group: 'Archive', action: () => document.querySelector('#ai-work')?.scrollIntoView({ behavior: 'smooth' }) },
    { id: 'oe-report', label: 'Open Orchestration Engine Case Study', group: 'Case Studies', action: () => onSelectAction?.('dossier', 'orchestration-engine') },
    { id: 'sae-report', label: 'Open SAE Reproduction Case Study', group: 'Case Studies', action: () => onSelectAction?.('dossier', 'sae-reproduction') },
    { id: 'valtsky-report', label: 'Open ValtSky Architecture Case Study', group: 'Case Studies', action: () => onSelectAction?.('dossier', 'valtsky-lossless-cloud-vault') },
    { id: 'method', label: 'Jump to How Work Survives (02 Journey)', group: 'Sections', action: () => document.querySelector('#method')?.scrollIntoView({ behavior: 'smooth' }) },
    { id: 'about', label: 'Jump to Origin Section (03)', group: 'Sections', action: () => document.querySelector('#about')?.scrollIntoView({ behavior: 'smooth' }) },
    { id: 'about-dossier', label: 'Open Full Origin & Portrait (/about)', group: 'Case Studies', action: () => onSelectAction?.('about') },
    { id: 'now', label: 'Jump to Active Ledger (04)', group: 'Sections', action: () => document.querySelector('#now')?.scrollIntoView({ behavior: 'smooth' }) },
    { id: 'contact', label: 'Jump to Epilogue & Contact (05)', group: 'Sections', action: () => document.querySelector('#contact')?.scrollIntoView({ behavior: 'smooth' }) },
    { id: 'copy-pip', label: 'Copy: pip install orchestration-engine', group: 'Quick Actions', action: () => navigator.clipboard?.writeText('pip install orchestration-engine') },
    { id: 'copy-email', label: 'Copy: adityakumarks2008@gmail.com', group: 'Quick Actions', action: () => navigator.clipboard?.writeText('adityakumarks2008@gmail.com') },
    { id: 'github', label: 'Open GitHub (@Reddirector)', group: 'External', action: () => window.open('https://github.com/Reddirector', '_blank') },
  ]

  const filtered = COMMANDS.filter(
    (cmd) =>
      cmd.label.toLowerCase().includes(query.toLowerCase()) ||
      cmd.group.toLowerCase().includes(query.toLowerCase()),
  )

  useEffect(() => {
    if (isOpen) {
      setQuery('')
      setSelectedIndex(0)
      const t = setTimeout(() => inputRef.current?.focus(), 30)
      return () => clearTimeout(t)
    }
    return undefined
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return undefined
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      } else if (e.key === 'ArrowDown') {
        e.preventDefault()
        setSelectedIndex((prev) => (prev + 1) % Math.max(1, filtered.length))
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setSelectedIndex((prev) => (prev - 1 + Math.max(1, filtered.length)) % Math.max(1, filtered.length))
      } else if (e.key === 'Enter' && filtered[selectedIndex]) {
        e.preventDefault()
        filtered[selectedIndex].action()
        onClose()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen, filtered, selectedIndex, onClose])

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/45 px-4 pt-24 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Archive command search"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl border-[1.5px] border-black bg-white text-[#0A0A0A] shadow-[8px_8px_0px_#C8102E] overscroll-contain"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-black/15 px-4 py-3 font-mono text-xs">
          <span className="h-2.5 w-2.5 bg-[#C8102E] shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setSelectedIndex(0)
            }}
            placeholder="Search archive, case studies, or commands..."
            className="w-full bg-transparent text-sm text-[#0A0A0A] placeholder:text-black/40 focus:outline-none"
          />
          <kbd className="border border-black/20 px-1.5 py-0.5 text-[0.6rem] text-black/60">ESC</kbd>
        </div>

        <div className="max-h-80 overflow-y-auto divide-y divide-black/10 p-2 overscroll-contain">
          {filtered.length === 0 ? (
            <p className="p-6 text-center font-mono text-xs text-black/50">No matching entries.</p>
          ) : (
            filtered.map((cmd, idx) => {
              const active = idx === selectedIndex
              return (
                <button
                  key={cmd.id}
                  type="button"
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={() => {
                    cmd.action()
                    onClose()
                  }}
                  className={`flex w-full items-center justify-between px-3 py-2.5 text-left font-mono text-xs transition-colors ${
                    active ? 'bg-[#0A0A0A] text-white' : 'text-black/80 hover:bg-black/5'
                  }`}
                >
                  <span className="font-semibold">{cmd.label}</span>
                  <span className={`text-[0.6rem] uppercase tracking-wider ${active ? 'text-[#E5484D]' : 'text-black/45'}`}>
                    {cmd.group}
                  </span>
                </button>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
