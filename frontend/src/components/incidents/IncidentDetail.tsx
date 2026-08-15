import { useMutation, useQueryClient } from '@tanstack/react-query'
import { incidentsApi } from '../../api/incidents'
import { SeverityBadge } from '../common/SeverityBadge'
import { StatusBadge } from '../common/StatusBadge'
import { formatDateTime, formatTimeAgo } from '../../utils/formatters'
import { CheckCircle, Search, FileText, X } from 'lucide-react'
import type { Incident } from '../../types'
import toast from 'react-hot-toast'

interface IncidentDetailProps {
  incident: Incident
  onClose: () => void
}

export function IncidentDetail({ incident, onClose }: IncidentDetailProps) {
  const queryClient = useQueryClient()

  const ackMutation = useMutation({
    mutationFn: () => incidentsApi.acknowledge(incident.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['incidents'] })
      toast.success('Incident acknowledged')
    },
  })

  const investigateMutation = useMutation({
    mutationFn: () => incidentsApi.investigate(incident.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['incidents'] })
      toast.success('Incident moved to investigation')
    },
  })

  const resolveMutation = useMutation({
    mutationFn: () => incidentsApi.resolve(incident.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['incidents'] })
      toast.success('Incident resolved')
    },
  })

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[#111827] border border-[#374151] rounded-xl w-full max-w-lg shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#374151]">
          <div className="flex items-center gap-3">
            <FileText size={16} className="text-blue-400" />
            <span className="text-[#f9fafb] font-semibold">Incident #{incident.id}</span>
          </div>
          <button onClick={onClose} className="text-[#6b7280] hover:text-[#f9fafb] transition-colors">
            <X size={18} />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="flex items-center gap-3">
            <SeverityBadge severity={incident.severity} pulse={incident.severity === 'CRITICAL'} />
            <StatusBadge status={incident.status} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">Worker</p>
              <p className="text-[#f9fafb] font-mono font-bold">{incident.worker_id}</p>
            </div>
            <div>
              <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">Zone</p>
              <p className="text-[#f9fafb] font-medium">{incident.zone}</p>
            </div>
            <div>
              <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">Type</p>
              <p className="text-[#f9fafb] font-medium">{incident.incident_type}</p>
            </div>
            <div>
              <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">Reported</p>
              <p className="text-[#9ca3af] text-sm">{formatTimeAgo(incident.timestamp)}</p>
            </div>
          </div>

          <div>
            <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">Description</p>
            <p className="text-[#9ca3af] text-sm leading-relaxed">{incident.description}</p>
          </div>

          {incident.acknowledged_at && (
            <p className="text-[#6b7280] text-xs">
              Acknowledged: {formatDateTime(incident.acknowledged_at)}
              {incident.acknowledged_by && ` by ${incident.acknowledged_by}`}
            </p>
          )}
          {incident.resolved_at && (
            <p className="text-emerald-400 text-xs">
              Resolved: {formatDateTime(incident.resolved_at)}
            </p>
          )}

          {/* Actions */}
          {incident.status !== 'RESOLVED' && (
            <div className="flex gap-2 pt-2">
              {incident.status === 'OPEN' && (
                <button
                  onClick={() => ackMutation.mutate()}
                  disabled={ackMutation.isPending}
                  className="flex items-center gap-1.5 px-3 py-2 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-400 rounded-lg text-sm transition-colors disabled:opacity-50"
                >
                  <CheckCircle size={14} />
                  Acknowledge
                </button>
              )}
              {incident.status === 'ACKNOWLEDGED' && (
                <button
                  onClick={() => investigateMutation.mutate()}
                  disabled={investigateMutation.isPending}
                  className="flex items-center gap-1.5 px-3 py-2 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 text-blue-400 rounded-lg text-sm transition-colors disabled:opacity-50"
                >
                  <Search size={14} />
                  Investigate
                </button>
              )}
              {(incident.status === 'ACKNOWLEDGED' || incident.status === 'INVESTIGATING') && (
                <button
                  onClick={() => resolveMutation.mutate()}
                  disabled={resolveMutation.isPending}
                  className="flex items-center gap-1.5 px-3 py-2 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 rounded-lg text-sm transition-colors disabled:opacity-50"
                >
                  <CheckCircle size={14} />
                  Resolve
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
