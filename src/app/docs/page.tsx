import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import CodeBlock from '@/components/CodeBlock'
import Link from 'next/link'
import { ChevronRight } from 'lucide-react'

const NAV = [
  { id: 'install', label: 'Installation' },
  { id: 'quickstart', label: 'Quickstart' },
  { id: 'tools', label: 'Tool API' },
  { id: 'config', label: 'Configuration' },
  { id: 'tracing', label: 'Tracing' },
  { id: 'deploy', label: 'Self-hosting' },
]

const INSTALL_CODE = `pip install dirac

# With uv (recommended)
uv add dirac

# Verify
dirac --version
# dirac 0.4.1`

const QUICKSTART_CODE = `import dirac

agent = dirac.Agent(
    model="claude-opus-4",    # or "gpt-4o", "local/mistral"
    tools=dirac.defaults(),   # bash, read_file, write_file, git
)

result = agent.run("fix the failing auth tests")
print(result.summary)
print(result.diff)`

const TOOL_CODE = `import dirac
from dirac.tools import Tool

def my_linter(path: str) -> str:
    """Run ruff on a file and return results."""
    import subprocess
    return subprocess.check_output(["ruff", "check", path]).decode()

agent = dirac.Agent(
    tools=[
        *dirac.defaults(),
        Tool(fn=my_linter, name="lint", description="Run ruff linter"),
    ]
)

agent.run("lint all Python files and fix reported issues")`

const CONFIG_CODE = `# .dirac.toml
[agent]
model = "claude-opus-4"
max_steps = 40
parallel_tools = true

[sandbox]
network = false          # no outbound internet
write_allowed = true     # allow filesystem writes
timeout_seconds = 120

[logging]
level = "info"
trace_output = ".dirac/traces/"   # save JSON traces`

export default function DocsPage() {
  return (
    <>
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-28 pb-16 grid grid-cols-1 lg:grid-cols-[220px_1fr] gap-16">

        {/* Sidebar */}
        <aside className="hidden lg:block">
          <nav className="sticky top-24">
            <p className="text-xs font-semibold text-zinc-500 uppercase tracking-widest mb-4">On this page</p>
            <ul className="flex flex-col gap-1">
              {NAV.map((n) => (
                <li key={n.id}>
                  <a
                    href={`#${n.id}`}
                    className="flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-200 py-1.5 transition-colors"
                  >
                    <ChevronRight size={12} className="text-zinc-700" />
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        {/* Content */}
        <main className="min-w-0">
          <p className="text-xs font-mono text-blue-400 uppercase tracking-widest mb-4">Documentation</p>
          <h1 className="text-4xl font-bold tracking-tight text-zinc-50 mb-4">Getting started</h1>
          <p className="text-base text-zinc-400 leading-relaxed max-w-[60ch] mb-14">
            Dirac is a composable, open-source AI agent for terminal tasks. No account required.
            Apache 2.0 licensed.
          </p>

          {/* Install */}
          <section id="install" className="mb-14 scroll-mt-24">
            <h2 className="text-2xl font-bold tracking-tight text-zinc-100 mb-2">Installation</h2>
            <p className="text-sm text-zinc-500 mb-5">Requires Python 3.10+. Works on Linux, macOS, and WSL2.</p>
            <CodeBlock code={INSTALL_CODE} language="bash" filename="terminal" />
          </section>

          <div className="border-t border-zinc-800 my-10" />

          {/* Quickstart */}
          <section id="quickstart" className="mb-14 scroll-mt-24">
            <h2 className="text-2xl font-bold tracking-tight text-zinc-100 mb-2">Quickstart</h2>
            <p className="text-sm text-zinc-500 mb-5">
              Set your API key and run your first agent. The agent will automatically detect your
              repository structure.
            </p>
            <div className="mb-5 rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
              <p className="text-xs font-mono text-zinc-500 mb-2">Set your LLM key:</p>
              <pre className="font-mono text-sm text-zinc-300">
                <code>export ANTHROPIC_API_KEY=sk-ant-...</code>
              </pre>
            </div>
            <CodeBlock code={QUICKSTART_CODE} language="python" filename="run_agent.py" />
          </section>

          <div className="border-t border-zinc-800 my-10" />

          {/* Tool API */}
          <section id="tools" className="mb-14 scroll-mt-24">
            <h2 className="text-2xl font-bold tracking-tight text-zinc-100 mb-2">Tool API</h2>
            <p className="text-sm text-zinc-500 mb-5">
              Register custom tools in four lines. Dirac handles batching, retrying, logging, and
              schema generation automatically.
            </p>
            <CodeBlock code={TOOL_CODE} language="python" filename="custom_tool.py" />
            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { name: 'bash', desc: 'Execute shell commands in the sandbox.' },
                { name: 'read_file', desc: 'Read file contents with line ranges.' },
                { name: 'write_file', desc: 'Write or patch files atomically.' },
                { name: 'git', desc: 'diff, log, blame, commit, branch.' },
                { name: 'search', desc: 'Grep, ripgrep, and AST-level search.' },
                { name: 'http', desc: 'Outbound HTTP (opt-in, sandboxed).' },
              ].map((t) => (
                <div key={t.name} className="border border-zinc-800 rounded-xl p-4">
                  <code className="text-sm font-mono text-blue-400">{t.name}</code>
                  <p className="text-xs text-zinc-500 mt-1">{t.desc}</p>
                </div>
              ))}
            </div>
          </section>

          <div className="border-t border-zinc-800 my-10" />

          {/* Config */}
          <section id="config" className="mb-14 scroll-mt-24">
            <h2 className="text-2xl font-bold tracking-tight text-zinc-100 mb-2">Configuration</h2>
            <p className="text-sm text-zinc-500 mb-5">
              Drop a <code className="font-mono text-zinc-300">.dirac.toml</code> at the root of
              your repository to configure defaults.
            </p>
            <CodeBlock code={CONFIG_CODE} language="toml" filename=".dirac.toml" />
          </section>

          <div className="border-t border-zinc-800 my-10" />

          {/* Tracing */}
          <section id="tracing" className="mb-14 scroll-mt-24">
            <h2 className="text-2xl font-bold tracking-tight text-zinc-100 mb-2">Tracing</h2>
            <p className="text-sm text-zinc-500 leading-relaxed max-w-[58ch]">
              Every run serialises the full thought → tool → observation chain to JSON. Traces are
              stored in <code className="font-mono text-zinc-300">.dirac/traces/</code> by default
              and can be replayed with <code className="font-mono text-zinc-300">dirac replay</code>.
            </p>
          </section>

          <div className="border-t border-zinc-800 my-10" />

          {/* Deploy */}
          <section id="deploy" className="mb-14 scroll-mt-24">
            <h2 className="text-2xl font-bold tracking-tight text-zinc-100 mb-2">Self-hosting</h2>
            <p className="text-sm text-zinc-500 leading-relaxed max-w-[58ch] mb-5">
              Run the Dirac server for your team. Docker image available. Supports OIDC SSO,
              audit logging, and webhook integrations.
            </p>
            <CodeBlock code={`docker run -p 8080:8080 diracagent/dirac-server:latest`} language="bash" />
            <p className="mt-4 text-sm text-zinc-500">
              See the{' '}
              <Link href="https://github.com/dirac-agent/dirac/blob/main/docs/self-hosting.md" className="text-blue-400 hover:underline">
                full self-hosting guide
              </Link>
              {' '}for Kubernetes manifests and Helm charts.
            </p>
          </section>
        </main>
      </div>
      <Footer />
    </>
  )
}
