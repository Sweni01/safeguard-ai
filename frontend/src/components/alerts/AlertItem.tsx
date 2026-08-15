import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { alertsApi } from '../../api/alerts'
import { SeverityBadge } from '../common/SeverityBadge'
import { formatTimeAgo } from '../../utils/formatters'
import { CheckCircle, Globe } from 'lucide-react'
import type { Alert } from '../../types'
import toast from 'react-hot-toast'
import clsx from 'clsx'

interface AlertItemProps {
  alert: Alert
}

export function AlertItem({ alert }: AlertItemProps) {
  const [showGu, setShowGu] = useState(false)
  const queryClient = useQueryClient()

  const ackMutation = useMutation({
    mutationFn: () => alertsApi.acknowledge(alert.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['alerts'] })
      toast.success('Alert acknowledged')
    },
  })

  const isCritical = alert.severity === 'CRITICAL'

  return (
    <div
      className={clsx(
        'p-4 rounded-lg border transition-all',
        isCritical
          ? 'bg-red-600/10 border-red-600/30'
          : alert.severity === 'HIGH'
          ? 'bg-red-500/5 border-red-500/20'
          : alert.acknowledged
          ? 'bg-[#111827] border-[#374151] opacity-60'
          : 'bg-[#1f2937] border-[#374151]',
      )}
    >
      <div className="flex items-start gap-3">
        <SeverityBadge severity={alert.severity} pulse={isCritical && !alert.acknowledged} />
        <div className="flex-1 min-w-0">
          <p className="text-[#f9fafb] text-sm font-medium">
            {showGu && alert.message_gu ? alert.message_gu : alert.message}
          </p>
          <div className="flex items-center gap-3 mt-1 text-xs text-[#6b7280]">
            {alert.worker_id && <span className="font-mono text-blue-400">{alert.worker_id}</span>}
            {alert.zone && <span>{alert.zone}</span>}
            <span>{formatTimeAgo(alert.timestamp)}</span>
          </div>
          {alert.escalation_chain && alert.escalation_chain.length > 0 && (
            <p className="text-[#6b7280] text-xs mt-1">
              Escalated to: {alert.escalation_chain.join(' → ')}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {alert.message_gu && (
            <button
              onClick={() => setShowGu((p) => !p)}
              title="Toggle Gujarati"
              className={clsx(
                'flex items-center gap-1 px-2 py-1 rounded text-xs transition-colors border',
                showGu
                  ? 'bg-blue-500/20 border-blue-500/40 text-blue-400'
                  : 'bg-white/5 border-[#374151] text-[#6b7280] hover:text-[#9ca3af]',
              )}
            >
              <Globe size={11} />
              {showGu ? 'GU' : 'EN'}
            </button>
          )}
          {!alert.acknowledged && (
            <button
              onClick={() => ackMutation.mutate()}
              disabled={ackMutation.isPending}
              className="flex items-center gap-1 px-2 py-1 rounded text-xs bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20 transition-colors disabled:opacity-50"
            >
              <CheckCircle size={11} />
              Ack
            </button>
          )}
          {alert.acknowledged && (
            <span className="text-emerald-400 text-xs flex items-center gap-1">
              <CheckCircle size={11} />
              Acked
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
