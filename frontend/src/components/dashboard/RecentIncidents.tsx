import { useQuery } from '@tanstack/react-query'
import { incidentsApi } from '../../api/incidents'
import { SeverityBadge } from '../common/SeverityBadge'
import { StatusBadge } from '../common/StatusBadge'
import { formatTimeAgo } from '../../utils/formatters'
import { AlertTriangle } from 'lucide-react'

export function RecentIncidents() {
  const { data, isLoading } = useQuery({
    queryKey: ['incidents', { page: 1, size: 5 }],
    queryFn: () => incidentsApi.list({ page: 1, size: 5 }),
    refetchInterval: 30000,
  })

  const incidents = data?.items ?? []

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-24">
        <p className="text-[#6b7280] text-sm">Loading...</p>
      </div>
    )
  }

  if (incidents.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-24 gap-2">
        <AlertTriangle size={20} className="text-[#374151]" />
        <p className="text-[#6b7280] text-sm">No recent incidents</p>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {incidents.map((incident) => (
        <div
          key={incident.id}
          className="flex items-start gap-3 p-3 rounded-lg bg-[#1f2937] border border-[#374151] hover:border-[#4b5563] transition-colors"
        >
          <SeverityBadge severity={incident.severity} />
          <div className="flex-1 min-w-0">
            <p className="text-[#f9fafb] text-xs font-medium truncate">{incident.incident_type}</p>
            <p className="text-[#6b7280] text-[10px]">
              {incident.worker_id} • {incident.zone}
            </p>
          </div>
          <div className="flex flex-col items-end gap-1">
            <StatusBadge status={incident.status} />
            <span className="text-[#6b7280] text-[10px]">{formatTimeAgo(incident.timestamp)}</span>
          </div>
        </div>
      ))}
    </div>
  )
}
