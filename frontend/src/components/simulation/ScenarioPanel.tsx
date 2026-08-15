import { useQuery } from '@tanstack/react-query'
import { simulationApi } from '../../api/simulation'
import { getRiskColor } from '../../utils/riskColors'
import type { RiskLevel } from '../../types'
import clsx from 'clsx'

interface ScenarioPanelProps {
  onRun: (id: string, name: string) => void
  isRunning: boolean
  currentScenario: string | null
}

// Backend severity → UI risk level
const severityToLevel: Record<string, RiskLevel> = {
  INFO: 'SAFE',
  WARNING: 'LOW',
  HIGH: 'HIGH',
  CRITICAL: 'CRITICAL',
  MIXED: 'MEDIUM',
}

const SCENARIO_ICONS: Record<string, string> = {
  scenario_normal_worker: '✅',
  scenario_missing_helmet: '⛑️',
  scenario_missing_gloves_and_fatigue: '🔴',
  scenario_restricted_zone_entry: '🚫',
  scenario_high_fatigue_ppe_violation: '⚠️',
  scenario_smoke_fire: '🔥',
  scenario_multiple_workers: '👥',
}

export function ScenarioPanel({ onRun, isRunning, currentScenario }: ScenarioPanelProps) {
  const { data: scenarios = [], isLoading } = useQuery({
    queryKey: ['simulation-scenarios'],
    queryFn: simulationApi.getScenarios,
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-32">
        <p className="text-[#6b7280] text-sm">Loading scenarios...</p>
      </div>
    )
  }

  const mainScenarios = scenarios.filter((s) => s.id !== 'scenario_multiple_workers')
  const multiScenario = scenarios.find((s) => s.id === 'scenario_multiple_workers')

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        {mainScenarios.map((scenario, idx) => {
          const isActive = currentScenario === scenario.name
          const level = severityToLevel[scenario.severity] ?? 'MEDIUM'
          const riskColor = getRiskColor(level)
          const icon = SCENARIO_ICONS[scenario.id] ?? '▶️'

          return (
            <div
              key={scenario.id}
              className={clsx(
                'relative p-4 rounded-xl border transition-all',
                isActive
                  ? 'bg-blue-500/10 border-blue-500/40'
                  : 'bg-[#1f2937] border-[#374151] hover:border-[#4b5563]',
              )}
            >
              <div className="flex items-start justify-between mb-2">
                <span className="text-xl">{icon}</span>
                <span
                  className="text-[10px] font-bold px-1.5 py-0.5 rounded border"
                  style={{
                    color: riskColor,
                    backgroundColor: `${riskColor}20`,
                    borderColor: `${riskColor}40`,
                  }}
                >
                  {scenario.severity}
                </span>
              </div>
              <p className="text-[#f9fafb] text-xs font-semibold mb-0.5">
                Scenario {idx + 1}
              </p>
              <p className="text-[#9ca3af] text-[10px] mb-3 line-clamp-2">{scenario.name}</p>
              <button
                onClick={() => onRun(scenario.id, scenario.name)}
                disabled={isRunning}
                className={clsx(
                  'w-full py-1.5 rounded-lg text-xs font-semibold transition-all',
                  isActive
                    ? 'bg-blue-500 text-white'
                    : 'bg-[#374151] hover:bg-[#4b5563] text-[#9ca3af] hover:text-[#f9fafb] disabled:opacity-50',
                )}
              >
                {isRunning && isActive ? '⏳ Running...' : '▶ RUN'}
              </button>
            </div>
          )
        })}
      </div>

      {multiScenario && (
        <button
          onClick={() => onRun(multiScenario.id, multiScenario.name)}
          disabled={isRunning}
          className="w-full py-4 rounded-xl border border-blue-500/30 bg-blue-500/5 hover:bg-blue-500/10 text-blue-400 font-semibold transition-all disabled:opacity-50 flex items-center justify-center gap-3"
        >
          <span className="text-xl">👥</span>
          <div className="text-left">
            <p className="text-sm">Scenario 7: Multiple Workers</p>
            <p className="text-[#6b7280] text-xs">{multiScenario.description}</p>
          </div>
          <span className="ml-auto text-xs bg-blue-500/20 px-3 py-1 rounded-full">RUN FULL DEMO</span>
        </button>
      )}
    </div>
  )
}
