import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { alertsApi } from '../../api/alerts'
import { SeverityBadge } from '../common/SeverityBadge'
import { formatTimeAgo } from '../../utils/formatters'
import { Bell, CheckCircle } from 'lucide-react'
import toast from 'react-hot-toast'

export function ActiveAlertsList() {
  const queryClient = useQueryClient()

  const { data: alerts = [], isLoading } = useQuery({
    queryKey: ['alerts', 'active'],
    queryFn: alertsApi.getActive,
    refetchInterval: 15000,
  })

  const ackMutation = useMutation({
    mutationFn: alertsApi.acknowledge,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['alerts'] })
      toast.success('Alert acknowledged')
    },
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-32">
        <p className="text-[#6b7280] text-sm">Loading alerts...</p>
      </div>
    )
  }

  if (alerts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-32 gap-2">
        <CheckCircle size={24} className="text-emerald-400" />
        <p className="text-[#6b7280] text-sm">No active alerts</p>
      </div>
    )
  }

  return (
    <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1">
      {alerts.map((alert) => (
        <div
          key={alert.id}
          className={`p-3 rounded-lg border transition-all ${
            alert.severity === 'CRITICAL'
              ? 'bg-red-600/10 border-red-600/30'
              : alert.severity === 'HIGH'
              ? 'bg-red-500/5 border-red-500/20'
              : 'bg-[#1f2937] border-[#374151]'
          }`}
        >
          <div className="flex items-start justify-between gap-2 mb-1">
            <SeverityBadge severity={alert.severity} pulse={alert.severity === 'CRITICAL'} />
            <span className="text-[#6b7280] text-[10px] flex-shrink-0">
              {formatTimeAgo(alert.timestamp)}
            </span>
          </div>
          <p className="text-[#f9fafb] text-xs font-medium mb-0.5">{alert.message}</p>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[10px] text-[#6b7280]">
              {alert.worker_id && <span className="font-mono">W-{alert.worker_id}</span>}
              {alert.zone_id && <span>Zone {alert.zone_id}</span>}
            </div>
            <button
              onClick={() => ackMutation.mutate(alert.id)}
              disabled={ackMutation.isPending}
              className="text-[10px] text-blue-400 hover:text-blue-300 flex items-center gap-1 transition-colors disabled:opacity-50"
            >
              <CheckCircle size={10} />
              Ack
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
