import type { IncidentStatus } from '../../types'
import clsx from 'clsx'

interface StatusBadgeProps {
  status: IncidentStatus
  className?: string
}

const STATUS_CONFIG: Record<IncidentStatus, { label: string; className: string }> = {
  OPEN: {
    label: 'Open',
    className: 'bg-red-500/15 text-red-400 border-red-500/30',
  },
  ACKNOWLEDGED: {
    label: 'Acknowledged',
    className: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  },
  INVESTIGATING: {
    label: 'Investigating',
    className: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
  },
  RESOLVED: {
    label: 'Resolved',
    className: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  },
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status]
  return (
    <span
      className={clsx(
        'inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border',
        config.className,
        className,
      )}
    >
      {config.label}
    </span>
  )
}
