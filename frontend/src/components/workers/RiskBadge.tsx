import type { RiskLevel } from '../../types'
import { getRiskColor } from '../../utils/riskColors'
import clsx from 'clsx'

interface RiskBadgeProps {
  score?: number
  level: RiskLevel
  showScore?: boolean
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const LEVEL_BG: Record<RiskLevel, string> = {
  SAFE: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
  LOW: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
  MEDIUM: 'bg-orange-500/10 border-orange-500/30 text-orange-400',
  HIGH: 'bg-red-500/10 border-red-500/30 text-red-400',
  CRITICAL: 'bg-red-600/20 border-red-600/50 text-red-400',
}

export function RiskBadge({ score, level, showScore = false, size = 'md', className }: RiskBadgeProps) {
  const isCritical = level === 'CRITICAL'
  const sizeClass = {
    sm: 'px-1.5 py-0.5 text-[10px]',
    md: 'px-2 py-0.5 text-xs',
    lg: 'px-3 py-1 text-sm',
  }[size]

  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 rounded font-bold border',
        LEVEL_BG[level],
        sizeClass,
        isCritical && 'animate-pulse',
        className,
      )}
    >
      <span
        className="w-1.5 h-1.5 rounded-full flex-shrink-0"
        style={{ backgroundColor: getRiskColor(level) }}
      />
      {showScore && score !== undefined && <span>{score}</span>}
      <span>{level}</span>
    </span>
  )
}
