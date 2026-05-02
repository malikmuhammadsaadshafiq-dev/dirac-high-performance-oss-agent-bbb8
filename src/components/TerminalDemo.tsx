'use client'
import { useEffect, useState, useRef } from 'react'

const LINES = [
  { text: '$ pip install dirac', type: 'cmd', delay: 0 },
  { text: 'Downloading dirac-0.4.1-py3-none-any.whl (47.2 kB)', type: 'out', delay: 700 },
  { text: 'Successfully installed dirac-0.4.1', type: 'success', delay: 1300 },
  { text: '', type: 'blank', delay: 1600 },
  { text: '$ dirac run "fix the failing auth tests"', type: 'cmd', delay: 1900 },
  { text: '[dirac] Analyzing repository structure...', type: 'info', delay: 2700 },
  { text: '[dirac] Found 3 failures in auth/test_jwt.py', type: 'warn', delay: 3300 },
  { text: '[dirac] Running: git diff HEAD~2 -- auth/', type: 'tool', delay: 3900 },
  { text: '[dirac] Hypothesis: JWT expiry not handled in refresh endpoint', type: 'info', delay: 4700 },
  { text: '[dirac] Patching auth/views.py:147...', type: 'tool', delay: 5300 },
  { text: '[dirac] Running: pytest auth/ -x --tb=short', type: 'tool', delay: 5900 },
  { text: '[dirac] All 23 tests passing. Committing fix.', type: 'success', delay: 7200 },
  { text: '[dirac] Done in 8.3s', type: 'success', delay: 7800 },
]

const typeClass: Record<string, string> = {
  cmd: 'text-zinc-100 font-semibold',
  out: 'text-zinc-400',
  success: 'text-emerald-400',
  info: 'text-blue-400',
  warn: 'text-amber-400',
  tool: 'text-violet-400',
  blank: '',
}

export default function TerminalDemo() {
  const [visible, setVisible] = useState<number[]>([])
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = []
    LINES.forEach((line, i) => {
      const t = setTimeout(() => {
        setVisible((prev) => [...prev, i])
        if (containerRef.current) {
          containerRef.current.scrollTop = containerRef.current.scrollHeight
        }
      }, line.delay)
      timers.push(t)
    })
    return () => timers.forEach(clearTimeout)
  }, [])

  return (
    <div className="relative rounded-xl overflow-hidden border border-zinc-700/60 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.6)] gradient-border">
      {/* Window chrome */}
      <div className="flex items-center gap-1.5 px-4 h-9 bg-zinc-900 border-b border-zinc-800">
        <span className="w-3 h-3 rounded-full bg-zinc-700" />
        <span className="w-3 h-3 rounded-full bg-zinc-700" />
        <span className="w-3 h-3 rounded-full bg-zinc-700" />
        <span className="ml-3 text-xs font-mono text-zinc-500">dirac — bash — 80x24</span>
      </div>

      {/* Terminal body */}
      <div
        ref={containerRef}
        className="bg-zinc-950 p-5 font-mono text-sm leading-relaxed min-h-[320px] max-h-[400px] overflow-y-auto"
      >
        {LINES.map((line, i) => (
          <div
            key={i}
            className={`transition-opacity duration-200 ${visible.includes(i) ? 'opacity-100' : 'opacity-0'} ${typeClass[line.type] || ''}`}
          >
            {line.type === 'blank' ? <br /> : line.text}
          </div>
        ))}
        {visible.length < LINES.length && (
          <span className="inline-block w-2 h-[1.1em] bg-blue-400 align-middle ml-0.5 animate-terminal-cursor" />
        )}
        {visible.length === LINES.length && (
          <div className="mt-2 text-zinc-100">
            <span className="text-zinc-500">$ </span>
            <span className="inline-block w-2 h-[1.1em] bg-zinc-100 align-middle animate-terminal-cursor" />
          </div>
        )}
      </div>
    </div>
  )
}
