import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { Incident } from '../../types'
import { SeverityBadge } from '../common/SeverityBadge'
import { StatusBadge } from '../common/StatusBadge'
import { formatTimeAgo, formatDateTime } from '../../utils/formatters'
import { incidentsApi } from '../../api/incidents'
import { ChevronUp, ChevronDown, CheckCircle } from 'lucide-react'
import { IncidentDetail } from './IncidentDetail'
import toast from 'react-hot-toast'
import clsx from 'clsx'

interface IncidentTableProps {
  incidents: Incident[]
  isLoading?: boolean
}

type SortKey = 'timestamp' | 'severity' | 'status' | 'worker_id' | 'zone'
type SortDir = 'asc' | 'desc'

const SEVERITY_ORDER: Record<string, number> = {
  CRITICAL: 4, HIGH: 3, MEDIUM: 2, LOW: 1, INFO: 0,
}

export function IncidentTable({ incidents, isLoading }: IncidentTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>('timestamp')
  const [sortDir, setSortDir] = useState<SortDir>('desc')
  const [selected, setSelected] = useState<Incident | null>(null)
  const queryClient = useQueryClient()

  const ackMutation = useMutation({
    mutationFn: incidentsApi.acknowledge,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['incidents'] })
      toast.success('Acknowledged')
    },
  })

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    else { setSortKey(key); setSortDir('desc') }
  }

  const sorted = [...incidents].sort((a, b) => {
    let cmp = 0
    if (sortKey === 'timestamp') cmp = a.timestamp.localeCompare(b.timestamp)
    else if (sortKey === 'severity') cmp = (SEVERITY_ORDER[a.severity] ?? 0) - (SEVERITY_ORDER[b.severity] ?? 0)
    else cmp = String(a[sortKey]).localeCompare(String(b[sortKey]))
    return sortDir === 'asc' ? cmp : -cmp
  })

  const SortIcon = ({ col }: { col: SortKey }) =>
    sortKey === col ? sortDir === 'asc' ? <ChevronUp size={11} className="inline ml-1" /> : <ChevronDown size={11} className="inline ml-1" /> : null

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#374151]">
              {[
                { key: 'severity', label: 'Severity' },
                { key: 'worker_id', label: 'Worker' },
                { key: 'zone', label: 'Zone' },
                { key: 'timestamp', label: 'Time' },
                { key: 'status', label: 'Status' },
              ].map((col) => (
                <th
                  key={col.key}
                  onClick={() => handleSort(col.key as SortKey)}
                  className="px-4 py-3 text-left text-xs font-semibold text-[#6b7280] uppercase tracking-wider cursor-pointer hover:text-[#9ca3af]"
                >
                  {col.label}
                  <SortIcon col={col.key as SortKey} />
                </th>
              ))}
              <th className="px-4 py-3 text-left text-xs font-semibold text-[#6b7280] uppercase tracking-wider">
                Type
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-[#6b7280] uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-[#6b7280]">Loading...</td></tr>
            ) : sorted.length === 0 ? (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-[#6b7280]">No incidents found</td></tr>
            ) : sorted.map((incident) => (
              <tr
                key={incident.id}
                onClick={() => setSelected(incident)}
                className={clsx(
                  'border-b border-[#374151]/50 hover:bg-white/3 transition-colors cursor-pointer',
                  incident.severity === 'CRITICAL' && 'bg-red-600/5',
                )}
              >
                <td className="px-4 py-3">
                  <SeverityBadge severity={incident.severity} pulse={incident.severity === 'CRITICAL'} />
                </td>
                <td className="px-4 py-3 font-mono text-blue-400 font-medium">{incident.worker_id}</td>
                <td className="px-4 py-3 text-[#9ca3af]">{incident.zone}</td>
                <td className="px-4 py-3 text-[#9ca3af] text-xs">{formatTimeAgo(incident.timestamp)}</td>
                <td className="px-4 py-3"><StatusBadge status={incident.status} /></td>
                <td className="px-4 py-3 text-[#9ca3af] text-xs max-w-[160px] truncate">{incident.incident_type}</td>
                <td className="px-4 py-3">
                  {incident.status === 'OPEN' && (
                    <button
                      onClick={(e) => { e.stopPropagation(); ackMutation.mutate(incident.id) }}
                      disabled={ackMutation.isPending}
                      className="flex items-center gap-1 text-xs text-amber-400 hover:text-amber-300 transition-colors disabled:opacity-50"
                    >
                      <CheckCircle size={12} />
                      Ack
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selected && <IncidentDetail incident={selected} onClose={() => setSelected(null)} />}
    </>
  )
}
