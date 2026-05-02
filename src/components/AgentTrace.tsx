'use client'
import { useState } from 'react'
import { ChevronDown, Cpu, Wrench, Eye } from 'lucide-react'

interface Step {
  type: 'thought' | 'tool' | 'observation'
  content: string
  tool?: string
  duration?: number
}

interface AgentTraceProps {
  steps?: Step[]
  title?: string
}

const defaultSteps: Step[] = [
  {
    type: 'thought',
    content: 'The task requires identifying why the authentication refresh endpoint fails to validate expiry. I should examine recent changes to the JWT middleware and compare with the failing test assertions.',
  },
  {
    type: 'tool',
    tool: 'bash',
    content: 'git diff HEAD~2 -- auth/ middleware/jwt.py',
    duration: 312,
  },
  {
    type: 'observation',
    content: 'Found: jwt.decode() call in refresh_token() missing verify_exp=True flag introduced in PyJWT 2.8. The old behavior silently accepted expired tokens.',
  },
  {
    type: 'thought',
    content: 'Root cause confirmed. The fix is a one-line change to auth/views.py:147. I should patch it and immediately run the affected test suite to verify.',
  },
  {
    type: 'tool',
    tool: 'patch',
    content: 'auth/views.py:147 — add options={"verify_exp": True} to jwt.decode()',
    duration: 89,
  },
  {
    type: 'tool',
    tool: 'bash',
    content: 'pytest auth/ -x --tb=short -q',
    duration: 4710,
  },
  {
    type: 'observation',
    content: '23 passed, 0 failed in 4.71s. All edge cases covered. Committing with descriptive message.',
  },
]

const stepConfig = {
  thought: {
    icon: Cpu,
    label: 'Thought',
    color: 'text-violet-400',
    bg: 'bg-violet-500/10 border-violet-500/20',
    dot: 'bg-violet-500',
  },
  tool: {
    icon: Wrench,
    label: 'Tool call',
    color: 'text-blue-400',
    bg: 'bg-blue-500/10 border-blue-500/20',
    dot: 'bg-blue-500',
  },
  observation: {
    icon: Eye,
    label: 'Observation',
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/10 border-emerald-500/20',
    dot: 'bg-emerald-500',
  },
}

export default function AgentTrace({ steps = defaultSteps, title = 'Fix failing auth tests' }: AgentTraceProps) {
  const [expanded, setExpanded] = useState<number[]>([0, 2])

  const toggle = (i: number) =>
    setExpanded((prev) => (prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]))

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-zinc-800 bg-zinc-900">
        <div className="flex items-center gap-2.5">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse-dot" />
          <span className="text-sm font-medium text-zinc-200">{title}</span>
        </div>
        <span className="text-xs font-mono text-zinc-500">{steps.length} steps</span>
      </div>

      {/* Steps */}
      <div className="divide-y divide-zinc-800/60">
        {steps.map((step, i) => {
          const cfg = stepConfig[step.type]
          const Icon = cfg.icon
          const isOpen = expanded.includes(i)

          return (
            <button
              key={i}
              className="w-full text-left px-5 py-3.5 hover:bg-zinc-800/30 transition-colors duration-150"
              onClick={() => toggle(i)}
            >
              <div className="flex items-start gap-3">
                <div className={`mt-0.5 flex-shrink-0 w-5 h-5 rounded flex items-center justify-center border ${cfg.bg}`}>
                  <Icon size={11} className={cfg.color} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className={`text-xs font-medium uppercase tracking-wider ${cfg.color}`}>
                      {cfg.label}
                    </span>
                    {step.tool && (
                      <span className="text-xs font-mono text-zinc-500 bg-zinc-800 px-1.5 py-0.5 rounded">
                        {step.tool}
                      </span>
                    )}
                    {step.duration && (
                      <span className="text-xs font-mono text-zinc-600 ml-auto">
                        {step.duration}ms
                      </span>
                    )}
                  </div>
                  <p className={`text-sm font-mono text-zinc-300 leading-relaxed transition-all duration-200 ${isOpen ? '' : 'line-clamp-1'}`}>
                    {step.content}
                  </p>
                </div>
                <ChevronDown
                  size={14}
                  className={`flex-shrink-0 text-zinc-600 mt-1 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                />
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
