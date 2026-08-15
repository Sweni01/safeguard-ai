import { Link } from 'react-router-dom'
import type { WorkerListItem, PPEData, FatigueData } from '../../types'
import { RiskBadge } from './RiskBadge'
import { PPEStatus } from './PPEStatus'
import { formatDuration } from '../../utils/formatters'
import clsx from 'clsx'

interface WorkerCardProps {
  worker: WorkerListItem & { ppe?: PPEData; fatigue?: FatigueData }
  compact?: boolean
}

export function WorkerCard({ worker, compact = false }: WorkerCardProps) {
  const isCritical = worker.risk_level === 'CRITICAL'
  const isHigh = worker.risk_level === 'HIGH'

  return (
    <Link
      to={`/workers/${worker.worker_id}`}
      className={clsx(
        'block p-3 rounded-lg border transition-all hover:border-blue-500/40',
        isCritical
          ? 'bg-red-600/10 border-red-600/40 critical-pulse'
          : isHigh
          ? 'bg-red-500/5 border-red-500/30'
          : 'bg-[#1f2937] border-[#374151]',
      )}
    >
      <div className="flex items-start justify-between mb-2">
        <div>
          <p className="text-[#f9fafb] font-bold text-sm">{worker.worker_id}</p>
          <p className="text-[#6b7280] text-xs">{worker.zone}</p>
        </div>
        <RiskBadge level={worker.risk_level} score={worker.risk_score} showScore />
      </div>

      {/* Risk score bar */}
      <div className="mb-2">
        <div className="h-1.5 bg-[#374151] rounded-full overflow-hidden">
          <div
            className={clsx(
              'h-full rounded-full transition-all',
              isCritical
                ? 'bg-red-500'
                : isHigh
                ? 'bg-red-400'
                : worker.risk_level === 'MEDIUM'
                ? 'bg-orange-400'
                : worker.risk_level === 'LOW'
                ? 'bg-amber-400'
                : 'bg-emerald-400',
            )}
            style={{ width: `${Math.min(worker.risk_score, 100)}%` }}
          />
        </div>
      </div>

      {!compact && (
        <>
          {/* PPE compact icons */}
          {worker.ppe && (
            <div className="mb-2">
              <PPEStatus ppe={worker.ppe} compact />
            </div>
          )}

          {/* Fatigue bar */}
          {worker.fatigue && (
            <div className="flex items-center gap-2">
              <span className="text-[#6b7280] text-[10px] w-12">Fatigue</span>
              <div className="flex-1 h-1 bg-[#374151] rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    worker.fatigue.score >= 70 ? 'bg-red-500' : worker.fatigue.score >= 50 ? 'bg-amber-400' : 'bg-emerald-400'
                  }`}
                  style={{ width: `${worker.fatigue.score}%` }}
                />
              </div>
              <span className="text-[#9ca3af] text-[10px] w-8 text-right">{worker.fatigue.score}</span>
            </div>
          )}
          {worker.fatigue && (
            <p className="text-[#6b7280] text-[10px] mt-1">
              {formatDuration(worker.fatigue.work_duration_minutes)} on shift
            </p>
          )}
        </>
      )}
    </Link>
  )
}
