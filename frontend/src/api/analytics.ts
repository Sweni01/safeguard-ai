import apiClient from './client'
import type { AnalyticsData, DashboardKPIs } from '../types'

export const analyticsApi = {
  getKPIs: async (): Promise<DashboardKPIs> => {
    const res = await apiClient.get<DashboardKPIs>('/analytics/dashboard')
    return res.data
  },

  getAll: async (): Promise<AnalyticsData> => {
    const res = await apiClient.get<AnalyticsData>('/analytics/dashboard')
    return res.data
  },

  getPPETrend: async () => {
    const res = await apiClient.get('/analytics/ppe-trend')
    return res.data
  },

  getFatigueTrend: async () => {
    const res = await apiClient.get('/analytics/fatigue-trend')
    return res.data
  },

  getZoneHeatmap: async () => {
    const res = await apiClient.get('/analytics/zone-heatmap')
    return res.data
  },

  getInsights: async (): Promise<string[]> => {
    const res = await apiClient.get<string[]>('/analytics/insights')
    return res.data
  },

  query: async (question: string): Promise<{ answer: string; data?: unknown }> => {
    const res = await apiClient.post<{ answer: string; data?: unknown }>('/analytics/assistant', {
      question,
    })
    return res.data
  },
}
