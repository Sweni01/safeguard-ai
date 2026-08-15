import type { ReactNode } from 'react'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'
import clsx from 'clsx'

interface KPICardProps {
  title: string
  value: string | number
  subtitle?: string
  trend?: number
  icon: ReactNode
  color?: 'blue' | 'red' | 'green' | 'amber' | 'orange'
  pulse?: boolean
}

const COLOR_MAP = {
  blue: { border: 'border-blue-500/30', icon: 'text-blue-400', bg: 'bg-blue-500/5', value: 'text-blue-400' },
  red: { border: 'border-red-500/30', icon: 'text-red-400', bg: 'bg-red-500/5', value: 'text-red-400' },
  green: { border: 'border-emerald-500/30', icon: 'text-emerald-400', bg: 'bg-emerald-500/5', value: 'text-emerald-400' },
  amber: { border: 'border-amber-500/30', icon: 'text-amber-400', bg: 'bg-amber-500/5', value: 'text-amber-400' },
  orange: { border: 'border-orange-500/30', icon: 'text-orange-400', bg: 'bg-orange-500/5', value: 'text-orange-400' },
}

export function KPICard({ title, value, subtitle, trend, icon, color = 'blue', pulse }: KPICardProps) {
  const c = COLOR_MAP[color]

  return (
    <div
      className={clsx(
        'bg-[#111827] rounded-xl border p-4 flex flex-col gap-2 transition-all',
        c.border,
        pulse && 'animate-pulse',
      )}
    >
      <div className="flex items-start justify-between">
        <p className="text-[#9ca3af] text-xs font-medium uppercase tracking-wider">{title}</p>
        <span className={clsx('p-1.5 rounded-lg', c.bg, c.icon)}>{icon}</span>
      </div>

      <div className="flex items-end gap-2">
        <p className={clsx('text-3xl font-bold tabular-nums', c.value)}>{value}</p>
        {trend !== undefined && trend !== 0 && (
          <span
            className={clsx(
              'flex items-center gap-0.5 text-xs mb-1',
              trend > 0 ? 'text-red-400' : 'text-emerald-400',
            )}
          >
            {trend > 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {Math.abs(trend)}
          </span>
        )}
        {trend === 0 && (
          <span className="flex items-center text-[#6b7280] text-xs mb-1">
            <Minus size={12} />
          </span>
        )}
      </div>

      {subtitle && <p className="text-[#6b7280] text-xs">{subtitle}</p>}
    </div>
  )
}
