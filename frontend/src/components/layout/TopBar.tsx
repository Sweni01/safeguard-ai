import { useState, useEffect } from 'react'
import { Shield, Wifi, WifiOff, Bell, LogOut, User } from 'lucide-react'
import { useAuthStore } from '../../store/authStore'
import { useWebSocket } from '../../hooks/useWebSocket'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { alertsApi } from '../../api/alerts'
import { format } from 'date-fns'
import type { LiveUpdatePayload } from '../../types'

export function TopBar() {
  const { user, clearAuth } = useAuthStore()
  const queryClient = useQueryClient()
  const [now, setNow] = useState(new Date())
  const [showUserMenu, setShowUserMenu] = useState(false)

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const { isConnected } = useWebSocket('ws://localhost:8000/ws/live-updates', {
    onMessage: (payload: LiveUpdatePayload) => {
      if (payload.type === 'kpi_update') {
        queryClient.invalidateQueries({ queryKey: ['kpis'] })
      } else if (payload.type === 'new_alert') {
        queryClient.invalidateQueries({ queryKey: ['alerts'] })
      } else if (payload.type === 'new_incident') {
        queryClient.invalidateQueries({ queryKey: ['incidents'] })
      } else if (payload.type === 'worker_update') {
        queryClient.invalidateQueries({ queryKey: ['workers'] })
      }
    },
  })

  const { data: activeAlerts } = useQuery({
    queryKey: ['alerts', 'active'],
    queryFn: alertsApi.getActive,
    refetchInterval: 15000,
  })

  const criticalCount = activeAlerts?.filter((a) => a.severity === 'CRITICAL').length ?? 0
  const totalActive = activeAlerts?.length ?? 0

  return (
    <header className="h-14 bg-[#111827] border-b border-[#374151] flex items-center px-6 gap-4 flex-shrink-0">
      {/* Brand */}
      <div className="flex items-center gap-2">
        <Shield className="text-blue-500" size={18} />
        <span className="text-[#f9fafb] font-semibold text-sm">SAFEGUARD AI</span>
      </div>

      {/* Live status */}
      <div className="flex items-center gap-1.5 ml-2">
        {isConnected ? (
          <>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 dot-pulse" />
            <Wifi size={13} className="text-emerald-400" />
            <span className="text-emerald-400 text-xs">LIVE</span>
          </>
        ) : (
          <>
            <WifiOff size={13} className="text-gray-500" />
            <span className="text-gray-500 text-xs">OFFLINE</span>
          </>
        )}
      </div>

      <div className="flex-1" />

      {/* Critical alerts indicator */}
      {criticalCount > 0 && (
        <div className="flex items-center gap-2 px-3 py-1 bg-red-600/20 border border-red-600/40 rounded-full critical-pulse">
          <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
          <span className="text-red-400 text-xs font-semibold">{criticalCount} CRITICAL</span>
        </div>
      )}

      {/* Alert count */}
      {totalActive > 0 && (
        <div className="flex items-center gap-1.5 text-amber-400">
          <Bell size={14} />
          <span className="text-xs font-medium">{totalActive}</span>
        </div>
      )}

      {/* Time */}
      <div className="text-[#9ca3af] text-sm font-mono">{format(now, 'HH:mm:ss')}</div>

      {/* User menu */}
      <div className="relative">
        <button
          onClick={() => setShowUserMenu((p) => !p)}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-white/5 transition-colors"
        >
          <User size={14} className="text-[#9ca3af]" />
          <span className="text-[#9ca3af] text-sm">{user?.username ?? 'User'}</span>
        </button>
        {showUserMenu && (
          <div className="absolute right-0 top-full mt-1 w-44 bg-[#1f2937] border border-[#374151] rounded-lg shadow-xl z-50">
            <div className="px-3 py-2 border-b border-[#374151]">
              <p className="text-[#f9fafb] text-sm font-medium">{user?.full_name}</p>
              <p className="text-[#6b7280] text-xs capitalize">{user?.role?.replace('_', ' ')}</p>
            </div>
            <button
              onClick={() => {
                clearAuth()
                window.location.href = '/login'
              }}
              className="w-full flex items-center gap-2 px-3 py-2 text-red-400 hover:bg-red-500/10 text-sm transition-colors"
            >
              <LogOut size={13} />
              <span>Sign Out</span>
            </button>
          </div>
        )}
      </div>
    </header>
  )
}
