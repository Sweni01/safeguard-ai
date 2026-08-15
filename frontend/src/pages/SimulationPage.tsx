import { useRef, useEffect } from 'react'
import { ScenarioPanel } from '../components/simulation/ScenarioPanel'
import { useSimulation } from '../hooks/useSimulation'
import { Cpu, Trash2, Zap } from 'lucide-react'
import { formatTime } from '../utils/formatters'
import type { SimulationEvent } from '../types'
import clsx from 'clsx'

function EventLogLine({ event }: { event: SimulationEvent }) {
  const levelColor: Record<string, string> = {
    INFO: '#9ca3af',
    WARNING: '#f59e0b',
    ERROR: '#ef4444',
    CRITICAL: '#dc2626',
    AGENT: '#3b82f6',
  }

  const prefixColor: Record<string, string> = {
    INFO: '#6b7280',
    WARNING: '#f59e0b',
    ERROR: '#ef4444',
    CRITICAL: '#dc2626',
    AGENT: '#3b82f6',
  }

  const timeStr = (() => {
    try {
      return formatTime(event.timestamp)
    } catch {
      return event.timestamp
    }
  })()

  return (
    <div className="flex gap-2 font-mono text-xs log-entry py-0.5">
      <span className="text-[#4b5563] flex-shrink-0">{timeStr}</span>
      <span
        className="flex-shrink-0 font-bold"
        style={{ color: prefixColor[event.level] ?? '#9ca3af' }}
      >
        [{event.level}]
      </span>
      {event.agent && (
        <span className="text-blue-400 flex-shrink-0">[{event.agent}]</span>
      )}
      <span style={{ color: levelColor[event.level] ?? '#9ca3af' }}>{event.message}</span>
    </div>
  )
}

export default function SimulationPage() {
  const { isRunning, currentScenario, lastResult, eventLog, runScenario, runMultiWorker, clearLog } =
    useSimulation()
  const logEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [eventLog])

  const handleRun = async (id: string, name: string) => {
    await runScenario(id, name).catch(() => {})
  }

  const handleEmergency = async () => {
    await runScenario('scenario_smoke_fire', 'Fire/Smoke Emergency').catch(() => {})
  }

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#f9fafb] flex items-center gap-2">
            <Cpu size={18} className="text-blue-400" />
            Simulation Control Center
            <span className="text-xs bg-blue-500/10 border border-blue-500/30 text-blue-400 px-2 py-0.5 rounded-full">
              DEMO MODE
            </span>
          </h1>
          <p className="text-[#6b7280] text-sm">
            Run scenarios to demonstrate SAFEGUARD AI capabilities
          </p>
        </div>
        <button
          onClick={clearLog}
          className="flex items-center gap-2 px-3 py-2 bg-[#1f2937] border border-[#374151] rounded-lg text-[#9ca3af] hover:text-[#f9fafb] text-sm transition-colors"
        >
          <Trash2 size={13} />
          Clear Log
        </button>
      </div>

      {/* Current Scenario Status */}
      {(isRunning || lastResult) && (
        <div
          className={clsx(
            'p-4 rounded-xl border',
            isRunning
              ? 'bg-blue-500/10 border-blue-500/30'
              : lastResult?.risk_level === 'CRITICAL'
              ? 'bg-red-600/10 border-red-600/30'
              : lastResult?.risk_level === 'HIGH'
              ? 'bg-red-500/5 border-red-500/20'
              : 'bg-emerald-500/5 border-emerald-500/20',
          )}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className={`font-semibold text-sm ${isRunning ? 'text-blue-400' : 'text-[#f9fafb]'}`}>
                {isRunning ? `⏳ Running: ${currentScenario}` : `✅ Last Run: ${lastResult?.scenario_name ?? lastResult?.scenario}`}
              </p>
              {!isRunning && lastResult && (
                <div className="flex items-center gap-4 mt-2 text-sm">
                  <span className="text-[#9ca3af]">
                    Worker: <span className="font-mono text-blue-400">{lastResult.worker_id ?? lastResult.worker}</span>
                  </span>
                  <span className="text-[#9ca3af]">
                    Risk Score:{' '}
                    <span
                      className={`font-bold ${
                        lastResult.risk_level === 'CRITICAL'
                          ? 'text-red-400'
                          : lastResult.risk_level === 'HIGH'
                          ? 'text-red-400'
                          : 'text-emerald-400'
                      }`}
                    >
                      {Math.round(lastResult.final_risk ?? lastResult.risk_score ?? 0)}
                    </span>
                  </span>
                </div>
              )}
            </div>
            {isRunning && (
              <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            )}
          </div>
          {!isRunning && lastResult?.alerts && lastResult.alerts.length > 0 && (
            <div className="mt-2">
              <p className="text-[#6b7280] text-xs mb-1">Alerts triggered:</p>
              <div className="flex flex-wrap gap-1.5">
                {lastResult.alerts.map((a, i) => (
                  <span
                    key={i}
                    className="text-[10px] px-2 py-0.5 bg-amber-500/10 border border-amber-500/30 text-amber-400 rounded"
                  >
                    {a}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Scenario Buttons */}
      <div className="bg-[#111827] border border-[#374151] rounded-xl p-5">
        <h3 className="text-[#f9fafb] font-semibold text-sm mb-4">Scenarios</h3>
        <ScenarioPanel onRun={handleRun} isRunning={isRunning} currentScenario={currentScenario} />
      </div>

      {/* Event Log */}
      <div className="bg-[#111827] border border-[#374151] rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#374151]">
          <div className="flex items-center gap-2">
            <Zap size={13} className="text-blue-400" />
            <span className="text-[#f9fafb] font-semibold text-sm">Event Log</span>
            <span className="text-[#6b7280] text-xs">({eventLog.length} events)</span>
          </div>
          {isRunning && (
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 dot-pulse" />
              <span className="text-emerald-400 text-xs">Live</span>
            </div>
          )}
        </div>
        <div className="p-4 h-72 overflow-y-auto bg-[#070b14]">
          {eventLog.length === 0 ? (
            <p className="text-[#4b5563] text-xs font-mono text-center py-8">
              Run a scenario to see live event log...
            </p>
          ) : (
            [...eventLog].reverse().map((event, i) => (
              <EventLogLine key={i} event={event} />
            ))
          )}
          <div ref={logEndRef} />
        </div>
      </div>

      {/* Emergency Button */}
      <button
        onClick={handleEmergency}
        disabled={isRunning}
        className="w-full py-5 rounded-xl bg-red-600/20 hover:bg-red-600/30 border-2 border-red-600/50 hover:border-red-600 text-red-400 font-bold text-lg transition-all disabled:opacity-50 flex items-center justify-center gap-3 critical-pulse"
      >
        🚨 RUN EMERGENCY SIMULATION
        <span className="text-sm font-normal text-red-400/70">(Fire/Smoke Detection — Scenario 6)</span>
      </button>
    </div>
  )
}
