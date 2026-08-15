import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import type { FatigueDistribution } from '../../types'
import { RISK_COLORS } from '../../utils/riskColors'

interface FatigueTrendChartProps {
  data: FatigueDistribution[]
}

const TOOLTIP_STYLE = {
  backgroundColor: '#1f2937',
  border: '1px solid #374151',
  borderRadius: '8px',
  color: '#f9fafb',
}

export function FatigueTrendChart({ data }: FatigueTrendChartProps) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={55}
          outerRadius={85}
          dataKey="count"
          nameKey="level"
          paddingAngle={2}
        >
          {data.map((entry, i) => (
            <Cell key={i} fill={RISK_COLORS[entry.level] ?? '#6b7280'} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={TOOLTIP_STYLE}
          formatter={(value: number, name: string) => [value, name]}
        />
        <Legend
          formatter={(value) => <span style={{ color: '#9ca3af', fontSize: 11 }}>{value}</span>}
        />
      </PieChart>
    </ResponsiveContainer>
  )
}
