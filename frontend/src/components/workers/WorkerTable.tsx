import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronUp, ChevronDown, ExternalLink } from 'lucide-react'
import type { WorkerListItem } from '../../types'
import { RiskBadge } from './RiskBadge'
import { formatPercent } from '../../utils/formatters'
import clsx from 'clsx'

interface WorkerTableProps {
  workers: WorkerListItem[]
  isLoading?: boolean
}

type SortKey = keyof WorkerListItem
type SortDir = 'asc' | 'desc'

export function WorkerTable({ workers, isLoading }: WorkerTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>('risk_score')
  const [sortDir, setSortDir] = useState<SortDir>('desc')

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(key)
      setSortDir('desc')
    }
  }

  const sorted = [...workers].sort((a, b) => {
    const av = a[sortKey]
    const bv = b[sortKey]
    const cmp = typeof av === 'number' && typeof bv === 'number' ? av - bv : String(av).localeCompare(String(bv))
    return sortDir === 'asc' ? cmp : -cmp
  })

  const SortIcon = ({ col }: { col: SortKey }) =>
    sortKey === col ? (
      sortDir === 'asc' ? (
        <ChevronUp size={12} className="inline ml-1" />
      ) : (
        <ChevronDown size={12} className="inline ml-1" />
      )
    ) : null

  const cols: { key: SortKey; label: string; sortable?: boolean }[] = [
    { key: 'worker_id', label: 'Worker ID', sortable: true },
    { key: 'department', label: 'Department', sortable: true },
    { key: 'shift', label: 'Shift', sortable: true },
    { key: 'zone', label: 'Zone', sortable: true },
    { key: 'ppe_compliance', label: 'PPE %', sortable: true },
    { key: 'fatigue_score', label: 'Fatigue', sortable: true },
    { key: 'risk_score', label: 'Risk Score', sortable: true },
    { key: 'risk_level', label: 'Risk Level', sortable: true },
    { key: 'status', label: 'Status' },
  ]

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-[#374151]">
            {cols.map((col) => (
              <th
                key={col.key}
                onClick={() => col.sortable && handleSort(col.key)}
                className={clsx(
                  'px-4 py-3 text-left text-xs font-semibold text-[#6b7280] uppercase tracking-wider',
                  col.sortable && 'cursor-pointer hover:text-[#9ca3af]',
                )}
              >
                {col.label}
                <SortIcon col={col.key} />
              </th>
            ))}
            <th className="px-4 py-3 text-left text-xs font-semibold text-[#6b7280] uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {isLoading ? (
            <tr>
              <td colSpan={10} className="px-4 py-8 text-center text-[#6b7280]">
                Loading workers...
              </td>
            </tr>
          ) : sorted.length === 0 ? (
            <tr>
              <td colSpan={10} className="px-4 py-8 text-center text-[#6b7280]">
                No workers match filters
              </td>
            </tr>
          ) : (
            sorted.map((worker) => (
              <tr
                key={worker.worker_id}
                className={clsx(
                  'border-b border-[#374151]/50 hover:bg-white/3 transition-colors',
                  worker.risk_level === 'CRITICAL' && 'bg-red-600/5',
                )}
              >
                <td className="px-4 py-3 font-mono text-blue-400 font-medium">{worker.worker_id}</td>
                <td className="px-4 py-3 text-[#9ca3af]">{worker.department}</td>
                <td className="px-4 py-3">
                  <span
                    className={clsx(
                      'text-xs px-2 py-0.5 rounded border',
                      worker.shift === 'DAY'
                        ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                        : worker.shift === 'NIGHT'
                        ? 'bg-blue-500/10 text-blue-400 border-blue-500/30'
                        : 'bg-purple-500/10 text-purple-400 border-purple-500/30',
                    )}
                  >
                    {worker.shift}
                  </span>
                </td>
                <td className="px-4 py-3 text-[#9ca3af]">{worker.zone}</td>
                <td className="px-4 py-3">
                  <span
                    className={`font-medium ${
                      worker.ppe_compliance >= 80
                        ? 'text-emerald-400'
                        : worker.ppe_compliance >= 60
                        ? 'text-amber-400'
                        : 'text-red-400'
                    }`}
                  >
                    {formatPercent(worker.ppe_compliance)}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="w-16 h-1.5 bg-[#374151] rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          worker.fatigue_score >= 70
                            ? 'bg-red-500'
                            : worker.fatigue_score >= 50
                            ? 'bg-amber-400'
                            : 'bg-emerald-400'
                        }`}
                        style={{ width: `${worker.fatigue_score}%` }}
                      />
                    </div>
                    <span className="text-[#9ca3af] text-xs">{worker.fatigue_score}</span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`font-bold text-sm ${
                      worker.risk_score >= 80
                        ? 'text-red-400'
                        : worker.risk_score >= 60
                        ? 'text-orange-400'
                        : worker.risk_score >= 40
                        ? 'text-amber-400'
                        : 'text-emerald-400'
                    }`}
                  >
                    {Math.round(worker.risk_score)}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <RiskBadge level={worker.risk_level} />
                </td>
                <td className="px-4 py-3">
                  <span
                    className={clsx(
                      'text-xs px-2 py-0.5 rounded',
                      worker.status === 'ACTIVE'
                        ? 'bg-emerald-500/10 text-emerald-400'
                        : worker.status === 'ON_BREAK'
                        ? 'bg-amber-500/10 text-amber-400'
                        : 'bg-gray-500/10 text-gray-400',
                    )}
                  >
                    {worker.status.replace('_', ' ')}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <Link
                    to={`/workers/${worker.worker_id}`}
                    className="inline-flex items-center gap-1 text-blue-400 hover:text-blue-300 text-xs transition-colors"
                  >
                    <ExternalLink size={12} />
                    Profile
                  </Link>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}
