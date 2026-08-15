import { CheckCircle, XCircle } from 'lucide-react'
import type { PPEData } from '../../types'

interface PPEStatusProps {
  ppe: PPEData
  compact?: boolean
}

const PPE_ITEMS: { key: keyof PPEData; label: string; emoji: string }[] = [
  { key: 'helmet', label: 'Helmet', emoji: '⛑️' },
  { key: 'safety_vest', label: 'Safety Vest', emoji: '🦺' },
  { key: 'gloves', label: 'Gloves', emoji: '🧤' },
  { key: 'goggles', label: 'Goggles', emoji: '🥽' },
  { key: 'safety_shoes', label: 'Safety Shoes', emoji: '👢' },
  { key: 'mask', label: 'Mask', emoji: '😷' },
]

export function PPEStatus({ ppe, compact = false }: PPEStatusProps) {
  if (compact) {
    return (
      <div className="flex items-center gap-1">
        {PPE_ITEMS.slice(0, 4).map(({ key, label }) => {
          const worn = Boolean(ppe[key])
          return (
            <span
              key={key}
              title={`${label}: ${worn ? 'OK' : 'VIOLATION'}`}
              className={`w-5 h-5 rounded text-[10px] flex items-center justify-center font-bold ${
                worn ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'
              }`}
            >
              {key === 'helmet' ? 'H' : key === 'safety_vest' ? 'V' : key === 'gloves' ? 'G' : 'O'}
            </span>
          )
        })}
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {PPE_ITEMS.map(({ key, label, emoji }) => {
        const worn = Boolean(ppe[key])
        return (
          <div key={key} className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-base">{emoji}</span>
              <span className="text-[#9ca3af] text-sm">{label}</span>
            </div>
            <div className={`flex items-center gap-1.5 text-sm font-medium ${worn ? 'text-emerald-400' : 'text-red-400'}`}>
              {worn ? (
                <>
                  <CheckCircle size={14} />
                  <span>OK</span>
                </>
              ) : (
                <>
                  <XCircle size={14} />
                  <span>VIOLATION</span>
                </>
              )}
            </div>
          </div>
        )
      })}
      <div className="mt-3 pt-3 border-t border-[#374151]">
        <div className="flex items-center justify-between mb-1">
          <span className="text-[#9ca3af] text-sm">Compliance</span>
          <span
            className={`text-sm font-bold ${
              ppe.compliance_percentage >= 80
                ? 'text-emerald-400'
                : ppe.compliance_percentage >= 60
                ? 'text-amber-400'
                : 'text-red-400'
            }`}
          >
            {Math.round(ppe.compliance_percentage)}%
          </span>
        </div>
        <div className="h-1.5 bg-[#374151] rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${
              ppe.compliance_percentage >= 80
                ? 'bg-emerald-500'
                : ppe.compliance_percentage >= 60
                ? 'bg-amber-500'
                : 'bg-red-500'
            }`}
            style={{ width: `${ppe.compliance_percentage}%` }}
          />
        </div>
      </div>
    </div>
  )
}
