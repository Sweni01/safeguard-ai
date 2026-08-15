import apiClient from './client'
import type { SimulationScenario, SimulationResult } from '../types'

export const simulationApi = {
  getScenarios: async (): Promise<SimulationScenario[]> => {
    const res = await apiClient.get<{ scenarios: SimulationScenario[] }>('/simulation/scenarios')
    return res.data.scenarios ?? []
  },

  runScenario: async (scenarioId: string): Promise<SimulationResult> => {
    const res = await apiClient.post<SimulationResult>(`/simulation/run-scenario/${scenarioId}`)
    return res.data
  },

  runMultiWorker: async (): Promise<SimulationResult[]> => {
    const res = await apiClient.post<SimulationResult>(
      '/simulation/run-scenario/scenario_multiple_workers',
    )
    // multi-worker scenario returns a single object with multiple sub-results
    const r = res.data as SimulationResult & { results?: SimulationResult[] }
    return r.results ?? [r]
  },
}
