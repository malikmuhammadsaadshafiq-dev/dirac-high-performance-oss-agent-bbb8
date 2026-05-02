'use client'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts'

interface BenchmarkChartProps {
  metric: 'terminalbench' | 'swebench' | 'humaneval'
}

const DATA = {
  terminalbench: [
    { name: 'Dirac 0.4', score: 65.2, ours: true },
    { name: 'Claude Opus 4', score: 58.7, ours: false },
    { name: 'GPT-4o Agent', score: 47.8, ours: false },
    { name: 'Gemini 2.0', score: 43.1, ours: false },
    { name: 'Devin v2', score: 39.4, ours: false },
  ],
  swebench: [
    { name: 'Dirac 0.4', score: 54.3, ours: true },
    { name: 'Claude Opus 4', score: 72.1, ours: false },
    { name: 'GPT-4o Agent', score: 48.6, ours: false },
    { name: 'Gemini 2.0', score: 41.2, ours: false },
    { name: 'Devin v2', score: 53.7, ours: false },
  ],
  humaneval: [
    { name: 'Dirac 0.4', score: 87.3, ours: true },
    { name: 'Claude Opus 4', score: 92.4, ours: false },
    { name: 'GPT-4o Agent', score: 89.1, ours: false },
    { name: 'Gemini 2.0', score: 84.7, ours: false },
    { name: 'Devin v2', score: 81.3, ours: false },
  ],
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-3 shadow-xl">
        <p className="text-xs text-zinc-400 mb-1">{label}</p>
        <p className="font-mono font-bold text-zinc-50 text-lg">
          {payload[0].value.toFixed(1)}
          <span className="text-zinc-400 text-sm font-normal">%</span>
        </p>
      </div>
    )
  }
  return null
}

export default function BenchmarkChart({ metric }: BenchmarkChartProps) {
  const data = DATA[metric]

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} layout="vertical" margin={{ left: 16, right: 32, top: 8, bottom: 8 }}>
        <CartesianGrid horizontal={false} strokeDasharray="3 3" stroke="#27272a" />
        <XAxis
          type="number"
          domain={[0, 100]}
          tickFormatter={(v) => `${v}%`}
          tick={{ fill: '#71717a', fontSize: 11, fontFamily: 'monospace' }}
          axisLine={{ stroke: '#3f3f46' }}
          tickLine={false}
        />
        <YAxis
          type="category"
          dataKey="name"
          tick={{ fill: '#a1a1aa', fontSize: 12 }}
          axisLine={false}
          tickLine={false}
          width={96}
        />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
        <Bar dataKey="score" radius={[0, 4, 4, 0]} barSize={22}>
          {data.map((entry, index) => (
            <Cell
              key={index}
              fill={entry.ours ? '#3b82f6' : '#27272a'}
              stroke={entry.ours ? '#60a5fa' : '#3f3f46'}
              strokeWidth={entry.ours ? 1 : 0}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
