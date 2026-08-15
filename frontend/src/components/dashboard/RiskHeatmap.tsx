import { useQuery } from '@tanstack/react-query'
import { zonesApi } from '../../api/zones'
import { getRiskColor } from '../../utils/riskColors'
import type { RiskLevel } from '../../types'

const ZONE_LAYOUT = [
  { id: 'A', x: 20, y: 20, w: 140, h: 90, label: 'Zone A\nProduction' },
  { id: 'B', x: 175, y: 20, w: 140, h: 90, label: 'Zone B\nChemical' },
  { id: 'C', x: 330, y: 20, w: 100, h: 140, label: 'Zone C\nRestricted' },
  { id: 'D', x: 20, y: 125, w: 140, h: 90, label: 'Zone D\nPharma' },
  { id: 'E', x: 175, y: 125, w: 140, h: 90, label: 'Zone E\nMaint.' },
  { id: 'F', x: 330, y: 175, w: 100, h: 90, label: 'Zone F\nHazardous' },
  { id: 'G', x: 20, y: 230, w: 140, h: 60, label: 'Assembly' },
  { id: 'H', x: 175, y: 230, w: 140, h: 60, label: 'Exit' },
]

const RISK_OPACITY: Record<RiskLevel, number> = {
  SAFE: 0.15,
  LOW: 0.2,
  MEDIUM: 0.3,
  HIGH: 0.4,
  CRITICAL: 0.55,
}

export function RiskHeatmap() {
  const { data: zones = [] } = useQuery({
    queryKey: ['zones'],
    queryFn: zonesApi.list,
    refetchInterval: 30000,
  })

  const zoneRiskMap = new Map(zones.map((z) => [z.zone_id, z]))

  return (
    <div className="flex flex-col gap-2">
      <svg viewBox="0 0 445 305" className="w-full rounded-lg border border-[#374151] bg-[#0a0e1a]">
        {ZONE_LAYOUT.map((zone) => {
          const zoneData = zoneRiskMap.get(zone.id) ?? zoneRiskMap.get(`Zone ${zone.id}`)
          const riskLevel: RiskLevel = (zoneData?.risk_level as RiskLevel) ?? 'SAFE'
          const color = getRiskColor(riskLevel)
          const opacity = RISK_OPACITY[riskLevel]
          const lines = zone.label.split('\n')

          return (
            <g key={zone.id}>
              <rect
                x={zone.x}
                y={zone.y}
                width={zone.w}
                height={zone.h}
                rx={4}
                fill={color}
                fillOpacity={opacity}
                stroke={color}
                strokeOpacity={0.5}
                strokeWidth={1}
              />
              {lines.map((line, i) => (
                <text
                  key={i}
                  x={zone.x + zone.w / 2}
                  y={zone.y + zone.h / 2 + (i - (lines.length - 1) / 2) * 14}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill={color}
                  fontSize={10}
                  fontWeight={i === 0 ? 'bold' : 'normal'}
                  opacity={0.9}
                >
                  {line}
                </text>
              ))}
              {(zoneData?.active_alerts ?? 0) > 0 && (
                <>
                  <circle
                    cx={zone.x + zone.w - 10}
                    cy={zone.y + 10}
                    r={8}
                    fill="#dc2626"
                    fillOpacity={0.9}
                  />
                  <text
                    x={zone.x + zone.w - 10}
                    y={zone.y + 10}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill="white"
                    fontSize={8}
                    fontWeight="bold"
                  >
                    {zoneData?.active_alerts}
                  </text>
                </>
              )}
            </g>
          )
        })}
      </svg>

      {/* Legend */}
      <div className="flex items-center gap-3 flex-wrap">
        {(['SAFE', 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] as RiskLevel[]).map((level) => (
          <div key={level} className="flex items-center gap-1">
            <span
              className="w-3 h-3 rounded-sm"
              style={{ backgroundColor: getRiskColor(level), opacity: 0.8 }}
            />
            <span className="text-[#6b7280] text-[10px]">{level}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
