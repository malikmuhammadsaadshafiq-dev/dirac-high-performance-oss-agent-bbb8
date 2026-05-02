import dynamic from 'next/dynamic'
import Link from 'next/link'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import AgentTrace from '@/components/AgentTrace'
import GitHubStarBadge from '@/components/GitHubStarBadge'
import { ArrowRight, Terminal, Zap, Shield, Code2, GitBranch, Clock } from 'lucide-react'

const TerminalDemo = dynamic(() => import('@/components/TerminalDemo'), { ssr: false })
const BenchmarkChart = dynamic(() => import('@/components/BenchmarkChart'), { ssr: false })

const STATS = [
  { value: '65.2%', label: 'TerminalBench score', note: 'vs 47.8% GPT-4o Agent' },
  { value: '87.3%', label: 'HumanEval pass rate', note: '3rd overall, #1 OSS' },
  { value: '8.3s', label: 'Avg task completion', note: 'on auth bug benchmark' },
]

const FEATURES = [
  {
    icon: Terminal,
    title: 'Runs real shell commands',
    body: 'Dirac executes bash, runs test suites, reads files, patches code — it does not simulate. Every action produces verifiable output.',
  },
  {
    icon: Zap,
    title: 'Parallelises tool calls',
    body: 'Multiple hypotheses run simultaneously. When the first observation rules one out, Dirac cancels the others and pivots in milliseconds.',
  },
  {
    icon: GitBranch,
    title: 'Repo-aware from the start',
    body: 'Indexes your git history, dependency graph, and test results before acting. No generic LLM guessing from a blank context.',
  },
  {
    icon: Shield,
    title: 'Sandboxed by default',
    body: 'Every run spins an isolated container. Network access, filesystem writes, and process execution are opt-in, not opt-out.',
  },
  {
    icon: Code2,
    title: 'Composable tool API',
    body: 'Register custom tools in four lines of Python. Dirac treats them identically to built-ins — batching, retrying, logging included.',
  },
  {
    icon: Clock,
    title: 'Deterministic replays',
    body: 'Every agent run serialises thought → tool → observation to JSON. Replay any session exactly, diff agent versions, export for fine-tuning.',
  },
]

const INSTALL_CODE = `pip install dirac

# or with uv
uv add dirac`

const RUN_CODE = `dirac run "fix the failing auth tests"
dirac run "add pagination to /api/posts endpoint"
dirac run "write unit tests for utils/parser.py"`

