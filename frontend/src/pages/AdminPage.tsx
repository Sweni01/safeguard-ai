import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { zonesApi, adminApi } from '../api/zones'
import { PageLoader } from '../components/common/LoadingSpinner'
import { Settings, Save, Edit3, Shield } from 'lucide-react'
import type { RiskWeights, SystemSettings, Zone } from '../types'
import toast from 'react-hot-toast'
import clsx from 'clsx'

type Tab = 'weights' | 'zones' | 'settings'

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<Tab>('weights')
  const queryClient = useQueryClient()

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 className="text-xl font-bold text-[#f9fafb] flex items-center gap-2">
          <Settings size={18} className="text-blue-400" />
          Admin Panel
        </h1>
        <p className="text-[#6b7280] text-sm">System configuration and risk calibration</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-[#111827] border border-[#374151] rounded-xl p-1 w-fit">
        {(
          [
            { key: 'weights', label: 'Risk Weights' },
            { key: 'zones', label: 'Zone Config' },
            { key: 'settings', label: 'System Settings' },
          ] as { key: Tab; label: string }[]
        ).map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={clsx(
              'px-4 py-2 rounded-lg text-sm font-medium transition-colors',
              activeTab === key
                ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                : 'text-[#9ca3af] hover:text-[#f9fafb]',
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {activeTab === 'weights' && <RiskWeightsTab queryClient={queryClient} />}
      {activeTab === 'zones' && <ZoneConfigTab />}
      {activeTab === 'settings' && <SystemSettingsTab queryClient={queryClient} />}
    </div>
  )
}

function RiskWeightsTab({ queryClient }: { queryClient: ReturnType<typeof useQueryClient> }) {
  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'risk-weights'],
    queryFn: adminApi.getRiskWeights,
  })

  const [weights, setWeights] = useState<RiskWeights | null>(null)

  useEffect(() => {
    if (data) setWeights(data)
  }, [data])

  const mutation = useMutation({
    mutationFn: adminApi.updateRiskWeights,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'risk-weights'] })
      toast.success('Risk weights updated')
    },
    onError: () => toast.error('Failed to update weights'),
  })

  if (isLoading || !weights) return <PageLoader />

  const total = Object.values(weights).reduce((s, v) => s + v, 0)
  const isValid = Math.abs(total - 100) < 0.1

  const weightItems: { key: keyof RiskWeights; label: string; color: string }[] = [
    { key: 'ppe_weight', label: 'PPE Compliance', color: '#10b981' },
    { key: 'fatigue_weight', label: 'Fatigue Risk', color: '#f97316' },
    { key: 'behavior_weight', label: 'Behavior Events', color: '#ef4444' },
    { key: 'environmental_weight', label: 'Environmental Risk', color: '#8b5cf6' },
    { key: 'exposure_weight', label: 'Zone Exposure', color: '#3b82f6' },
  ]

  return (
    <div className="bg-[#111827] border border-[#374151] rounded-xl p-6 max-w-2xl">
      <h3 className="text-[#f9fafb] font-semibold text-sm mb-5 flex items-center gap-2">
        <Shield size={14} className="text-blue-400" />
        Risk Score Weight Configuration
      </h3>

      <div className="space-y-5">
        {weightItems.map(({ key, label, color }) => (
          <div key={key}>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[#9ca3af] text-sm">{label}</label>
              <span className="font-bold text-sm" style={{ color }}>
                {weights[key]}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={weights[key]}
              onChange={(e) =>
                setWeights((prev) =>
                  prev ? { ...prev, [key]: parseInt(e.target.value) } : null,
                )
              }
              className="w-full h-2 rounded-full appearance-none cursor-pointer"
              style={{ accentColor: color }}
            />
          </div>
        ))}
      </div>

      <div className="mt-5 pt-4 border-t border-[#374151] flex items-center justify-between">
        <div>
          <span
            className={`text-sm font-medium ${isValid ? 'text-emerald-400' : 'text-red-400'}`}
          >
            Total: {total.toFixed(0)}%
          </span>
          {!isValid && <span className="text-red-400 text-xs ml-2">(must equal 100%)</span>}
        </div>
        <button
          onClick={() => mutation.mutate(weights)}
          disabled={!isValid || mutation.isPending}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm rounded-lg transition-colors"
        >
          <Save size={13} />
          Save Weights
        </button>
      </div>
    </div>
  )
}

