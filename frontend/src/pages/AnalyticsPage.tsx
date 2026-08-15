import { useQuery } from '@tanstack/react-query'
import { analyticsApi } from '../api/analytics'
import { PageLoader } from '../components/common/LoadingSpinner'
import { PPEComplianceChart } from '../components/charts/PPEComplianceChart'
import { FatigueTrendChart } from '../components/charts/FatigueTrendChart'
import { IncidentBreakdownChart } from '../components/charts/IncidentBreakdownChart'
import { RiskDistributionChart } from '../components/charts/RiskDistributionChart'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'
import { Lightbulb } from 'lucide-react'
import { formatPercent } from '../utils/formatters'

const TOOLTIP_STYLE = {
  backgroundColor: '#1f2937',
  border: '1px solid #374151',
  borderRadius: '8px',
  color: '#f9fafb',
}

export default function AnalyticsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['analytics'],
    queryFn: analyticsApi.getAll,
    refetchInterval: 60000,
  })

  if (isLoading) return <PageLoader />
  if (!data) return <p className="text-[#6b7280]">No analytics data</p>

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 className="text-xl font-bold text-[#f9fafb]">Analytics</h1>
        <p className="text-[#6b7280] text-sm">Safety performance insights and trends</p>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {/* PPE Compliance */}
        <div className="bg-[#111827] border border-[#374151] rounded-xl p-5">
          <h3 className="text-[#f9fafb] font-semibold text-sm mb-4">PPE Compliance by Equipment</h3>
          {data.ppe_compliance.length > 0 ? (
            <PPEComplianceChart data={data.ppe_compliance} />
          ) : (
            <p className="text-[#6b7280] text-sm text-center py-8">No data</p>
          )}
        </div>

        {/* Fatigue Distribution */}
        <div className="bg-[#111827] border border-[#374151] rounded-xl p-5">
          <h3 className="text-[#f9fafb] font-semibold text-sm mb-4">Fatigue Risk Distribution</h3>
          {data.fatigue_distribution.length > 0 ? (
            <FatigueTrendChart data={data.fatigue_distribution} />
          ) : (
            <p className="text-[#6b7280] text-sm text-center py-8">No data</p>
          )}
        </div>

        {/* Incident Trends */}
        <div className="bg-[#111827] border border-[#374151] rounded-xl p-5">
          <h3 className="text-[#f9fafb] font-semibold text-sm mb-4">Incidents by Severity (7 Days)</h3>
          {data.incident_trends.length > 0 ? (
            <IncidentBreakdownChart data={data.incident_trends} />
          ) : (
            <p className="text-[#6b7280] text-sm text-center py-8">No data</p>
          )}
        </div>

        {/* Zone Risk */}
        <div className="bg-[#111827] border border-[#374151] rounded-xl p-5">
          <h3 className="text-[#f9fafb] font-semibold text-sm mb-4">Zone Risk Scores</h3>
          {data.zone_risks.length > 0 ? (
            <RiskDistributionChart data={data.zone_risks} />
          ) : (
            <p className="text-[#6b7280] text-sm text-center py-8">No data</p>
          )}
        </div>

        {/* Top Violations */}
        <div className="bg-[#111827] border border-[#374151] rounded-xl p-5">
          <h3 className="text-[#f9fafb] font-semibold text-sm mb-4">Top Safety Violations</h3>
          {data.top_violations.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart
                layout="vertical"
                data={[...data.top_violations].sort((a, b) => b.count - a.count)}
                margin={{ top: 5, right: 30, left: 10, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" horizontal={false} />
                <XAxis type="number" tick={{ fill: '#9ca3af', fontSize: 11 }} />
                <YAxis
                  type="category"
                  dataKey="type"
                  tick={{ fill: '#9ca3af', fontSize: 10 }}
                  width={110}
                />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Bar dataKey="count" fill="#f97316" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-[#6b7280] text-sm text-center py-8">No data</p>
          )}
        </div>

        {/* Shift Comparison */}
        <div className="bg-[#111827] border border-[#374151] rounded-xl p-5">
          <h3 className="text-[#f9fafb] font-semibold text-sm mb-4">Shift Safety Comparison</h3>
          {data.shift_comparison.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={data.shift_comparison} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="shift" tick={{ fill: '#9ca3af', fontSize: 11 }} />
                <YAxis tick={{ fill: '#9ca3af', fontSize: 11 }} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend formatter={(v) => <span style={{ color: '#9ca3af', fontSize: 11 }}>{v}</span>} />
                <Bar dataKey="avg_risk_score" name="Avg Risk" fill="#ef4444" radius={[4, 4, 0, 0]} />
                <Bar dataKey="avg_ppe_compliance" name="PPE %" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-[#6b7280] text-sm text-center py-8">No data</p>
          )}
        </div>
      </div>

      {/* AI Insights */}
      {data.ai_insights && data.ai_insights.length > 0 && (
        <div className="bg-[#111827] border border-[#374151] rounded-xl p-5">
          <h3 className="text-[#f9fafb] font-semibold text-sm mb-4 flex items-center gap-2">
            <Lightbulb size={14} className="text-amber-400" />
            AI-Generated Safety Insights
            <span className="text-[10px] text-purple-400 bg-purple-500/10 border border-purple-500/20 px-1.5 py-0.5 rounded-full">
              SAFEGUARD AI
            </span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {data.ai_insights.map((insight) => (
              <div
                key={insight.id}
                className={`p-4 rounded-lg border ${
                  insight.severity === 'CRITICAL'
                    ? 'bg-red-600/5 border-red-600/20'
                    : insight.severity === 'HIGH'
                    ? 'bg-red-500/5 border-red-500/20'
                    : insight.severity === 'MEDIUM'
                    ? 'bg-orange-500/5 border-orange-500/20'
                    : 'bg-blue-500/5 border-blue-500/20'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] text-[#6b7280] uppercase tracking-wider">{insight.category}</span>
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                      insight.severity === 'CRITICAL' || insight.severity === 'HIGH'
                        ? 'text-red-400'
                        : insight.severity === 'MEDIUM'
                        ? 'text-orange-400'
                        : 'text-blue-400'
                    }`}
                  >
                    {insight.severity}
                  </span>
                </div>
                <p className="text-[#f9fafb] text-sm font-medium mb-1">{insight.insight}</p>
                <p className="text-[#6b7280] text-xs">{insight.recommendation}</p>
                {insight.affected_count !== undefined && (
                  <p className="text-[#9ca3af] text-xs mt-2">
                    Affects: <strong>{insight.affected_count}</strong> workers
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Summary stats */}
      {data.zone_risks.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {data.zone_risks.slice(0, 4).map((zone) => (
            <div key={zone.zone} className="bg-[#111827] border border-[#374151] rounded-xl p-4">
              <p className="text-[#6b7280] text-xs mb-1">{zone.zone}</p>
              <p className="text-[#f9fafb] font-bold text-xl">{Math.round(zone.avg_risk_score)}</p>
              <p className="text-[#6b7280] text-[10px]">avg risk • {zone.worker_count} workers</p>
              <div className="mt-2 h-1.5 bg-[#374151] rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-500"
                  style={{ width: `${Math.min(zone.avg_risk_score, 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
