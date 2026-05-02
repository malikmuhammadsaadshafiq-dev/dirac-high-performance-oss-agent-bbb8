'use client'
import { useState } from 'react'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import BenchmarkChart from '@/components/BenchmarkChart'
import { ExternalLink } from 'lucide-react'

type Metric = 'terminalbench' | 'swebench' | 'humaneval'

const TABS: { id: Metric; label: string; desc: string }[] = [
  { id: 'terminalbench', label: 'TerminalBench', desc: 'Real-world terminal task completion. Bash, git, pytest, file ops.' },
  { id: 'swebench', label: 'SWE-bench', desc: 'Resolving real GitHub issues from open-source Python repos.' },
  { id: 'humaneval', label: 'HumanEval', desc: 'Code generation from docstring — 164 hand-crafted problems.' },
]

const TABLE = [
  { agent: 'Dirac 0.4', terminalbench: 65.2, swebench: 54.3, humaneval: 87.3, oss: true, cost: '$0.0031' },
  { agent: 'Claude Opus 4', terminalbench: 58.7, swebench: 72.1, humaneval: 92.4, oss: false, cost: '$0.1200' },
  { agent: 'GPT-4o Agent', terminalbench: 47.8, swebench: 48.6, humaneval: 89.1, oss: false, cost: '$0.0850' },
  { agent: 'Gemini 2.0', terminalbench: 43.1, swebench: 41.2, humaneval: 84.7, oss: false, cost: '$0.0420' },
  { agent: 'Devin v2', terminalbench: 39.4, swebench: 53.7, humaneval: 81.3, oss: false, cost: '$0.3500' },
  { agent: 'OpenHands 0.9', terminalbench: 34.8, swebench: 38.9, humaneval: 78.1, oss: true, cost: '$0.0000' },
]

function ScoreCell({ score, best }: { score: number; best: number }) {
  const pct = (score / best) * 100
  return (
    <td className="px-5 py-4">
      <div className="flex items-center gap-3">
        <span className="font-mono text-sm text-zinc-200 w-10 text-right">{score.toFixed(1)}</span>
        <div className="flex-1 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-500/70 rounded-full"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    </td>
  )
}

export default function BenchmarksPage() {
  const [activeTab, setActiveTab] = useState<Metric>('terminalbench')
  const bestScores = {
    terminalbench: Math.max(...TABLE.map((r) => r.terminalbench)),
    swebench: Math.max(...TABLE.map((r) => r.swebench)),
    humaneval: Math.max(...TABLE.map((r) => r.humaneval)),
  }

  return (
    <>
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-28 pb-16">

        {/* Header */}
        <div className="mb-14">
          <p className="text-xs font-mono text-blue-400 uppercase tracking-widest mb-4">Benchmarks</p>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-zinc-50 mb-5">
            Numbers that matter.
          </h1>
          <p className="text-base text-zinc-400 leading-relaxed max-w-[58ch]">
            All benchmarks run on identical hardware with identical prompts. No cherry-picking. Methodology published and reproducible.
          </p>
          <a
            href="https://github.com/dirac-agent/dirac/tree/main/evals"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 mt-4 text-sm text-blue-400 hover:text-blue-300 transition-colors"
          >
            Reproduce results <ExternalLink size={12} />
          </a>
        </div>

        {/* Tab chart */}
        <div className="border border-zinc-800 rounded-2xl overflow-hidden mb-12">
          <div className="flex border-b border-zinc-800 bg-zinc-900">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`flex-1 px-5 py-4 text-sm font-medium text-left transition-colors duration-150 ${
                  activeTab === t.id
                    ? 'text-zinc-50 bg-zinc-800/60 border-b-2 border-blue-500'
                    : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="p-6 bg-zinc-950">
            <p className="text-xs text-zinc-500 mb-6">{TABS.find((t) => t.id === activeTab)?.desc}</p>
            <BenchmarkChart metric={activeTab} />
          </div>
        </div>

        {/* Comparison table */}
        <h2 className="text-xl font-semibold text-zinc-100 mb-6 tracking-tight">Full comparison</h2>
        <div className="rounded-2xl border border-zinc-800 overflow-x-auto">
          <table className="w-full min-w-[640px]">
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-900">
                <th className="px-5 py-3.5 text-left text-xs font-semibold text-zinc-400 uppercase tracking-wider">Agent</th>
                <th className="px-5 py-3.5 text-left text-xs font-semibold text-zinc-400 uppercase tracking-wider">TerminalBench</th>
                <th className="px-5 py-3.5 text-left text-xs font-semibold text-zinc-400 uppercase tracking-wider">SWE-bench</th>
                <th className="px-5 py-3.5 text-left text-xs font-semibold text-zinc-400 uppercase tracking-wider">HumanEval</th>
                <th className="px-5 py-3.5 text-left text-xs font-semibold text-zinc-400 uppercase tracking-wider">Cost/task</th>
                <th className="px-5 py-3.5 text-left text-xs font-semibold text-zinc-400 uppercase tracking-wider">OSS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {TABLE.map((row) => (
                <tr
                  key={row.agent}
                  className={`transition-colors ${row.agent === 'Dirac 0.4' ? 'bg-blue-500/5' : 'hover:bg-zinc-900/40'}`}
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-zinc-100">{row.agent}</span>
                      {row.agent === 'Dirac 0.4' && (
                        <span className="text-xs bg-blue-500/20 text-blue-400 border border-blue-500/30 px-1.5 py-0.5 rounded font-mono">you</span>
                      )}
                    </div>
                  </td>
                  <ScoreCell score={row.terminalbench} best={bestScores.terminalbench} />
                  <ScoreCell score={row.swebench} best={bestScores.swebench} />
                  <ScoreCell score={row.humaneval} best={bestScores.humaneval} />
                  <td className="px-5 py-4 font-mono text-sm text-zinc-400">{row.cost}</td>
                  <td className="px-5 py-4">
                    {row.oss ? (
                      <span className="text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded">Yes</span>
                    ) : (
                      <span className="text-xs text-zinc-500 bg-zinc-800 px-2 py-0.5 rounded">No</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-xs text-zinc-600 font-mono">
          All scores are pass@1. Evaluated 2025-04-28 on Ubuntu 22.04. Full config at github.com/dirac-agent/dirac/evals.
        </p>
      </main>
      <Footer />
    </>
  )
}
