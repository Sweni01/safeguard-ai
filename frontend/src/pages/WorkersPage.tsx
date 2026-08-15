import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { workersApi } from '../api/workers'
import { WorkerTable } from '../components/workers/WorkerTable'
import { PageLoader } from '../components/common/LoadingSpinner'
import { Search, Filter, RefreshCw } from 'lucide-react'
import type { WorkerFilters } from '../api/workers'

const DEPARTMENTS = ['All', 'Production', 'Chemical', 'Pharmaceutical', 'Maintenance', 'Safety']
const SHIFTS = ['All', 'DAY', 'NIGHT', 'EVENING']
const RISK_LEVELS = ['All', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'SAFE']
const ZONES = ['All', 'Zone A', 'Zone B', 'Zone C', 'Zone D', 'Zone E', 'Zone F']

export default function WorkersPage() {
  const [filters, setFilters] = useState<WorkerFilters>({})
  const [search, setSearch] = useState('')

  const { data, isLoading, refetch, isFetching } = useQuery({
    queryKey: ['workers', filters, search],
    queryFn: () =>
      workersApi.list({
        ...filters,
        search: search || undefined,
        size: 100,
      }),
    refetchInterval: 30000,
  })

  const workers = Array.isArray(data) ? data : (data as { items?: typeof data })?.items ?? []

  const setFilter = (key: keyof WorkerFilters, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value === 'All' ? undefined : value }))
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#f9fafb]">Workers</h1>
          <p className="text-[#6b7280] text-sm">{workers.length} workers monitored</p>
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
        <div className="flex items-center gap-3 mb-4">
          <Filter size={14} className="text-[#6b7280]" />
          <span className="text-[#9ca3af] text-sm font-medium">Filters</span>
        </div>
        <div className="flex flex-wrap gap-3">
          {/* Search */}
          <div className="relative">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6b7280]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search worker ID..."
              className="pl-8 pr-4 py-1.5 bg-[#1f2937] border border-[#374151] focus:border-blue-500/50 rounded-lg text-sm text-[#f9fafb] placeholder-[#6b7280] outline-none transition-colors w-44"
            />
          </div>

          {/* Department */}
          <select
            onChange={(e) => setFilter('department', e.target.value)}
            className="px-3 py-1.5 bg-[#1f2937] border border-[#374151] rounded-lg text-sm text-[#9ca3af] outline-none cursor-pointer"
          >
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>
                {d === 'All' ? 'All Departments' : d}
              </option>
            ))}
          </select>

          {/* Shift */}
          <select
            onChange={(e) => setFilter('shift', e.target.value)}
            className="px-3 py-1.5 bg-[#1f2937] border border-[#374151] rounded-lg text-sm text-[#9ca3af] outline-none cursor-pointer"
          >
            {SHIFTS.map((s) => (
              <option key={s} value={s}>
                {s === 'All' ? 'All Shifts' : s}
              </option>
            ))}
          </select>

          {/* Risk Level */}
          <select
            onChange={(e) => setFilter('risk_level', e.target.value)}
            className="px-3 py-1.5 bg-[#1f2937] border border-[#374151] rounded-lg text-sm text-[#9ca3af] outline-none cursor-pointer"
          >
            {RISK_LEVELS.map((r) => (
              <option key={r} value={r}>
                {r === 'All' ? 'All Risk Levels' : r}
              </option>
            ))}
          </select>

          {/* Zone */}
          <select
            onChange={(e) => setFilter('zone', e.target.value)}
            className="px-3 py-1.5 bg-[#1f2937] border border-[#374151] rounded-lg text-sm text-[#9ca3af] outline-none cursor-pointer"
          >
            {ZONES.map((z) => (
              <option key={z} value={z}>
                {z === 'All' ? 'All Zones' : z}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-[#111827] border border-[#374151] rounded-xl overflow-hidden">
        {isLoading ? (
          <PageLoader />
        ) : (
          <WorkerTable workers={workers} isLoading={isLoading} />
        )}
      </div>
    </div>
  )
}
