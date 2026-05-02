'use client'
import { useState, useRef, useEffect } from 'react'
import Navbar from '@/components/Navbar'
import AgentTrace from '@/components/AgentTrace'
import { Play, Square, RotateCcw, Terminal } from 'lucide-react'

const EXAMPLE_TASKS = [
  'List all Python files modified in the last 7 days',
  'Find functions with cyclomatic complexity > 10',
  'Run the test suite and summarise failures',
  'Generate a changelog from git log since v0.3.0',
]

interface LogLine {
  id: number
  type: 'cmd' | 'out' | 'info' | 'success' | 'error' | 'tool'
  text: string
}

const SIMULATED_STEPS = (task: string): { lines: LogLine[]; delay: number }[] => [
  { lines: [{ id: 1, type: 'cmd', text: `$ dirac run "${task}"` }], delay: 0 },
  { lines: [{ id: 2, type: 'info', text: '[dirac] Connecting to sandbox...' }], delay: 600 },
  { lines: [{ id: 3, type: 'info', text: '[dirac] Indexing repository...' }], delay: 1200 },
  { lines: [{ id: 4, type: 'tool', text: '[dirac] tool:bash — ls -la' }], delay: 2000 },
  { lines: [{ id: 5, type: 'out', text: 'total 48\ndrwxr-xr-x  8 user user 4096 Apr 28 11:42 .\n-rw-r--r--  1 user user 1847 Apr 28 11:42 pyproject.toml' }], delay: 2500 },
  { lines: [{ id: 6, type: 'tool', text: '[dirac] tool:bash — git log --oneline -10' }], delay: 3200 },
  { lines: [{ id: 7, type: 'out', text: 'a3f19dc fix: handle JWT expiry in refresh endpoint\n8b2c441 feat: add pagination to /api/posts\n3d0e887 chore: bump dependencies' }], delay: 3600 },
  { lines: [{ id: 8, type: 'success', text: `[dirac] Task complete in 6.2s` }], delay: 5800 },
]