function ZoneConfigTab() {
  const { data: zones = [], isLoading } = useQuery({
    queryKey: ['zones'],
    queryFn: zonesApi.list,
  })

  const [editing, setEditing] = useState<string | null>(null)
  const [editData, setEditData] = useState<Partial<Zone>>({})
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: ({ zoneId, data }: { zoneId: string; data: Partial<Zone> }) =>
      zonesApi.update(zoneId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['zones'] })
      toast.success('Zone updated')
      setEditing(null)
    },
    onError: () => toast.error('Failed to update zone'),
  })

  if (isLoading) return <PageLoader />

  return (
    <div className="bg-[#111827] border border-[#374151] rounded-xl overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-[#374151]">
            {['Zone ID', 'Name', 'Type', 'Risk Level', 'Capacity', 'Occupancy', 'Actions'].map(
              (h) => (
                <th
                  key={h}
                  className="px-4 py-3 text-left text-xs font-semibold text-[#6b7280] uppercase tracking-wider"
                >
                  {h}
                </th>
              ),
            )}
          </tr>
        </thead>
        <tbody>
          {zones.map((zone) => (
            <tr key={zone.id} className="border-b border-[#374151]/50 hover:bg-white/3 transition-colors">
              <td className="px-4 py-3 font-mono text-blue-400 font-medium">{zone.zone_id}</td>
              <td className="px-4 py-3 text-[#f9fafb]">{zone.name}</td>
              <td className="px-4 py-3 text-[#9ca3af]">{zone.zone_type}</td>
              <td className="px-4 py-3">
                {editing === zone.zone_id ? (
                  <select
                    value={editData.risk_level ?? zone.risk_level}
                    onChange={(e) =>
                      setEditData((prev) => ({ ...prev, risk_level: e.target.value as Zone['risk_level'] }))
                    }
                    className="bg-[#1f2937] border border-[#374151] rounded px-2 py-1 text-xs text-[#f9fafb] outline-none"
                  >
                    {['SAFE', 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].map((l) => (
                      <option key={l} value={l}>
                        {l}
                      </option>
                    ))}
                  </select>
                ) : (
                  <span
                    className={clsx(
                      'text-xs font-bold px-2 py-0.5 rounded border',
                      zone.risk_level === 'CRITICAL'
                        ? 'bg-red-600/20 text-red-400 border-red-600/40'
                        : zone.risk_level === 'HIGH'
                        ? 'bg-red-500/10 text-red-400 border-red-500/30'
                        : zone.risk_level === 'MEDIUM'
                        ? 'bg-orange-500/10 text-orange-400 border-orange-500/30'
                        : zone.risk_level === 'LOW'
                        ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                        : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
                    )}
                  >
                    {zone.risk_level}
                  </span>
                )}
              </td>
              <td className="px-4 py-3 text-[#9ca3af]">{zone.max_capacity}</td>
              <td className="px-4 py-3 text-[#9ca3af]">
                {zone.current_occupancy}/{zone.max_capacity}
              </td>
              <td className="px-4 py-3">
                {editing === zone.zone_id ? (
                  <div className="flex gap-2">
                    <button
                      onClick={() =>
                        mutation.mutate({ zoneId: zone.zone_id, data: editData })
                      }
                      disabled={mutation.isPending}
                      className="text-xs text-emerald-400 hover:text-emerald-300 transition-colors"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setEditing(null)}
                      className="text-xs text-[#6b7280] hover:text-[#9ca3af] transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      setEditing(zone.zone_id)
                      setEditData({ risk_level: zone.risk_level })
                    }}
                    className="flex items-center gap-1 text-blue-400 hover:text-blue-300 text-xs transition-colors"
                  >
                    <Edit3 size={11} />
                    Edit
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function SystemSettingsTab({ queryClient }: { queryClient: ReturnType<typeof useQueryClient> }) {
  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'settings'],
    queryFn: adminApi.getSystemSettings,
  })

  const [settings, setSettings] = useState<SystemSettings | null>(null)

  useEffect(() => {
    if (data) setSettings(data)
  }, [data])

  const mutation = useMutation({
    mutationFn: adminApi.updateSystemSettings,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'settings'] })
      toast.success('Settings saved')
    },
    onError: () => toast.error('Failed to save settings'),
  })

  if (isLoading || !settings) return <PageLoader />

  return (
    <div className="bg-[#111827] border border-[#374151] rounded-xl p-6 max-w-2xl space-y-5">
      <h3 className="text-[#f9fafb] font-semibold text-sm">System Thresholds & Configuration</h3>

      <div className="space-y-4">
        <div>
          <label className="text-[#9ca3af] text-sm block mb-1.5">
            Fatigue Alert Threshold: <span className="text-amber-400 font-bold">{settings.fatigue_alert_threshold}</span>
          </label>
          <input
            type="range"
            min={0}
            max={100}
            value={settings.fatigue_alert_threshold}
            onChange={(e) =>
              setSettings((p) => p ? { ...p, fatigue_alert_threshold: parseInt(e.target.value) } : null)
            }
            className="w-full"
            style={{ accentColor: '#f59e0b' }}
          />
          <p className="text-[#6b7280] text-xs mt-1">Alert triggered when fatigue score exceeds this value</p>
        </div>

        <div>
          <label className="text-[#9ca3af] text-sm block mb-1.5">
            PPE Compliance Alert Threshold: <span className="text-orange-400 font-bold">{settings.ppe_compliance_alert_threshold}%</span>
          </label>
          <input
            type="range"
            min={0}
            max={100}
            value={settings.ppe_compliance_alert_threshold}
            onChange={(e) =>
              setSettings((p) => p ? { ...p, ppe_compliance_alert_threshold: parseInt(e.target.value) } : null)
            }
            className="w-full"
            style={{ accentColor: '#f97316' }}
          />
          <p className="text-[#6b7280] text-xs mt-1">Alert triggered when PPE compliance falls below this value</p>
        </div>

        <div>
          <label className="text-[#9ca3af] text-sm block mb-1.5">
            Simulation Speed: <span className="text-blue-400 font-bold">{settings.simulation_speed}x</span>
          </label>
          <input
            type="range"
            min={0.5}
            max={5}
            step={0.5}
            value={settings.simulation_speed}
            onChange={(e) =>
              setSettings((p) => p ? { ...p, simulation_speed: parseFloat(e.target.value) } : null)
            }
            className="w-full"
            style={{ accentColor: '#3b82f6' }}
          />
        </div>

        <div className="flex items-center justify-between p-3 bg-[#1f2937] rounded-lg">
          <div>
            <p className="text-[#f9fafb] text-sm">Auto Escalation</p>
            <p className="text-[#6b7280] text-xs">Automatically escalate unacknowledged critical alerts</p>
          </div>
          <button
            onClick={() =>
              setSettings((p) => p ? { ...p, auto_escalation_enabled: !p.auto_escalation_enabled } : null)
            }
            className={clsx(
              'w-11 h-6 rounded-full transition-colors relative',
              settings.auto_escalation_enabled ? 'bg-blue-500' : 'bg-[#374151]',
            )}
          >
            <span
              className={clsx(
                'absolute top-1 w-4 h-4 bg-white rounded-full transition-transform',
                settings.auto_escalation_enabled ? 'translate-x-6' : 'translate-x-1',
              )}
            />
          </button>
        </div>

        <div>
          <label className="text-[#9ca3af] text-sm block mb-1.5">
            Escalation Timeout: <span className="text-purple-400 font-bold">{settings.escalation_timeout_minutes} min</span>
          </label>
          <input
            type="range"
            min={5}
            max={60}
            step={5}
            value={settings.escalation_timeout_minutes}
            onChange={(e) =>
              setSettings((p) => p ? { ...p, escalation_timeout_minutes: parseInt(e.target.value) } : null)
            }
            className="w-full"
            style={{ accentColor: '#8b5cf6' }}
          />
        </div>
      </div>

      <div className="pt-3 border-t border-[#374151]">
        <button
          onClick={() => settings && mutation.mutate(settings)}
          disabled={mutation.isPending}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm rounded-lg transition-colors"
        >
          <Save size={13} />
          Save Settings
        </button>
      </div>
    </div>
  )
}
