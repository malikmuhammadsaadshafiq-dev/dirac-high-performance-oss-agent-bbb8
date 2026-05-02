import type { Metadata } from 'next'
import { Space_Grotesk } from 'next/font/google'
import './globals.css'

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
  weight: ['300', '400', '500', '600', '700'],
})

export const metadata: Metadata = {
  title: 'Dirac — High-Performance OSS Agent',
  description: 'Dirac scores 65.2% on TerminalBench, outperforming every closed-source agent. Open-source, composable, runs anywhere.',
  keywords: ['AI agent', 'terminal', 'open source', 'benchmark', 'developer tools'],
  openGraph: {
    title: 'Dirac — High-Performance OSS Agent',
    description: 'Dirac scores 65.2% on TerminalBench. Open-source AI agent that actually runs your terminal.',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={spaceGrotesk.variable}>
      <body className="font-sans bg-zinc-950 text-zinc-50 antialiased">
        {children}
      </body>
    </html>
  )
}
