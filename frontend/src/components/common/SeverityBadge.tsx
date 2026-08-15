import type { Severity } from '../../types'
import clsx from 'clsx'

interface SeverityBadgeProps {
  severity: Severity
  className?: string
  pulse?: boolean
}

const SEVERITY_CONFIG: Record<Severity, { label: string; className: string }> = {
  CRITICAL: {
    label: 'CRITICAL',
    className: 'bg-red-600/20 text-red-400 border-red-600/40',
  },
  HIGH: {
    label: 'HIGH',
    className: 'bg-red-500/15 text-red-400 border-red-500/30',
  },
  MEDIUM: {
    label: 'MEDIUM',
    className: 'bg-orange-500/15 text-orange-400 border-orange-500/30',
  },
  LOW: {
    label: 'LOW',
    className: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  },
  INFO: {
    label: 'INFO',
    className: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
  },
}

export function SeverityBadge({ severity, className, pulse }: SeverityBadgeProps) {
  const config = SEVERITY_CONFIG[severity]
  return (
    <span
      className={clsx(
        'inline-flex items-center px-2 py-0.5 rounded text-xs font-bold border tracking-wide',
        config.className,
        pulse && severity === 'CRITICAL' && 'animate-pulse',
        className,
      )}
    >
      {config.label}
    </span>
  )
}
