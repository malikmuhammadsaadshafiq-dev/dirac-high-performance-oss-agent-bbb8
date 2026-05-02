import Link from 'next/link'
import { Terminal } from 'lucide-react'

const cols = [
  {
    title: 'Product',
    links: [
      { href: '/benchmarks', label: 'Benchmarks' },
      { href: '/playground', label: 'Playground' },
      { href: '/pricing', label: 'Pricing' },
      { href: '/blog', label: 'Release Notes' },
    ],
  },
  {
    title: 'Docs',
    links: [
      { href: '/docs', label: 'Quickstart' },
      { href: '/docs#tools', label: 'Tool API' },
      { href: '/docs#config', label: 'Configuration' },
      { href: '/docs#deploy', label: 'Self-hosting' },
    ],
  },
  {
    title: 'Community',
    links: [
      { href: 'https://github.com/dirac-agent/dirac', label: 'GitHub' },
      { href: 'https://discord.gg/dirac', label: 'Discord' },
      { href: 'https://twitter.com/diracagent', label: 'Twitter' },
      { href: 'mailto:team@diracagent.dev', label: 'Contact' },
    ],
  },
]

export default function Footer() {
  return (
    <footer className="border-t border-zinc-800 bg-zinc-950 mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          <div>
            <Link href="/" className="flex items-center gap-2 mb-4">
              <span className="w-7 h-7 rounded bg-blue-500 flex items-center justify-center">
                <Terminal size={14} className="text-white" strokeWidth={2.5} />
              </span>
              <span className="font-semibold text-zinc-50">dirac</span>
            </Link>
            <p className="text-sm text-zinc-500 leading-relaxed max-w-[28ch]">
              Open-source AI agent that runs real terminal tasks. No wrappers. No excuses.
            </p>
            <div className="mt-5 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse-dot" />
              <span className="text-xs text-zinc-500 font-mono">v0.4.1 — stable</span>
            </div>
          </div>

          {cols.map((col) => (
            <div key={col.title}>
              <h3 className="text-xs font-semibold text-zinc-400 tracking-widest uppercase mb-4">
                {col.title}
              </h3>
              <ul className="flex flex-col gap-2.5">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="text-sm text-zinc-500 hover:text-zinc-200 transition-colors duration-150"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-16 pt-8 border-t border-zinc-800/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <p className="text-xs text-zinc-600 font-mono">
            Apache 2.0 licensed. Built in the open.
          </p>
          <p className="text-xs text-zinc-600">
            &copy; 2025 Dirac Labs, Inc.
          </p>
        </div>
      </div>
    </footer>
  )
}
