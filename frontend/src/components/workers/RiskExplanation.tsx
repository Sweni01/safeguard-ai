import type { RiskExplanationFactor } from '../../types'
import { TrendingUp } from 'lucide-react'

interface RiskExplanationProps {
  explanation: RiskExplanationFactor[]
  totalScore: number
}

export function RiskExplanation({ explanation, totalScore }: RiskExplanationProps) {
  const maxContribution = Math.max(...explanation.map((e) => e.contribution), 1)

  return (
    <div className="space-y-2">
      {explanation.map((item, i) => (
        <div key={i} className="group">
          <div className="flex items-start justify-between gap-2 mb-1">
            <div className="flex items-center gap-2 min-w-0">
              <TrendingUp size={13} className="text-red-400 flex-shrink-0 mt-0.5" />
              <span className="text-[#9ca3af] text-sm truncate">{item.factor}</span>
            </div>
            <span className="text-red-400 font-bold text-sm flex-shrink-0">
              +{item.contribution}
            </span>
          </div>
          <div className="ml-5">
            <div className="h-1.5 bg-[#374151] rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-orange-500 to-red-500 rounded-full transition-all"
                style={{ width: `${(item.contribution / maxContribution) * 100}%` }}
              />
            </div>
            {item.description && (
              <p className="text-[#6b7280] text-[11px] mt-0.5">{item.description}</p>
            )}
          </div>
        </div>
      ))}

      {/* Total */}
      <div className="mt-3 pt-3 border-t border-[#374151] flex items-center justify-between">
        <span className="text-[#9ca3af] text-sm font-medium">Total Risk Score</span>
        <span
          className={`text-lg font-bold ${
            totalScore >= 80
              ? 'text-red-400'
              : totalScore >= 60
              ? 'text-orange-400'
              : totalScore >= 40
              ? 'text-amber-400'
              : 'text-emerald-400'
          }`}
        >
          = {totalScore}
        </span>
      </div>
    </div>
  )
}
