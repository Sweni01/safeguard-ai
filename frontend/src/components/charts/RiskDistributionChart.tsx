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
import type { ZoneRisk } from '../../types'
import { getRiskColor } from '../../utils/riskColors'

interface RiskDistributionChartProps {
  data: ZoneRisk[]
}

const TOOLTIP_STYLE = {
  backgroundColor: '#1f2937',
  border: '1px solid #374151',
  borderRadius: '8px',
  color: '#f9fafb',
}

export function RiskDistributionChart({ data }: RiskDistributionChartProps) {
  const sorted = [...data].sort((a, b) => b.avg_risk_score - a.avg_risk_score)

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart
        layout="vertical"
        data={sorted}
        margin={{ top: 5, right: 40, left: 10, bottom: 5 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="#374151" horizontal={false} />
        <XAxis type="number" domain={[0, 100]} tick={{ fill: '#9ca3af', fontSize: 11 }} />
        <YAxis
          type="category"
          dataKey="zone"
          tick={{ fill: '#9ca3af', fontSize: 11 }}
          width={60}
        />
        <Tooltip
          contentStyle={TOOLTIP_STYLE}
          formatter={(value: number) => [value.toFixed(1), 'Avg Risk Score']}
        />
        <Bar dataKey="avg_risk_score" radius={[0, 4, 4, 0]}>
          {sorted.map((entry, i) => (
            <Cell key={i} fill={getRiskColor(entry.risk_level)} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
