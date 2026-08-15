import { useState, useCallback, useRef } from 'react'
import { simulationApi } from '../api/simulation'
import type { SimulationEvent, SimulationResult } from '../types'

export function useSimulation() {
  const [isRunning, setIsRunning] = useState(false)
  const [currentScenario, setCurrentScenario] = useState<string | null>(null)
  const [lastResult, setLastResult] = useState<SimulationResult | null>(null)
  const [eventLog, setEventLog] = useState<SimulationEvent[]>([])
  const eventLogRef = useRef<SimulationEvent[]>([])

  const addEvent = useCallback((event: SimulationEvent) => {
    eventLogRef.current = [event, ...eventLogRef.current].slice(0, 200)
    setEventLog([...eventLogRef.current])
  }, [])

  const runScenario = useCallback(
    async (scenarioId: string, scenarioName: string) => {
      setIsRunning(true)
      setCurrentScenario(scenarioName)

      addEvent({
        timestamp: new Date().toISOString(),
        level: 'INFO',
        agent: 'SYSTEM',
        message: `Starting scenario: ${scenarioName}`,
      })

      try {
        const result = await simulationApi.runScenario(scenarioId)
        // Normalise keys so UI works with either alias
        const normalized = {
          ...result,
          risk_score: result.final_risk ?? result.risk_score,
          scenario_name: result.scenario ?? result.scenario_name ?? scenarioName,
          worker_id: result.worker ?? result.worker_id,
        }
        setLastResult(normalized)

        // Push backend event log into our state
        if (Array.isArray(normalized.event_log)) {
          normalized.event_log.forEach((ev) => addEvent(ev))
        }

        addEvent({
          timestamp: new Date().toISOString(),
          level: normalized.risk_level === 'CRITICAL' ? 'CRITICAL' : 'INFO',
          agent: 'SYSTEM',
          message: `Scenario completed. Risk Score: ${Math.round(normalized.final_risk ?? 0)} (${normalized.risk_level})`,
        })

        return normalized
      } catch (err) {
        addEvent({
          timestamp: new Date().toISOString(),
          level: 'ERROR',
          agent: 'SYSTEM',
          message: `Scenario failed: ${err instanceof Error ? err.message : 'Unknown error'}`,
        })
        throw err
      } finally {
        setIsRunning(false)
      }
    },
    [addEvent],
  )

  const runMultiWorker = useCallback(async () => {
    setIsRunning(true)
    setCurrentScenario('Multi-Worker Full Demo')

    addEvent({
      timestamp: new Date().toISOString(),
      level: 'INFO',
      agent: 'SYSTEM',
      message: 'Starting multi-worker full demo simulation...',
    })

    try {
      const results = await simulationApi.runMultiWorker()
      results.forEach((r) => r.event_log.forEach((ev) => addEvent(ev)))
      setLastResult(results[0] ?? null)

      addEvent({
        timestamp: new Date().toISOString(),
        level: 'INFO',
        agent: 'SYSTEM',
        message: `Multi-worker demo complete. ${results.length} workers processed.`,
      })

      return results
    } catch (err) {
      addEvent({
        timestamp: new Date().toISOString(),
        level: 'ERROR',
        agent: 'SYSTEM',
        message: `Demo failed: ${err instanceof Error ? err.message : 'Unknown error'}`,
      })
      throw err
    } finally {
      setIsRunning(false)
    }
  }, [addEvent])

  const clearLog = useCallback(() => {
    eventLogRef.current = []
    setEventLog([])
    setCurrentScenario(null)
    setLastResult(null)
  }, [])

  return {
    isRunning,
    currentScenario,
    lastResult,
    eventLog,
    runScenario,
    runMultiWorker,
    clearLog,
  }
}
