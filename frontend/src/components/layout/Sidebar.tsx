import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  AlertTriangle,
  Bell,
  BarChart3,
  Map,
  Cpu,
  Settings,
  Shield,
  MessageSquare,
} from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { alertsApi } from '../../api/alerts'
import clsx from 'clsx'

interface SidebarProps {
  onOpenAI: () => void
}

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/workers', icon: Users, label: 'Workers' },
  { to: '/incidents', icon: AlertTriangle, label: 'Incidents' },
  { to: '/alerts', icon: Bell, label: 'Alerts' },
  { to: '/analytics', icon: BarChart3, label: 'Analytics' },
  { to: '/map', icon: Map, label: 'Safety Map' },
  { to: '/simulation', icon: Cpu, label: 'Simulation' },
  { to: '/admin', icon: Settings, label: 'Admin' },
]

export function Sidebar({ onOpenAI }: SidebarProps) {
  const { data: activeAlerts } = useQuery({
    queryKey: ['alerts', 'active'],
    queryFn: alertsApi.getActive,
    refetchInterval: 15000,
  })

  const activeCount = activeAlerts?.length ?? 0

  return (
    <aside className="w-56 flex-shrink-0 bg-[#111827] border-r border-[#374151] flex flex-col">
      {/* Logo */}
      <div className="px-4 py-5 border-b border-[#374151]">
        <div className="flex items-center gap-2">
          <Shield className="text-blue-500" size={24} />
          <div>
            <p className="text-[#f9fafb] font-bold text-sm leading-tight">SAFEGUARD AI</p>
            <p className="text-[#6b7280] text-[10px] uppercase tracking-wider">Safety Command</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 overflow-y-auto">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              clsx(
                'flex items-center gap-3 px-4 py-2.5 text-sm transition-colors relative',
                isActive
                  ? 'bg-blue-500/10 text-blue-400 border-r-2 border-blue-500'
                  : 'text-[#9ca3af] hover:text-[#f9fafb] hover:bg-white/5',
              )
            }
          >
            <Icon size={16} />
            <span>{label}</span>
            {label === 'Alerts' && activeCount > 0 && (
              <span className="ml-auto bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                {activeCount > 99 ? '99+' : activeCount}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* AI Assistant button */}
      <div className="p-4 border-t border-[#374151]">
        <button
          onClick={onOpenAI}
          className="w-full flex items-center gap-2 px-3 py-2.5 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 rounded-lg text-blue-400 text-sm transition-colors"
        >
          <MessageSquare size={15} />
          <span>AI Safety Assistant</span>
        </button>
        <p className="text-[#4b5563] text-[10px] text-center mt-2">
          Ankleshwar Industrial Region
        </p>
      </div>
    </aside>
  )
}
