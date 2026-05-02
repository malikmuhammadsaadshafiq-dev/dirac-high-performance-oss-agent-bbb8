import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

const POSTS = [
  {
    slug: 'v0-4-terminalbench',
    date: '2025-04-28',
    tag: 'Release',
    title: 'Dirac 0.4: 65.2% on TerminalBench, parallel tool calls, new sandboxing',
    excerpt: 'Our biggest release yet. Dirac now parallelises tool calls across hypotheses, ships a fully redesigned sandbox with opt-in network access, and tops the TerminalBench leaderboard among open-source agents.',
    readTime: '6 min',
    author: { name: 'Ryo Inoue', avatar: 'https://picsum.photos/seed/ryo_inoue/80/80' },
  },
  {
    slug: 'terminalbench-explained',
    date: '2025-04-14',
    tag: 'Research',
    title: 'Why TerminalBench measures what actually matters',
    excerpt: 'HumanEval and SWE-bench test code generation and patch application. TerminalBench tests whether an agent can complete a real developer workflow end-to-end, including running tests, reading errors, and fixing the root cause.',
    readTime: '9 min',
    author: { name: 'Ariadne Kovac', avatar: 'https://picsum.photos/seed/ariadne_kovac/80/80' },
  },
  {
    slug: 'parallel-tool-calls',
    date: '2025-04-02',
    tag: 'Engineering',
    title: 'How we built speculative parallel tool execution',
    excerpt: 'When Dirac faces ambiguity, it spawns multiple tool calls simultaneously, each exploring a different hypothesis. This post explains the scheduler, the cancellation logic, and why it cut our average task time by 38%.',
    readTime: '12 min',
    author: { name: 'Matteo Bruni', avatar: 'https://picsum.photos/seed/matteo_bruni/80/80' },
  },
  {
    slug: 'v0-3-release',
    date: '2025-03-11',
    tag: 'Release',
    title: 'Dirac 0.3: Custom tools, TOML config, and the trace replay API',
    excerpt: 'Register custom tools in four lines. Configure everything from .dirac.toml. Replay any run deterministically with dirac replay. Plus: 41% faster on SWE-bench than 0.2.',
    readTime: '5 min',
    author: { name: 'Ryo Inoue', avatar: 'https://picsum.photos/seed/ryo_inoue2/80/80' },
  },
  {
    slug: 'repo-aware-context',
    date: '2025-02-24',
    tag: 'Engineering',
    title: 'Repo-aware context: how Dirac knows your codebase before it acts',
    excerpt: 'Before touching a single file, Dirac indexes your git history, dependency graph, and test results. This post explains the static analysis pipeline and why cold-start context compression is the key to reliable agentic behaviour.',
    readTime: '10 min',
    author: { name: 'Ariadne Kovac', avatar: 'https://picsum.photos/seed/ariadne_k2/80/80' },
  },
]

const TAG_COLORS: Record<string, string> = {
  Release: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  Research: 'bg-violet-500/10 text-violet-400 border-violet-500/20',
  Engineering: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
}

export default function BlogPage() {
  const [featured, ...rest] = POSTS

  return (
    <>
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-28 pb-16">
        <div className="mb-14">
          <p className="text-xs font-mono text-blue-400 uppercase tracking-widest mb-4">Blog</p>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-zinc-50 mb-4">
            Release notes & research.
          </h1>
        </div>

        {/* Featured post */}
        <Link
          href={`/blog/${featured.slug}`}
          className="block mb-12 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-8 md:p-10 hover:border-zinc-600 hover:bg-zinc-900 transition-all duration-200 group"
        >
          <div className="grid grid-cols-1 md:grid-cols-[60fr_40fr] gap-8 items-start">
            <div>
              <div className="flex items-center gap-3 mb-5">
                <span className={`text-xs px-2 py-0.5 rounded border ${TAG_COLORS[featured.tag]}`}>
                  {featured.tag}
                </span>
                <span className="text-xs font-mono text-zinc-600">{featured.date}</span>
                <span className="text-xs text-zinc-600">{featured.readTime} read</span>
              </div>
              <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-50 leading-snug mb-4 group-hover:text-blue-300 transition-colors">
                {featured.title}
              </h2>
              <p className="text-sm text-zinc-400 leading-relaxed max-w-[60ch] mb-6">
                {featured.excerpt}
              </p>
              <div className="flex items-center gap-2.5">
                <img
                  src={featured.author.avatar}
                  alt={featured.author.name}
                  width={28}
                  height={28}
                  className="rounded-full border border-zinc-700"
                />
                <span className="text-sm text-zinc-400">{featured.author.name}</span>
              </div>
            </div>
            <div className="flex items-center justify-center">
              <div className="w-full aspect-[4/3] rounded-xl bg-zinc-800 flex items-center justify-center">
                <div className="text-center">
                  <div className="font-mono text-5xl font-bold text-blue-400 mb-2">65.2%</div>
                  <div className="text-xs text-zinc-500 font-mono">TerminalBench</div>
                </div>
              </div>
            </div>
          </div>
        </Link>

        {/* Post grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {rest.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="flex flex-col border border-zinc-800 rounded-2xl p-7 hover:border-zinc-600 hover:bg-zinc-900/40 transition-all duration-200 group"
            >
              <div className="flex items-center gap-3 mb-4">
                <span className={`text-xs px-2 py-0.5 rounded border ${TAG_COLORS[post.tag]}`}>
                  {post.tag}
                </span>
                <span className="text-xs font-mono text-zinc-600">{post.date}</span>
              </div>
              <h2 className="text-lg font-semibold tracking-tight text-zinc-100 leading-snug mb-3 group-hover:text-blue-300 transition-colors flex-1">
                {post.title}
              </h2>
              <p className="text-sm text-zinc-500 leading-relaxed mb-5 line-clamp-2">{post.excerpt}</p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <img
                    src={post.author.avatar}
                    alt={post.author.name}
                    width={24}
                    height={24}
                    className="rounded-full border border-zinc-700"
                  />
                  <span className="text-xs text-zinc-500">{post.author.name}</span>
                </div>
                <span className="text-xs text-zinc-600">{post.readTime} read</span>
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-12 flex justify-center">
          <Link
            href="https://github.com/dirac-agent/dirac/releases"
            className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-zinc-100 border border-zinc-700 hover:border-zinc-500 px-5 py-3 rounded-xl transition-all duration-150"
          >
            All release notes on GitHub <ArrowRight size={14} />
          </Link>
        </div>
      </main>
      <Footer />
    </>
  )
}
