import { useQuery } from '@tanstack/react-query'
import { workersApi } from '../../api/workers'
import { RiskBadge } from '../workers/RiskBadge'
import { Link } from 'react-router-dom'
import { Users } from 'lucide-react'
import { formatPercent } from '../../utils/formatters'
import clsx from 'clsx'

export function LiveWorkerFeed() {
  const { data: workers = [], isLoading } = useQuery({
    queryKey: ['workers', 'live'],
    queryFn: workersApi.getLive,
    refetchInterval: 10000,
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-32">
        <p className="text-[#6b7280] text-sm">Connecting to live feed...</p>
      </div>
    )
  }

  if (workers.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-32 gap-2">
        <Users size={24} className="text-[#374151]" />
        <p className="text-[#6b7280] text-sm">No workers online</p>
      </div>
    )
  }

  return (
    <div className="space-y-1.5 max-h-[340px] overflow-y-auto pr-1">
      {workers.map((worker) => {
        const isCritical = worker.risk_level === 'CRITICAL'
        return (
          <Link
            key={worker.worker_id}
            to={`/workers/${worker.worker_id}`}
            className={clsx(
              'flex items-center gap-3 p-2.5 rounded-lg border transition-all hover:border-blue-500/30',
              isCritical
                ? 'bg-red-600/10 border-red-600/30'
                : 'bg-[#1f2937] border-[#374151]',
            )}
          >
            {/* Risk indicator dot */}
            <span
              className={clsx(
                'w-2 h-2 rounded-full flex-shrink-0',
                isCritical ? 'bg-red-500 dot-pulse' : 'bg-emerald-400',
              )}
            />

            {/* Worker info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[#f9fafb] font-mono font-bold text-xs">{worker.worker_id}</span>
                <span className="text-[#6b7280] text-[10px] truncate">{worker.zone}</span>
              </div>
              <div className="flex items-center gap-2 mt-0.5">
                <div className="flex-1 h-1 bg-[#374151] rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      worker.fatigue_score >= 70
                        ? 'bg-red-500'
                        : worker.fatigue_score >= 50
                        ? 'bg-amber-400'
                        : 'bg-emerald-400'
                    }`}
                    style={{ width: `${worker.fatigue_score}%` }}
                  />
                </div>
                <span className="text-[#6b7280] text-[10px] w-12">PPE {formatPercent(worker.ppe_compliance, 0)}</span>
              </div>
            </div>

            {/* Risk badge */}
            <RiskBadge level={worker.risk_level} score={worker.risk_score} showScore size="sm" />
          </Link>
        )
      })}
    </div>
  )
}
