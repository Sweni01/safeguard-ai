import { useQuery } from '@tanstack/react-query'
import { zonesApi } from '../api/zones'
import { workersApi } from '../api/workers'
import { SafetyMap } from '../components/map/SafetyMap'
import { Link } from 'react-router-dom'
import { MapPin, Users, AlertTriangle } from 'lucide-react'
import { getRiskColor } from '../utils/riskColors'
import type { RiskLevel } from '../types'

export default function SafetyMapPage() {
  const { data: zones = [] } = useQuery({
    queryKey: ['zones'],
    queryFn: zonesApi.list,
    refetchInterval: 30000,
  })

  const { data: workers = [] } = useQuery({
    queryKey: ['workers', 'live'],
    queryFn: workersApi.getLive,
    refetchInterval: 10000,
  })

  const criticalCount = workers.filter((w) => w.risk_level === 'CRITICAL').length
  const highCount = workers.filter((w) => w.risk_level === 'HIGH').length

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#f9fafb] flex items-center gap-2">
            <MapPin size={18} className="text-blue-400" />
            Safety Map
          </h1>
          <p className="text-[#6b7280] text-sm">
            Ankleshwar Industrial Facility — Real-time worker positioning
          </p>
        </div>
        <div className="flex items-center gap-3">
          {criticalCount > 0 && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-red-600/10 border border-red-600/30 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
              <span className="text-red-400 text-xs font-medium">{criticalCount} Critical</span>
            </div>
          )}
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#1f2937] border border-[#374151] rounded-full">
            <Users size={12} className="text-[#9ca3af]" />
            <span className="text-[#9ca3af] text-xs">{workers.length} online</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-4">
        {/* Main Map */}
        <div className="xl:col-span-3 bg-[#111827] border border-[#374151] rounded-xl p-5">
          <SafetyMap />
        </div>

        {/* Right sidebar: Zone list */}
        <div className="space-y-3">
          <div className="bg-[#111827] border border-[#374151] rounded-xl p-4">
            <h3 className="text-[#f9fafb] font-semibold text-sm mb-3">Zone Status</h3>
            <div className="space-y-2">
              {zones.length > 0 ? zones.map((zone) => {
                // risk_level is 0-100 numeric; convert to RiskLevel string
                const lvl: RiskLevel = zone.risk_level >= 85 ? 'CRITICAL' : zone.risk_level >= 70 ? 'HIGH' : zone.risk_level >= 50 ? 'MEDIUM' : zone.risk_level >= 25 ? 'LOW' : 'SAFE'
                const color = getRiskColor(lvl)
                return (
                  <div
                    key={zone.id}
                    className="flex items-center justify-between p-2 rounded-lg bg-[#1f2937]"
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: color, opacity: 0.8 }} />
                      <div>
                        <p className="text-[#f9fafb] text-xs font-medium">{zone.name}</p>
                        <p className="text-[#6b7280] text-[10px]">{zone.worker_count} workers</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold" style={{ color }}>{lvl}</span>
                  </div>
                )
              }) : (
                <p className="text-[#6b7280] text-xs text-center py-4">Loading zones...</p>
              )}
            </div>
          </div>

          {/* Critical workers panel */}
          {criticalCount + highCount > 0 && (
            <div className="bg-[#111827] border border-red-500/20 rounded-xl p-4">
              <h3 className="text-red-400 font-semibold text-sm mb-3 flex items-center gap-2">
                <AlertTriangle size={13} />
                High Risk Workers
              </h3>
              <div className="space-y-1.5">
                {workers
                  .filter((w) => w.risk_level === 'CRITICAL' || w.risk_level === 'HIGH')
                  .sort((a, b) => b.risk_score - a.risk_score)
                  .slice(0, 6)
                  .map((w) => (
                    <Link
                      key={w.worker_id}
                      to={`/workers/${w.worker_id}`}
                      className="flex items-center justify-between p-2 rounded-lg bg-red-500/5 hover:bg-red-500/10 border border-red-500/10 transition-colors"
                    >
                      <div>
                        <p className="text-[#f9fafb] font-mono font-bold text-xs">{w.worker_id}</p>
                        <p className="text-[#6b7280] text-[10px]">{w.zone}</p>
                      </div>
                      <span
                        className="text-xs font-bold"
                        style={{ color: getRiskColor(w.risk_level) }}
                      >
                        {Math.round(w.risk_score)}
                      </span>
                    </Link>
                  ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
