import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { workersApi } from '../api/workers'
import { PageLoader } from '../components/common/LoadingSpinner'
import { PPEStatus } from '../components/workers/PPEStatus'
import { SeverityBadge } from '../components/common/SeverityBadge'
import { StatusBadge } from '../components/common/StatusBadge'
import {
  ArrowLeft,
  Clock,
  MapPin,
  Briefcase,
  AlertTriangle,
} from 'lucide-react'
import { formatDuration, formatTimeAgo } from '../utils/formatters'
import { getRiskColor } from '../utils/riskColors'
import type { RiskLevel } from '../types'

export default function WorkerProfilePage() {
  const { id } = useParams<{ id: string }>()

  const { data: worker, isLoading } = useQuery({
    queryKey: ['worker-profile', id],
    queryFn: () => workersApi.getRiskExplanation(id!),
    enabled: !!id,
    refetchInterval: 15000,
  })

  if (isLoading) return <PageLoader />
  if (!worker) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-3">
        <AlertTriangle size={32} className="text-[#374151]" />
        <p className="text-[#6b7280]">Worker not found</p>
        <Link to="/workers" className="text-blue-400 hover:text-blue-300 text-sm">← Back to Workers</Link>
      </div>
    )
  }

  // Flatten backend response fields
  const riskScore: number = worker.total_risk_score ?? 0
  const riskLevelStr: string = worker.risk_level ?? 'SAFE'
  const riskColor = getRiskColor(riskLevelStr as RiskLevel)
  const isCritical = riskLevelStr === 'CRITICAL'

  const ppe = worker.ppe ?? {}
  const fatigue = worker.fatigue ?? {}
  const behavior = worker.behavior ?? {}
  const breakdown = worker.risk_breakdown ?? {}
  const recommendations: Array<{ en: string; gu: string; priority: string; risk_type: string }> = worker.recommendations ?? []
  const incidents: Array<{ incident_id: string; timestamp: string; incident_type: string; severity: string; status: string; description: string }> = worker.recent_incidents ?? []
  const explanation = worker.explanation ?? {}
  const summaryItems: string[] = explanation.summary ?? []

  return (
    <div className="space-y-5 animate-fade-in max-w-6xl">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link to="/workers" className="p-2 bg-[#1f2937] border border-[#374151] rounded-lg text-[#9ca3af] hover:text-[#f9fafb] transition-colors">
          <ArrowLeft size={16} />
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold text-[#f9fafb] font-mono">{worker.worker_id}</h1>
            <span className="px-2.5 py-1 rounded-full text-xs font-bold border" style={{ color: riskColor, backgroundColor: `${riskColor}20`, borderColor: `${riskColor}40` }}>
              {riskLevelStr}
            </span>
          </div>
          <div className="flex items-center gap-4 mt-1 text-[#6b7280] text-sm flex-wrap">
            <span className="flex items-center gap-1"><Briefcase size={12} />{worker.department ?? '—'}</span>
            <span className="flex items-center gap-1"><MapPin size={12} />Zone {worker.current_zone_id ?? '—'}</span>
            <span className="flex items-center gap-1"><Clock size={12} />{worker.shift ?? '—'} Shift</span>
            <span className="flex items-center gap-1"><Clock size={12} />{formatDuration(fatigue.work_duration_minutes ?? 0)} on shift</span>
          </div>
        </div>
      </div>

      {/* Two column grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* LEFT */}
        <div className="space-y-4">
          {/* Risk Score */}
          <div className={`bg-[#111827] rounded-xl border p-5 ${isCritical ? 'border-red-600/50 critical-pulse' : 'border-[#374151]'}`}>
            <h3 className="text-[#9ca3af] text-xs uppercase tracking-wider mb-3">Overall Risk Score</h3>
            <div className="flex items-center gap-4 mb-4">
              <div className="relative w-24 h-24 flex-shrink-0">
                <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                  <circle cx="50" cy="50" r="40" fill="none" stroke="#1f2937" strokeWidth="10" />
                  <circle cx="50" cy="50" r="40" fill="none" stroke={riskColor} strokeWidth="10" strokeLinecap="round"
                    strokeDasharray={`${(riskScore / 100) * 251.2} 251.2`}
                    style={{ transition: 'stroke-dasharray 0.8s ease' }} />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-bold" style={{ color: riskColor }}>{Math.round(riskScore)}</span>
                  <span className="text-[10px] text-[#6b7280]">/100</span>
                </div>
              </div>
              <div>
                <p className="text-3xl font-bold" style={{ color: riskColor }}>{riskLevelStr}</p>
                <p className="text-[#6b7280] text-sm mt-1">Worker: <span className="font-mono text-[#f9fafb]">{worker.worker_id}</span></p>
              </div>
            </div>

            {/* Score breakdown bars */}
            <div className="space-y-2 mt-3">
              {[
                { label: 'PPE Risk', value: breakdown.ppe_score ?? 0 },
                { label: 'Fatigue', value: breakdown.fatigue_score ?? 0 },
                { label: 'Behavior', value: breakdown.behavior_score ?? 0 },
                { label: 'Environment', value: breakdown.environmental_score ?? 0 },
                { label: 'Exposure', value: breakdown.exposure_score ?? 0 },
              ].map(({ label, value }) => (
                <div key={label} className="flex items-center gap-2">
                  <span className="text-[#6b7280] text-xs w-20 flex-shrink-0">{label}</span>
                  <div className="flex-1 h-1.5 bg-[#374151] rounded-full overflow-hidden">
                    <div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-red-500" style={{ width: `${Math.min(value, 100)}%` }} />
                  </div>
                  <span className="text-[#9ca3af] text-xs w-8 text-right">{Math.round(value)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Why At Risk */}
          <div className="bg-[#111827] border border-[#374151] rounded-xl p-5">
            <h3 className="text-[#f9fafb] font-semibold text-sm mb-3 flex items-center gap-2">
              <AlertTriangle size={14} className="text-orange-400" />
              Why Is This Worker At Risk?
            </h3>
            {summaryItems.length > 0 ? (
              <ul className="space-y-2">
                {summaryItems.map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm">
                    <span className="text-orange-400 mt-0.5 flex-shrink-0">•</span>
                    <span className="text-[#9ca3af]">{item}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[#6b7280] text-sm">No specific risk factors identified.</p>
            )}
          </div>
        </div>

        {/* RIGHT */}
        <div className="space-y-4">
          {/* PPE Status */}
          <div className="bg-[#111827] border border-[#374151] rounded-xl p-5">
            <h3 className="text-[#f9fafb] font-semibold text-sm mb-3">PPE Status</h3>
            <PPEStatus ppe={{
              helmet: ppe.helmet ?? true,
              safety_vest: ppe.vest ?? true,
              gloves: ppe.gloves ?? true,
              goggles: ppe.goggles ?? true,
              safety_shoes: ppe.shoes ?? true,
              mask: ppe.mask ?? true,
              compliance_percentage: ppe.compliance_percentage ?? 100,
              violations: ppe.violations ?? [],
            }} />
          </div>

          {/* Fatigue Risk */}
          <div className="bg-[#111827] border border-[#374151] rounded-xl p-5">
            <h3 className="text-[#f9fafb] font-semibold text-sm mb-3">Fatigue Risk</h3>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[#9ca3af] text-sm">Fatigue Score</span>
              <div className="flex items-center gap-2">
                <span className={`font-bold text-xl ${(fatigue.score ?? 0) >= 70 ? 'text-red-400' : (fatigue.score ?? 0) >= 50 ? 'text-amber-400' : 'text-emerald-400'}`}>
                  {Math.round(fatigue.score ?? 0)}
                </span>
                <span className={`text-xs font-medium px-2 py-0.5 rounded border ${
                  fatigue.risk_level === 'HIGH' || fatigue.risk_level === 'CRITICAL'
                    ? 'bg-red-500/10 text-red-400 border-red-500/30'
                    : fatigue.risk_level === 'MEDIUM'
                    ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                    : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                }`}>
                  {fatigue.risk_level ?? 'LOW'}
                </span>
              </div>
            </div>
            <div className="h-2.5 bg-[#374151] rounded-full overflow-hidden mb-4">
              <div className={`h-full rounded-full transition-all ${(fatigue.score ?? 0) >= 70 ? 'bg-red-500' : (fatigue.score ?? 0) >= 50 ? 'bg-amber-400' : 'bg-emerald-400'}`}
                style={{ width: `${fatigue.score ?? 0}%` }} />
            </div>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="bg-[#1f2937] rounded-lg p-2">
                <p className="text-[#f9fafb] font-semibold text-sm">{formatDuration(fatigue.work_duration_minutes ?? 0)}</p>
                <p className="text-[#6b7280] text-[10px]">Work Duration</p>
              </div>
              <div className="bg-[#1f2937] rounded-lg p-2">
                <p className="text-[#f9fafb] font-semibold text-sm">{fatigue.break_count ?? 0}</p>
                <p className="text-[#6b7280] text-[10px]">Breaks Today</p>
              </div>
              <div className="bg-[#1f2937] rounded-lg p-2">
                <p className="text-[#f9fafb] font-semibold text-sm">{((fatigue.activity_level ?? 0.5) * 100).toFixed(0)}%</p>
                <p className="text-[#6b7280] text-[10px]">Activity</p>
              </div>
            </div>
            {(fatigue.contributing_factors ?? []).length > 0 && (
              <div className="mt-3 space-y-1">
                {(fatigue.contributing_factors as string[]).map((f: string, i: number) => (
                  <p key={i} className="text-[#6b7280] text-xs flex items-start gap-1.5">
                    <span className="text-amber-400 mt-0.5">•</span>{f}
                  </p>
                ))}
              </div>
            )}
          </div>

          {/* Behavior Events */}
          <div className="bg-[#111827] border border-[#374151] rounded-xl p-5">
            <h3 className="text-[#f9fafb] font-semibold text-sm mb-3">Behavior Events (Last 8h)</h3>
            <div className="space-y-2">
              {[
                { label: 'Restricted Zone Violations', value: behavior.restricted_zone_events ?? 0, color: 'text-red-400' },
                { label: 'Unsafe Posture Events', value: behavior.unsafe_posture_events ?? 0, color: 'text-amber-400' },
                { label: 'Near Miss Events', value: behavior.near_miss_events ?? 0, color: 'text-orange-400' },
                { label: 'Total Events', value: behavior.total_events ?? 0, color: 'text-[#9ca3af]' },
              ].map(({ label, value, color }) => (
                <div key={label} className="flex items-center justify-between p-2 rounded-lg bg-[#1f2937]">
                  <span className="text-[#9ca3af] text-sm">{label}</span>
                  <span className={`font-bold text-sm ${value > 0 ? color : 'text-emerald-400'}`}>{value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Recommendations */}
          {recommendations.length > 0 && (
            <div className="bg-[#111827] border border-[#374151] rounded-xl p-5">
              <h3 className="text-[#f9fafb] font-semibold text-sm mb-3">Recommendations</h3>
              <div className="space-y-3">
                {recommendations.slice(0, 3).map((rec, i) => (
                  <div key={i}>
                    <div className="p-3 rounded-lg bg-blue-500/5 border border-blue-500/20 mb-1">
                      <span className="text-[10px] text-blue-400 font-bold uppercase tracking-wider">EN</span>
                      <p className="text-[#9ca3af] text-sm mt-1 leading-relaxed">{rec.en}</p>
                    </div>
                    {rec.gu && (
                      <div className="p-3 rounded-lg bg-purple-500/5 border border-purple-500/20">
                        <span className="text-[10px] text-purple-400 font-bold uppercase tracking-wider">GU</span>
                        <p className="text-[#9ca3af] text-sm mt-1 leading-relaxed">{rec.gu}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Incident History */}
      {incidents.length > 0 && (
        <div className="bg-[#111827] border border-[#374151] rounded-xl p-5">
          <h3 className="text-[#f9fafb] font-semibold text-sm mb-4">Recent Incidents</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#374151] text-left">
                  <th className="pb-2 text-[#6b7280] text-xs uppercase tracking-wider font-medium pr-4">ID</th>
                  <th className="pb-2 text-[#6b7280] text-xs uppercase tracking-wider font-medium pr-4">Severity</th>
                  <th className="pb-2 text-[#6b7280] text-xs uppercase tracking-wider font-medium pr-4">Type</th>
                  <th className="pb-2 text-[#6b7280] text-xs uppercase tracking-wider font-medium pr-4">Status</th>
                  <th className="pb-2 text-[#6b7280] text-xs uppercase tracking-wider font-medium">Time</th>
                </tr>
              </thead>
              <tbody>
                {incidents.map((inc) => (
                  <tr key={inc.incident_id} className="border-b border-[#374151]/40">
                    <td className="py-2 pr-4 font-mono text-[#6b7280] text-xs">{inc.incident_id}</td>
                    <td className="py-2 pr-4"><SeverityBadge severity={inc.severity as never} /></td>
                    <td className="py-2 pr-4 text-[#9ca3af] text-xs">{inc.incident_type.replace(/_/g, ' ')}</td>
                    <td className="py-2 pr-4"><StatusBadge status={inc.status as never} /></td>
                    <td className="py-2 text-[#6b7280] text-xs">{formatTimeAgo(inc.timestamp)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
