import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { alertsApi } from '../api/alerts'
import { AlertItem } from '../components/alerts/AlertItem'
import { PageLoader } from '../components/common/LoadingSpinner'
import { Bell, CheckCheck, Filter } from 'lucide-react'
import type { Severity } from '../types'
import toast from 'react-hot-toast'

const SEVERITIES: Array<Severity | 'All'> = ['All', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'INFO']

export default function AlertsPage() {
  const [tab, setTab] = useState<'active' | 'history'>('active')
  const [severityFilter, setSeverityFilter] = useState<Severity | 'All'>('All')
  const queryClient = useQueryClient()

  const { data: activeAlerts, isLoading: activeLoading } = useQuery({
    queryKey: ['alerts', 'active'],
    queryFn: alertsApi.getActive,
    refetchInterval: 15000,
  })

  const { data: historyData, isLoading: historyLoading } = useQuery({
    queryKey: ['alerts', 'history', severityFilter],
    queryFn: () =>
      alertsApi.list({
        acknowledged: true,
        severity: severityFilter === 'All' ? undefined : severityFilter,
        size: 50,
      }),
    enabled: tab === 'history',
  })

  const bulkAckMutation = useMutation({
    mutationFn: () => {
      const ids = (activeAlerts ?? []).map((a) => a.id)
      return alertsApi.bulkAcknowledge(ids)
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ['alerts'] })
      toast.success(`Acknowledged ${result.acknowledged} alerts`)
    },
  })

  const filtered = (activeAlerts ?? []).filter(
    (a) => severityFilter === 'All' || a.severity === severityFilter,
  )

  const criticalCount = (activeAlerts ?? []).filter((a) => a.severity === 'CRITICAL').length

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#f9fafb]">Alerts</h1>
          <div className="flex items-center gap-2 mt-1">
            {criticalCount > 0 && (
              <span className="text-xs px-2 py-0.5 bg-red-600/20 border border-red-600/40 text-red-400 rounded-full animate-pulse">
                {criticalCount} critical active
              </span>
            )}
            <span className="text-[#6b7280] text-sm">{activeAlerts?.length ?? 0} active</span>
          </div>
        </div>
        {tab === 'active' && (activeAlerts?.length ?? 0) > 0 && (
          <button
            onClick={() => bulkAckMutation.mutate()}
            disabled={bulkAckMutation.isPending}
            className="flex items-center gap-2 px-3 py-2 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20 rounded-lg text-sm transition-colors disabled:opacity-50"
          >
            <CheckCheck size={14} />
            Acknowledge All
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 bg-[#111827] border border-[#374151] rounded-xl p-1 w-fit">
        <button
          onClick={() => setTab('active')}
          className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
            tab === 'active'
              ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
              : 'text-[#9ca3af] hover:text-[#f9fafb]'
          }`}
        >
          <Bell size={13} className="inline mr-1.5" />
          Active
          {(activeAlerts?.length ?? 0) > 0 && (
            <span className="ml-1.5 bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full">
              {activeAlerts?.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setTab('history')}
          className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
            tab === 'history'
              ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
              : 'text-[#9ca3af] hover:text-[#f9fafb]'
          }`}
        >
          History
        </button>
      </div>

      {/* Severity filter */}
      <div className="flex items-center gap-3">
        <Filter size={13} className="text-[#6b7280]" />
        <div className="flex gap-2 flex-wrap">
          {SEVERITIES.map((s) => (
            <button
              key={s}
              onClick={() => setSeverityFilter(s)}
              className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                severityFilter === s
                  ? s === 'CRITICAL'
                    ? 'bg-red-600/30 border-red-600/50 text-red-400'
                    : s === 'HIGH'
                    ? 'bg-red-500/20 border-red-500/40 text-red-400'
                    : s === 'MEDIUM'
                    ? 'bg-orange-500/20 border-orange-500/40 text-orange-400'
                    : s === 'LOW'
                    ? 'bg-amber-500/20 border-amber-500/40 text-amber-400'
                    : 'bg-blue-500/20 border-blue-500/40 text-blue-400'
                  : 'bg-[#1f2937] border-[#374151] text-[#9ca3af] hover:border-[#4b5563]'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      {tab === 'active' ? (
        activeLoading ? (
          <PageLoader />
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <Bell size={32} className="text-[#374151]" />
            <p className="text-[#6b7280]">No active alerts{severityFilter !== 'All' ? ` for ${severityFilter}` : ''}</p>
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map((alert) => (
              <AlertItem key={alert.id} alert={alert} />
            ))}
          </div>
        )
      ) : historyLoading ? (
        <PageLoader />
      ) : (
        <div className="space-y-2">
          {(historyData?.items ?? []).map((alert) => (
            <AlertItem key={alert.id} alert={alert} />
          ))}
          {(historyData?.items ?? []).length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <p className="text-[#6b7280]">No alert history</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
