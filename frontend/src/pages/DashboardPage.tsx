import { useQuery } from '@tanstack/react-query'
import { analyticsApi } from '../api/analytics'
import { KPICard } from '../components/dashboard/KPICard'
import { ActiveAlertsList } from '../components/dashboard/ActiveAlertsList'
import { LiveWorkerFeed } from '../components/dashboard/LiveWorkerFeed'
import { RiskHeatmap } from '../components/dashboard/RiskHeatmap'
import { RecentIncidents } from '../components/dashboard/RecentIncidents'
import { PageLoader } from '../components/common/LoadingSpinner'
import {
  Users,
  AlertTriangle,
  Bell,
  ShieldAlert,
  HardHat,
  Activity,
  TrendingUp,
} from 'lucide-react'
import { workersApi } from '../api/workers'
import { Link } from 'react-router-dom'
import { formatPercent } from '../utils/formatters'

export default function DashboardPage() {
  const { data: kpis, isLoading: kpisLoading } = useQuery({
    queryKey: ['kpis'],
    queryFn: analyticsApi.getKPIs,
    refetchInterval: 15000,
  })

  const { data: workersData } = useQuery({
    queryKey: ['workers', 'live'],
    queryFn: workersApi.getLive,
    refetchInterval: 10000,
  })

  if (kpisLoading) return <PageLoader />

  const topRiskWorkers = (workersData ?? [])
    .filter((w) => w.risk_level === 'CRITICAL' || w.risk_level === 'HIGH')
    .sort((a, b) => b.risk_score - a.risk_score)
    .slice(0, 3)

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#f9fafb]">Safety Command Center</h1>
          <p className="text-[#6b7280] text-sm">Real-time worker safety monitoring</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/5 border border-emerald-500/20 rounded-full">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 dot-pulse" />
          <span className="text-emerald-400 text-xs font-medium">SYSTEM ONLINE</span>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        <KPICard
          title="Workers Monitored"
          value={kpis?.total_workers ?? '—'}
          subtitle="Active sensors"
          icon={<Users size={16} />}
          color="blue"
        />
        <KPICard
          title="At Risk"
          value={kpis ? (kpis.critical_risk_count + kpis.high_risk_count) : '—'}
          subtitle="HIGH + CRITICAL"
          icon={<AlertTriangle size={16} />}
          color={(kpis?.critical_risk_count ?? 0) > 0 ? 'red' : 'amber'}
        />
        <KPICard
          title="Active Alerts"
          value={kpis?.unacknowledged_alerts ?? '—'}
          subtitle="Unacknowledged"
          icon={<Bell size={16} />}
          color={(kpis?.unacknowledged_alerts ?? 0) > 0 ? 'orange' : 'green'}
          pulse={kpis != null && kpis.unacknowledged_alerts > 5}
        />
        <KPICard
          title="Open Incidents"
          value={kpis?.open_incidents ?? '—'}
          subtitle="Needs response"
          icon={<ShieldAlert size={16} />}
          color={(kpis?.open_incidents ?? 0) > 0 ? 'red' : 'green'}
          pulse={kpis != null && kpis.open_incidents > 0}
        />
        <KPICard
          title="PPE Compliance"
          value={kpis ? formatPercent(kpis.avg_ppe_compliance, 0) : '—'}
          subtitle="Across all workers"
          icon={<HardHat size={16} />}
          color={
            kpis?.avg_ppe_compliance != null
              ? kpis.avg_ppe_compliance >= 80
                ? 'green'
                : kpis.avg_ppe_compliance >= 60
                ? 'amber'
                : 'red'
              : 'blue'
          }
        />
        <KPICard
          title="Avg Risk Score"
          value={kpis ? Math.round(kpis.avg_risk_score) : '—'}
          subtitle="Lower is safer"
          icon={<Activity size={16} />}
          color={(kpis?.avg_risk_score ?? 0) > 60 ? 'red' : (kpis?.avg_risk_score ?? 0) > 40 ? 'amber' : 'green'}
        />
      </div>

      {/* Main 3-column grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Live Worker Feed */}
        <div className="bg-[#111827] border border-[#374151] rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[#f9fafb] font-semibold text-sm flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 dot-pulse" />
              Live Worker Status
            </h2>
            <Link to="/workers" className="text-blue-400 hover:text-blue-300 text-xs transition-colors">
              View All →
            </Link>
          </div>
          <LiveWorkerFeed />
        </div>

        {/* Active Alerts */}
        <div className="bg-[#111827] border border-[#374151] rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[#f9fafb] font-semibold text-sm flex items-center gap-2">
              <Bell size={14} className="text-amber-400" />
              Active Alerts
            </h2>
            <Link to="/alerts" className="text-blue-400 hover:text-blue-300 text-xs transition-colors">
              Manage →
            </Link>
          </div>
          <ActiveAlertsList />
        </div>

        {/* Risk Heatmap */}
        <div className="bg-[#111827] border border-[#374151] rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[#f9fafb] font-semibold text-sm flex items-center gap-2">
              <ShieldAlert size={14} className="text-red-400" />
              Zone Risk Map
            </h2>
            <Link to="/map" className="text-blue-400 hover:text-blue-300 text-xs transition-colors">
              Full Map →
            </Link>
          </div>
          <RiskHeatmap />
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Incident Prediction Panel */}
        <div className="xl:col-span-2 bg-[#111827] border border-[#374151] rounded-xl p-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[#f9fafb] font-semibold text-sm flex items-center gap-2">
              <TrendingUp size={14} className="text-purple-400" />
              Incident Prediction
              <span className="text-[10px] text-purple-400 bg-purple-500/10 border border-purple-500/20 px-2 py-0.5 rounded-full">
                AI-POWERED
              </span>
            </h2>
          </div>

          {topRiskWorkers.length === 0 ? (
            <p className="text-[#6b7280] text-sm text-center py-4">No high-risk workers detected</p>
          ) : (
            <div className="space-y-3">
              {topRiskWorkers.map((worker) => (
                <Link
                  key={worker.worker_id}
                  to={`/workers/${worker.worker_id}`}
                  className="block p-3 rounded-lg bg-[#1f2937] border border-[#374151] hover:border-blue-500/30 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[#f9fafb] font-bold text-sm">
                          {worker.worker_id}
                        </span>
                        <span
                          className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${
                            worker.risk_level === 'CRITICAL'
                              ? 'bg-red-600/20 text-red-400 border border-red-600/30'
                              : 'bg-red-500/10 text-red-400 border border-red-500/30'
                          }`}
                        >
                          {worker.risk_level}
                        </span>
                      </div>
                      <p className="text-[#6b7280] text-xs">
                        {worker.zone} • {worker.department}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-red-400 font-bold text-lg">{Math.round(worker.risk_score)}</p>
                      <p className="text-[#6b7280] text-[10px]">Risk Score</p>
                    </div>
                    <div className="w-24">
                      <div className="h-2 bg-[#374151] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-orange-500 to-red-500 rounded-full"
                          style={{ width: `${Math.min(worker.risk_score, 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}

          <div className="mt-4 pt-3 border-t border-[#374151]">
            <p className="text-[#6b7280] text-xs">
              🤖 AI Agent continuously analyzing fatigue patterns, PPE compliance, zone exposure, and behavioral signals to predict incident probability.
            </p>
          </div>
        </div>

        {/* Recent Incidents */}
        <div className="bg-[#111827] border border-[#374151] rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[#f9fafb] font-semibold text-sm flex items-center gap-2">
              <AlertTriangle size={14} className="text-orange-400" />
              Recent Incidents
            </h2>
            <Link to="/incidents" className="text-blue-400 hover:text-blue-300 text-xs transition-colors">
              All →
            </Link>
          </div>
          <RecentIncidents />
        </div>
      </div>
    </div>
  )
}