export default function PlaygroundPage() {
  const [task, setTask] = useState('')
  const [running, setRunning] = useState(false)
  const [lines, setLines] = useState<LogLine[]>([])
  const [done, setDone] = useState(false)
  const termRef = useRef<HTMLDivElement>(null)
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([])

  useEffect(() => {
    return () => timersRef.current.forEach(clearTimeout)
  }, [])

  const scrollToBottom = () => {
    if (termRef.current) termRef.current.scrollTop = termRef.current.scrollHeight
  }

  const handleRun = () => {
    if (!task.trim() || running) return
    timersRef.current.forEach(clearTimeout)
    setLines([])
    setDone(false)
    setRunning(true)

    const steps = SIMULATED_STEPS(task.trim())
    let counter = 0

    steps.forEach((step) => {
      const t = setTimeout(() => {
        setLines((prev) => [...prev, ...step.lines.map((l) => ({ ...l, id: ++counter }))])
        scrollToBottom()
        if (step === steps[steps.length - 1]) {
          setRunning(false)
          setDone(true)
        }
      }, step.delay)
      timersRef.current.push(t)
    })
  }

  const handleStop = () => {
    timersRef.current.forEach(clearTimeout)
    setRunning(false)
    setLines((prev) => [...prev, { id: Date.now(), type: 'error', text: '[dirac] Run cancelled by user.' }])
  }

  const handleReset = () => {
    timersRef.current.forEach(clearTimeout)
    setRunning(false)
    setLines([])
    setDone(false)
    setTask('')
  }

  const typeColor: Record<string, string> = {
    cmd: 'text-zinc-100 font-bold',
    out: 'text-zinc-400',
    info: 'text-blue-400',
    success: 'text-emerald-400',
    error: 'text-red-400',
    tool: 'text-violet-400',
  }

  return (
    <>
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-28 pb-16">
        <div className="mb-10">
          <p className="text-xs font-mono text-blue-400 uppercase tracking-widest mb-4">Playground</p>
          <h1 className="text-4xl font-bold tracking-tight text-zinc-50 mb-3">
            Run a task, watch Dirac work.
          </h1>
          <p className="text-base text-zinc-400 max-w-[52ch]">
            This sandbox is read-only. In production Dirac has full shell access to your repo.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[60fr_40fr] gap-8">
          {/* Left: terminal */}
          <div className="flex flex-col gap-4">
            {/* Input */}
            <div className="flex flex-col gap-2">
              <label htmlFor="task" className="text-sm font-medium text-zinc-300">
                Describe a terminal task
              </label>
              <div className="flex gap-2">
                <input
                  id="task"
                  type="text"
                  value={task}
                  onChange={(e) => setTask(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleRun()}
                  placeholder="Run the test suite and summarise failures..."
                  className="flex-1 bg-zinc-900 border border-zinc-700 focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 rounded-lg px-4 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 outline-none transition-all duration-150 font-mono"
                />
                <button
                  onClick={running ? handleStop : handleRun}
                  disabled={!task.trim() && !running}
                  className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg transition-colors duration-150 active:scale-[0.98] ${
                    running
                      ? 'bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30'
                      : 'bg-blue-500 hover:bg-blue-400 text-white disabled:opacity-40'
                  }`}
                >
                  {running ? <><Square size={14} />Stop</> : <><Play size={14} />Run</>}
                </button>
                <button
                  onClick={handleReset}
                  className="px-3 py-2.5 text-zinc-500 hover:text-zinc-300 border border-zinc-800 hover:border-zinc-700 rounded-lg transition-colors"
                  aria-label="Reset"
                >
                  <RotateCcw size={14} />
                </button>
              </div>
              <p className="text-xs text-zinc-600">Press Enter or click Run. Sandbox resets after each session.</p>
            </div>

            {/* Example tasks */}
            <div className="flex flex-wrap gap-2">
              {EXAMPLE_TASKS.map((t) => (
                <button
                  key={t}
                  onClick={() => setTask(t)}
                  className="text-xs px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:border-zinc-600 transition-all duration-150"
                >
                  {t}
                </button>
              ))}
            </div>

            {/* Terminal output */}
            <div className="rounded-xl border border-zinc-700/60 overflow-hidden flex-1">
              <div className="flex items-center gap-2 px-4 h-9 bg-zinc-900 border-b border-zinc-800">
                <Terminal size={13} className="text-zinc-500" />
                <span className="text-xs font-mono text-zinc-500">dirac sandbox — read-only</span>
                {running && (
                  <span className="ml-auto flex items-center gap-1.5 text-xs text-blue-400 font-mono">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
                    running
                  </span>
                )}
                {done && (
                  <span className="ml-auto text-xs text-emerald-400 font-mono">done</span>
                )}
              </div>
              <div
                ref={termRef}
                className="bg-zinc-950 p-5 font-mono text-sm leading-relaxed min-h-[320px] max-h-[400px] overflow-y-auto"
              >
                {lines.length === 0 && (
                  <p className="text-zinc-600">Enter a task above and click Run...</p>
                )}
                {lines.map((line) => (
                  <div key={line.id} className={`whitespace-pre-wrap ${typeColor[line.type] || 'text-zinc-300'}`}>
                    {line.text}
                  </div>
                ))}
                {running && (
                  <span className="inline-block w-2 h-[1.1em] bg-blue-400 align-middle animate-terminal-cursor" />
                )}
              </div>
            </div>
          </div>

          {/* Right: agent trace */}
          <div className="flex flex-col gap-4">
            <h2 className="text-sm font-semibold text-zinc-300">Agent trace</h2>
            <AgentTrace title={task || 'Waiting for task...'} />
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
              <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-3">Connect your repo</h3>
              <p className="text-sm text-zinc-500 leading-relaxed mb-4">
                The sandbox above is illustrative. Run Dirac against your actual repository:
              </p>
              <pre className="font-mono text-xs text-blue-300 bg-zinc-950 rounded-lg p-4 overflow-x-auto">
                {`cd your-repo\npip install dirac\ndirac run "your task here"`}
              </pre>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}
