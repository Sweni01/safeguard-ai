import apiClient from './client'
import type { Worker, WorkerListItem, PaginatedResponse, RiskLevel } from '../types'

export interface WorkerFilters {
  department?: string
  shift?: string
  risk_level?: string
  zone?: string
  search?: string
  page?: number
  size?: number
}

function normalise(w: WorkerListItem): WorkerListItem {
  return {
    ...w,
    risk_score: w.current_risk_score,
    fatigue_score: w.current_fatigue_score,
    risk_level: scoreToLevel(w.current_risk_score),
  }
}

function scoreToLevel(score: number): RiskLevel {
  if (score <= 24) return 'SAFE'
  if (score <= 49) return 'LOW'
  if (score <= 69) return 'MEDIUM'
  if (score <= 84) return 'HIGH'
  return 'CRITICAL'
}

export const workersApi = {
  list: async (filters: WorkerFilters = {}): Promise<WorkerListItem[]> => {
    const params = Object.fromEntries(
      Object.entries(filters).filter(([, v]) => v !== undefined && v !== ''),
    )
    const res = await apiClient.get<WorkerListItem[]>('/workers/', { params })
    return res.data.map(normalise)
  },

  getById: async (workerId: string): Promise<Worker> => {
    const res = await apiClient.get<Worker>(`/workers/${workerId}`)
    return res.data
  },

  getRiskExplanation: async (workerId: string) => {
    const res = await apiClient.get(`/workers/${workerId}/risk-explanation`)
    return res.data
  },

  // getLive falls back to the regular list endpoint (sorted by risk desc)
  getLive: async (): Promise<WorkerListItem[]> => {
    const res = await apiClient.get<WorkerListItem[]>('/workers/')
    return res.data.map(normalise)
  },
}
