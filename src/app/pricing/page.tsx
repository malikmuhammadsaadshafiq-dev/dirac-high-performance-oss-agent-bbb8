import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import WaitlistForm from '@/components/WaitlistForm'
import { CheckCircle, Minus } from 'lucide-react'

const OSS_FEATURES = [
  'Unlimited local runs',
  'All built-in tools (bash, git, search, HTTP)',
  'Custom tool registration',
  'Full tracing + replay',
  'Apache 2.0 — use commercially',
  'Self-hosted server mode',
  'Community Discord support',
]

const HOSTED_FEATURES = [
  'Everything in OSS',
  'Managed sandbox infrastructure',
  'Persistent team workspaces',
  'SSO / SAML / OIDC',
  'SLA: 99.9% uptime guarantee',
  'Audit log + compliance exports',
  'Priority Slack support',
  'Shared agent library',
]

const FAQ = [
  {
    q: 'Is the OSS version really unlimited?',
    a: 'Yes. No rate limits, no feature gating, no usage caps. You pay for the LLM API calls directly — Dirac adds zero overhead.',
  },
  {
    q: 'What is the hosted tier for?',
    a: 'Teams that want managed infrastructure, SLA guarantees, SSO, and audit logging without running their own Kubernetes cluster.',
  },
  {
    q: 'Can I self-host the server and still get support?',
    a: 'Community support is free. If you need a support contract for self-hosted deployments, contact us for enterprise pricing.',
  },
  {
    q: 'When does the hosted tier launch?',
    a: 'Q3 2025. Join the waitlist for early access and pricing details before public launch.',
  },
  {
    q: 'Which LLM providers does Dirac support?',
    a: 'Claude (Anthropic), GPT-4o (OpenAI), Gemini (Google), Mistral, and any OpenAI-compatible API endpoint including local models via Ollama.',
  },
]

export default function PricingPage() {
  return (
    <>
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-28 pb-16">

        {/* Header */}
        <div className="text-center mb-16 max-w-2xl mx-auto">
          <p className="text-xs font-mono text-blue-400 uppercase tracking-widest mb-4">Pricing</p>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-zinc-50 mb-4">
            Free to run. Simple to scale.
          </h1>
          <p className="text-base text-zinc-400 leading-relaxed">
            Dirac is open-source and Apache 2.0 licensed. Run it yourself forever, or join the waitlist for managed hosting.
          </p>
        </div>

        {/* Plans */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto mb-24">

          {/* OSS */}
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-8 flex flex-col">
            <div className="mb-6">
              <p className="text-xs font-mono text-zinc-500 uppercase tracking-widest mb-2">Open Source</p>
              <div className="flex items-end gap-2 mb-1">
                <span className="text-5xl font-bold tracking-tight text-zinc-50">$0</span>
                <span className="text-zinc-500 mb-2 text-sm">forever</span>
              </div>
              <p className="text-sm text-zinc-500">You bring the API keys. That is it.</p>
            </div>

            <ul className="flex flex-col gap-3 mb-8 flex-1">
              {OSS_FEATURES.map((f) => (
                <li key={f} className="flex items-start gap-2.5 text-sm text-zinc-300">
                  <CheckCircle size={15} className="text-emerald-400 flex-shrink-0 mt-0.5" />
                  {f}
                </li>
              ))}
            </ul>

            <div className="flex flex-col gap-3">
              <a
                href="https://github.com/dirac-agent/dirac"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 px-5 py-3 border border-zinc-700 hover:border-zinc-500 text-zinc-100 text-sm font-medium rounded-xl transition-all duration-150 active:scale-[0.98]"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                  <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
                </svg>
                View on GitHub
              </a>
              <a
                href="/docs"
                className="flex items-center justify-center px-5 py-2.5 text-sm text-zinc-500 hover:text-zinc-300 transition-colors"
              >
                Read the docs
              </a>
            </div>
          </div>

          {/* Hosted */}
          <div className="rounded-2xl border border-blue-500/40 bg-blue-500/5 p-8 flex flex-col relative overflow-hidden">
            <div className="absolute top-5 right-5">
              <span className="text-xs bg-blue-500/20 text-blue-400 border border-blue-500/30 px-2.5 py-1 rounded-full font-mono">
                Q3 2025
              </span>
            </div>

            <div className="mb-6">
              <p className="text-xs font-mono text-blue-400 uppercase tracking-widest mb-2">Hosted</p>
              <div className="flex items-end gap-2 mb-1">
                <span className="text-5xl font-bold tracking-tight text-zinc-50">TBD</span>
              </div>
              <p className="text-sm text-zinc-500">Per seat / month. Join waitlist for early pricing.</p>
            </div>

            <ul className="flex flex-col gap-3 mb-8 flex-1">
              {HOSTED_FEATURES.map((f) => (
                <li key={f} className="flex items-start gap-2.5 text-sm text-zinc-300">
                  <CheckCircle size={15} className="text-blue-400 flex-shrink-0 mt-0.5" />
                  {f}
                </li>
              ))}
            </ul>

            <WaitlistForm />
          </div>
        </div>

        {/* Feature comparison */}
        <div className="max-w-3xl mx-auto mb-24">
          <h2 className="text-xl font-semibold text-zinc-100 tracking-tight mb-6">Full feature comparison</h2>
          <div className="rounded-2xl border border-zinc-800 overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-zinc-800 bg-zinc-900">
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-zinc-400 uppercase tracking-wider">Feature</th>
                  <th className="px-6 py-3.5 text-center text-xs font-semibold text-zinc-400 uppercase tracking-wider">OSS</th>
                  <th className="px-6 py-3.5 text-center text-xs font-semibold text-blue-400 uppercase tracking-wider">Hosted</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60">
                {[
                  { feature: 'All built-in tools', oss: true, hosted: true },
                  { feature: 'Custom tool API', oss: true, hosted: true },
                  { feature: 'Full tracing + replay', oss: true, hosted: true },
                  { feature: 'Commercial use', oss: true, hosted: true },
                  { feature: 'Managed sandbox', oss: false, hosted: true },
                  { feature: 'Team workspaces', oss: false, hosted: true },
                  { feature: 'SSO / SAML', oss: false, hosted: true },
                  { feature: 'SLA guarantee', oss: false, hosted: true },
                  { feature: 'Audit logs', oss: false, hosted: true },
                  { feature: 'Priority support', oss: false, hosted: true },
                ].map((row) => (
                  <tr key={row.feature} className="hover:bg-zinc-900/30 transition-colors">
                    <td className="px-6 py-3.5 text-sm text-zinc-300">{row.feature}</td>
                    <td className="px-6 py-3.5 text-center">
                      {row.oss
                        ? <CheckCircle size={16} className="text-emerald-400 mx-auto" />
                        : <Minus size={16} className="text-zinc-700 mx-auto" />}
                    </td>
                    <td className="px-6 py-3.5 text-center">
                      {row.hosted
                        ? <CheckCircle size={16} className="text-blue-400 mx-auto" />
                        : <Minus size={16} className="text-zinc-700 mx-auto" />}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* FAQ */}
        <div className="max-w-3xl mx-auto">
          <h2 className="text-xl font-semibold text-zinc-100 tracking-tight mb-8">Questions</h2>
          <div className="flex flex-col divide-y divide-zinc-800">
            {FAQ.map((item) => (
              <div key={item.q} className="py-6">
                <h3 className="text-sm font-semibold text-zinc-100 mb-2">{item.q}</h3>
                <p className="text-sm text-zinc-500 leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
