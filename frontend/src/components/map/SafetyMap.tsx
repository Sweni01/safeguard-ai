import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { zonesApi } from '../../api/zones'
import { workersApi } from '../../api/workers'
import { getRiskColor, RISK_COLORS } from '../../utils/riskColors'
import type { RiskLevel, WorkerListItem } from '../../types'

interface ZoneShape {
  id: string
  x: number
  y: number
  w: number
  h: number
  label: string
  type: string
}

const ZONES: ZoneShape[] = [
  { id: 'A', x: 20, y: 20, w: 148, h: 100, label: 'Zone A', type: 'Production' },
  { id: 'B', x: 182, y: 20, w: 148, h: 100, label: 'Zone B', type: 'Chemical Processing' },
  { id: 'C', x: 344, y: 20, w: 106, h: 155, label: 'Zone C', type: 'Restricted' },
  { id: 'D', x: 20, y: 134, w: 148, h: 100, label: 'Zone D', type: 'Pharmaceutical' },
  { id: 'E', x: 182, y: 134, w: 148, h: 100, label: 'Zone E', type: 'Maintenance' },
  { id: 'F', x: 344, y: 189, w: 106, h: 105, label: 'Zone F', type: 'Hazardous Storage' },
  { id: 'G', x: 20, y: 248, w: 148, h: 60, label: 'Assembly Point', type: 'SAFE' },
  { id: 'H', x: 182, y: 248, w: 148, h: 60, label: 'Emergency Exit', type: 'SAFE' },
]

// Distribute workers across zones visually
function getWorkerPosition(zone: ZoneShape, index: number, total: number) {
  const cols = Math.ceil(Math.sqrt(total))
  const col = index % cols
  const row = Math.floor(index / cols)
  const cellW = (zone.w - 24) / cols
  const cellH = (zone.h - 24) / Math.ceil(total / cols)
  return {
    cx: zone.x + 12 + col * cellW + cellW / 2,
    cy: zone.y + 20 + row * cellH + cellH / 2,
  }
}

export function SafetyMap() {
  const [hoveredWorker, setHoveredWorker] = useState<WorkerListItem | null>(null)
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })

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

  const zoneRiskMap = new Map(zones.map((z) => [z.zone_id, z.risk_level as RiskLevel]))

  // Group workers by zone
  const workersByZone = new Map<string, WorkerListItem[]>()
  workers.forEach((w) => {
    const existing = workersByZone.get(w.zone) ?? []
    workersByZone.set(w.zone, [...existing, w])
  })

  return (
    <div className="relative">
      <svg
        viewBox="0 0 465 325"
        className="w-full rounded-lg border border-[#374151] bg-[#070b14]"
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect()
          setMousePos({ x: e.clientX - rect.left, y: e.clientY - rect.top })
        }}
      >
        {/* Zones */}
        {ZONES.map((zone) => {
          const riskLevel: RiskLevel = zoneRiskMap.get(zone.id) ?? 'SAFE'
          const color = getRiskColor(riskLevel)
          const zoneWorkers = workersByZone.get(zone.label) ?? workersByZone.get(`Zone ${zone.id}`) ?? []

          return (
            <g key={zone.id}>
              {/* Zone background */}
              <rect
                x={zone.x}
                y={zone.y}
                width={zone.w}
                height={zone.h}
                rx={5}
                fill={color}
                fillOpacity={0.08}
                stroke={color}
                strokeOpacity={0.35}
                strokeWidth={1.5}
              />
              {/* Zone label */}
              <text
                x={zone.x + 6}
                y={zone.y + 13}
                fill={color}
                fontSize={9}
                fontWeight="bold"
                opacity={0.9}
              >
                {zone.label}
              </text>
              <text
                x={zone.x + 6}
                y={zone.y + 23}
                fill={color}
                fontSize={8}
                opacity={0.6}
              >
                {zone.type}
              </text>

              {/* Worker dots */}
              {zoneWorkers.map((worker, idx) => {
                const { cx, cy } = getWorkerPosition(zone, idx, zoneWorkers.length)
                const workerColor = getRiskColor(worker.risk_level)
                const isCritical = worker.risk_level === 'CRITICAL'

                return (
                  <g
                    key={worker.worker_id}
                    onMouseEnter={() => setHoveredWorker(worker)}
                    onMouseLeave={() => setHoveredWorker(null)}
                    style={{ cursor: 'pointer' }}
                  >
                    {isCritical && (
                      <circle cx={cx} cy={cy} r={10} fill={workerColor} fillOpacity={0.2}>
                        <animate
                          attributeName="r"
                          values="8;14;8"
                          dur="1.5s"
                          repeatCount="indefinite"
                        />
                        <animate
                          attributeName="fill-opacity"
                          values="0.2;0;0.2"
                          dur="1.5s"
                          repeatCount="indefinite"
                        />
                      </circle>
                    )}
                    <circle
                      cx={cx}
                      cy={cy}
                      r={5}
                      fill={workerColor}
                      fillOpacity={0.9}
                      stroke="#0a0e1a"
                      strokeWidth={1}
                    />
                  </g>
                )
              })}
            </g>
          )
        })}
      </svg>

      {/* Worker tooltip */}
      {hoveredWorker && (
        <div
          className="absolute z-10 pointer-events-none bg-[#1f2937] border border-[#374151] rounded-lg p-3 shadow-xl text-xs min-w-[160px]"
          style={{
            left: Math.min(mousePos.x + 12, 300),
            top: mousePos.y - 60,
          }}
        >
          <p className="text-[#f9fafb] font-bold font-mono">{hoveredWorker.worker_id}</p>
          <p className="text-[#9ca3af]">{hoveredWorker.zone}</p>
          <p className="text-[#9ca3af]">{hoveredWorker.department}</p>
          <div className="mt-1 flex items-center gap-2">
            <span
              className="px-1.5 py-0.5 rounded text-[10px] font-bold"
              style={{
                backgroundColor: `${getRiskColor(hoveredWorker.risk_level)}22`,
                color: getRiskColor(hoveredWorker.risk_level),
                border: `1px solid ${getRiskColor(hoveredWorker.risk_level)}44`,
              }}
            >
              {hoveredWorker.risk_level}
            </span>
            <span className="text-[#9ca3af]">Score: {Math.round(hoveredWorker.risk_score)}</span>
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="mt-3 flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3 flex-wrap">
          {(['SAFE', 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] as RiskLevel[]).map((level) => (
            <div key={level} className="flex items-center gap-1">
              <span
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: RISK_COLORS[level] }}
              />
              <span className="text-[#6b7280] text-[10px]">{level}</span>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-1">
          <span className="w-3 h-3 rounded-full bg-red-500 animate-pulse" />
          <span className="text-[#6b7280] text-[10px]">CRITICAL worker</span>
        </div>
      </div>
    </div>
  )
}
