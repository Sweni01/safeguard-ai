import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import type { IncidentTrend } from '../../types'
import { format, parseISO } from 'date-fns'

interface IncidentBreakdownChartProps {
  data: IncidentTrend[]
}

const TOOLTIP_STYLE = {
  backgroundColor: '#1f2937',
  border: '1px solid #374151',
  borderRadius: '8px',
  color: '#f9fafb',
}

export function IncidentBreakdownChart({ data }: IncidentBreakdownChartProps) {
  const formatted = data.map((d) => ({
    ...d,
    date: (() => { try { return format(parseISO(d.date), 'MMM d') } catch { return d.date } })(),
  }))

  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={formatted} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
        <XAxis dataKey="date" tick={{ fill: '#9ca3af', fontSize: 11 }} />
        <YAxis tick={{ fill: '#9ca3af', fontSize: 11 }} />
        <Tooltip contentStyle={TOOLTIP_STYLE} />
        <Legend formatter={(v) => <span style={{ color: '#9ca3af', fontSize: 11 }}>{v}</span>} />
        <Line type="monotone" dataKey="critical" stroke="#dc2626" strokeWidth={2} dot={false} />
        <Line type="monotone" dataKey="high" stroke="#ef4444" strokeWidth={2} dot={false} />
        <Line type="monotone" dataKey="medium" stroke="#f97316" strokeWidth={2} dot={false} />
        <Line type="monotone" dataKey="low" stroke="#f59e0b" strokeWidth={1.5} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  )
}
