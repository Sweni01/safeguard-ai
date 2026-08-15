import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { incidentsApi } from '../api/incidents'
import { IncidentTable } from '../components/incidents/IncidentTable'
import { PageLoader } from '../components/common/LoadingSpinner'
import { Filter, RefreshCw } from 'lucide-react'
import type { IncidentFilters } from '../api/incidents'
import type { Severity, IncidentStatus } from '../types'

const SEVERITIES: Array<Severity | 'All'> = ['All', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW']
const STATUSES: Array<IncidentStatus | 'All'> = ['All', 'OPEN', 'ACKNOWLEDGED', 'INVESTIGATING', 'RESOLVED']
const ZONES = ['All', 'Zone A', 'Zone B', 'Zone C', 'Zone D', 'Zone E', 'Zone F']

export default function IncidentsPage() {
  const [filters, setFilters] = useState<IncidentFilters>({})

  const { data, isLoading, refetch, isFetching } = useQuery({
    queryKey: ['incidents', filters],
    queryFn: () => incidentsApi.list({ ...filters, size: 100 }),
    refetchInterval: 30000,
  })

  const incidents = data?.items ?? []

  const openCount = incidents.filter((i) => i.status === 'OPEN').length
  const criticalCount = incidents.filter((i) => i.severity === 'CRITICAL').length

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#f9fafb]">Incidents</h1>
          <div className="flex items-center gap-3 mt-1">
            <span className="text-[#6b7280] text-sm">{data?.total ?? 0} total</span>
            {openCount > 0 && (
              <span className="text-xs px-2 py-0.5 bg-red-500/10 border border-red-500/30 text-red-400 rounded-full">
                {openCount} open
              </span>
            )}
            {criticalCount > 0 && (
              <span className="text-xs px-2 py-0.5 bg-red-600/20 border border-red-600/40 text-red-400 rounded-full animate-pulse">
                {criticalCount} critical
              </span>
            )}
          </div>
        </div>
        <button
          onClick={() => refetch()}
          disabled={isFetching}
          className="flex items-center gap-2 px-3 py-2 bg-[#1f2937] border border-[#374151] rounded-lg text-[#9ca3af] hover:text-[#f9fafb] text-sm transition-colors disabled:opacity-50"
        >
          <RefreshCw size={13} className={isFetching ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="bg-[#111827] border border-[#374151] rounded-xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <Filter size={13} className="text-[#6b7280]" />
          <span className="text-[#9ca3af] text-sm font-medium">Filters</span>
        </div>
        <div className="flex flex-wrap gap-3">
          <select
            onChange={(e) =>
              setFilters((f) => ({ ...f, severity: e.target.value === 'All' ? undefined : (e.target.value as Severity) }))
            }
            className="px-3 py-1.5 bg-[#1f2937] border border-[#374151] rounded-lg text-sm text-[#9ca3af] outline-none cursor-pointer"
          >
            {SEVERITIES.map((s) => (
              <option key={s} value={s}>
                {s === 'All' ? 'All Severities' : s}
              </option>
            ))}
          </select>
          <select
            onChange={(e) =>
              setFilters((f) => ({ ...f, status: e.target.value === 'All' ? undefined : (e.target.value as IncidentStatus) }))
            }
            className="px-3 py-1.5 bg-[#1f2937] border border-[#374151] rounded-lg text-sm text-[#9ca3af] outline-none cursor-pointer"
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s === 'All' ? 'All Statuses' : s}
              </option>
            ))}
          </select>
          <select
            onChange={(e) =>
              setFilters((f) => ({ ...f, zone: e.target.value === 'All' ? undefined : e.target.value }))
            }
            className="px-3 py-1.5 bg-[#1f2937] border border-[#374151] rounded-lg text-sm text-[#9ca3af] outline-none cursor-pointer"
          >
            {ZONES.map((z) => (
              <option key={z} value={z}>
                {z === 'All' ? 'All Zones' : z}
              </option>
            ))}
          </select>
          <input
            type="date"
            onChange={(e) => setFilters((f) => ({ ...f, date_from: e.target.value || undefined }))}
            className="px-3 py-1.5 bg-[#1f2937] border border-[#374151] rounded-lg text-sm text-[#9ca3af] outline-none cursor-pointer"
          />
          <input
            type="date"
            onChange={(e) => setFilters((f) => ({ ...f, date_to: e.target.value || undefined }))}
            className="px-3 py-1.5 bg-[#1f2937] border border-[#374151] rounded-lg text-sm text-[#9ca3af] outline-none cursor-pointer"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-[#111827] border border-[#374151] rounded-xl overflow-hidden">
        {isLoading ? <PageLoader /> : <IncidentTable incidents={incidents} isLoading={isLoading} />}
      </div>
    </div>
  )
}