export default function HomePage() {
  return (
    <>
      <Navbar />

      {/* ── HERO ─────────────────────────────────────────────────────── */}
      <section className="relative min-h-[100dvh] flex items-center bg-zinc-950 overflow-hidden">
        {/* Background grid */}
        <div className="absolute inset-0 bg-grid-zinc opacity-40 pointer-events-none" />
        {/* Gradient fade top-right */}
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-blue-500/5 rounded-full blur-[120px] pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 w-full pt-24 pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-[55fr_45fr] gap-12 lg:gap-16 items-center">

            {/* Left */}
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-blue-500/30 bg-blue-500/10 text-blue-400 text-xs font-mono mb-8">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse-dot" />
                v0.4.1 released — TerminalBench #1 OSS
              </div>

              <h1 className="text-4xl md:text-6xl font-bold tracking-tighter leading-none text-zinc-50 mb-6">
                The AI agent that<br />
                <span className="text-blue-400">ships working code.</span>
              </h1>

              <p className="text-base md:text-lg text-zinc-400 leading-relaxed max-w-[52ch] mb-4">
                Dirac scores <span className="font-mono font-semibold text-zinc-200">65.2%</span> on TerminalBench — 17 points above GPT-4o Agent. Open-source, composable, runs in your CI or locally in 30 seconds.
              </p>

              <div className="flex flex-wrap items-center gap-3 mb-10">
                <div className="flex items-center gap-2 bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-2.5 font-mono text-sm text-zinc-200">
                  <span className="text-zinc-500">$</span>
                  <span>pip install dirac</span>
                </div>
                <GitHubStarBadge />
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <Link
                  href="/playground"
                  className="inline-flex items-center gap-2 px-5 py-3 bg-blue-500 hover:bg-blue-400 text-white text-sm font-semibold rounded-xl transition-colors duration-150 active:scale-[0.98]"
                >
                  Try in browser <ArrowRight size={16} />
                </Link>
                <Link
                  href="/benchmarks"
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm text-zinc-300 hover:text-zinc-100 border border-zinc-700 hover:border-zinc-500 rounded-xl transition-all duration-150 active:scale-[0.98]"
                >
                  View benchmarks
                </Link>
              </div>
            </div>

            {/* Right: terminal */}
            <div className="w-full" style={{ animationDelay: '200ms' }}>
              <TerminalDemo />
            </div>
          </div>
        </div>
      </section>

      {/* ── STATS BAR ────────────────────────────────────────────────── */}
      <section className="border-y border-zinc-800 bg-zinc-900/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-zinc-800">
            {STATS.map((s) => (
              <div key={s.label} className="px-8 py-10">
                <div className="font-mono text-4xl font-bold text-zinc-50 tracking-tight mb-1">
                  {s.value}
                </div>
                <div className="text-sm font-medium text-zinc-300 mb-1">{s.label}</div>
                <div className="text-xs text-zinc-500">{s.note}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── BENCHMARK PREVIEW ────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-24">
        <div className="grid grid-cols-1 lg:grid-cols-[40fr_60fr] gap-12 items-start">
          <div>
            <p className="text-xs font-mono text-blue-400 uppercase tracking-widest mb-4">Performance</p>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-zinc-50 leading-tight mb-5">
              Faster than closed-source.<br />Cheaper than all of them.
            </h2>
            <p className="text-base text-zinc-400 leading-relaxed max-w-[46ch] mb-8">
              TerminalBench measures real-world task completion — not toy coding puzzles. Dirac uses parallelised tool calls and repo-aware context to stay ahead.
            </p>
            <Link
              href="/benchmarks"
              className="inline-flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300 font-medium transition-colors"
            >
              Full methodology and numbers <ArrowRight size={14} />
            </Link>
          </div>

          <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6">
            <p className="text-xs font-mono text-zinc-500 mb-4 uppercase tracking-wider">TerminalBench — pass@1</p>
            <BenchmarkChart metric="terminalbench" />
          </div>
        </div>
      </section>

      {/* ── AGENT TRACE ──────────────────────────────────────────────── */}
      <section className="border-t border-zinc-800 bg-zinc-900/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-24">
          <div className="grid grid-cols-1 lg:grid-cols-[60fr_40fr] gap-12 items-start">
            <AgentTrace />
            <div>
              <p className="text-xs font-mono text-blue-400 uppercase tracking-widest mb-4">Transparency</p>
              <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-zinc-50 leading-tight mb-5">
                Every decision is auditable.
              </h2>
              <p className="text-base text-zinc-400 leading-relaxed max-w-[44ch] mb-6">
                Dirac logs every thought, every tool call, every observation. No black box. Export the full trace to JSON, replay it exactly, or diff two agent versions.
              </p>
              <Link href="/docs#tracing" className="inline-flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300 font-medium transition-colors">
                Tracing docs <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── FEATURES ─────────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-24">
        <div className="mb-14">
          <p className="text-xs font-mono text-blue-400 uppercase tracking-widest mb-4">Capabilities</p>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-zinc-50">
            Built for production, not demos.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-zinc-800 rounded-2xl overflow-hidden border border-zinc-800">
          {FEATURES.map((f) => {
            const Icon = f.icon
            return (
              <div key={f.title} className="bg-zinc-950 p-8 hover:bg-zinc-900/60 transition-colors duration-200">
                <div className="w-9 h-9 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center mb-5">
                  <Icon size={16} className="text-blue-400" strokeWidth={1.5} />
                </div>
                <h3 className="text-base font-semibold text-zinc-100 mb-2">{f.title}</h3>
                <p className="text-sm text-zinc-500 leading-relaxed">{f.body}</p>
              </div>
            )
          })}
        </div>
      </section>

      {/* ── INSTALL ──────────────────────────────────────────────────── */}
      <section className="border-t border-zinc-800 bg-zinc-900/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-24">
          <div className="grid grid-cols-1 lg:grid-cols-[45fr_55fr] gap-12 items-start">
            <div>
              <p className="text-xs font-mono text-blue-400 uppercase tracking-widest mb-4">Get started</p>
              <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-zinc-50 leading-tight mb-5">
                Running in under 30 seconds.
              </h2>
              <p className="text-base text-zinc-400 leading-relaxed max-w-[44ch] mb-8">
                No account required. Apache 2.0 licensed. Works with any LLM backend — local or hosted.
              </p>
              <Link href="/docs" className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-zinc-100 border border-zinc-700 hover:border-zinc-500 hover:bg-zinc-800 rounded-xl transition-all duration-150 active:scale-[0.98]">
                Full docs <ArrowRight size={14} />
              </Link>
            </div>

            <div className="flex flex-col gap-4">
              <div className="rounded-xl overflow-hidden border border-zinc-800 bg-zinc-900">
                <div className="px-4 h-9 flex items-center border-b border-zinc-800">
                  <span className="text-xs font-mono text-zinc-500">Install</span>
                </div>
                <pre className="p-5 font-mono text-sm text-zinc-300 leading-relaxed overflow-x-auto">
                  <code>{INSTALL_CODE}</code>
                </pre>
              </div>
              <div className="rounded-xl overflow-hidden border border-zinc-800 bg-zinc-900">
                <div className="px-4 h-9 flex items-center border-b border-zinc-800">
                  <span className="text-xs font-mono text-zinc-500">Usage</span>
                </div>
                <pre className="p-5 font-mono text-sm text-zinc-300 leading-relaxed overflow-x-auto">
                  <code>{RUN_CODE}</code>
                </pre>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── PRICING CTA ──────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-24">
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-10 md:p-16 grid grid-cols-1 md:grid-cols-[60fr_40fr] gap-10 items-center">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-zinc-50 leading-tight mb-4">
              Free forever for individuals.<br />
              <span className="text-zinc-400">Hosted tier for teams.</span>
            </h2>
            <p className="text-base text-zinc-400 leading-relaxed max-w-[52ch]">
              Run Dirac yourself with zero restrictions. When your team needs managed infrastructure, SLA guarantees, and SSO — join the hosted waitlist.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <Link
              href="/pricing"
              className="flex items-center justify-center gap-2 px-5 py-3 bg-blue-500 hover:bg-blue-400 text-white text-sm font-semibold rounded-xl transition-colors duration-150 active:scale-[0.98]"
            >
              View pricing <ArrowRight size={16} />
            </Link>
            <Link
              href="/docs"
              className="flex items-center justify-center gap-2 px-5 py-3 text-sm text-zinc-300 hover:text-zinc-100 border border-zinc-700 hover:border-zinc-500 rounded-xl transition-all duration-150 active:scale-[0.98]"
            >
              Self-host guide
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </>
  )
}
