import apiClient from './client'
import type { Zone, RiskWeights, SystemSettings } from '../types'

export const zonesApi = {
  list: async (): Promise<Zone[]> => {
    const res = await apiClient.get<Zone[]>('/zones')
    return res.data
  },

  update: async (zoneId: string, data: Partial<Zone>): Promise<Zone> => {
    const res = await apiClient.put<Zone>(`/zones/${zoneId}`, data)
    return res.data
  },
}

export const adminApi = {
  getRiskWeights: async (): Promise<RiskWeights> => {
    const res = await apiClient.get<RiskWeights>('/admin/risk-weights')
    return res.data
  },

  updateRiskWeights: async (weights: RiskWeights): Promise<RiskWeights> => {
    const res = await apiClient.put<RiskWeights>('/admin/risk-weights', weights)
    return res.data
  },

  getSystemSettings: async (): Promise<SystemSettings> => {
    const res = await apiClient.get<SystemSettings>('/admin/settings')
    return res.data
  },

  updateSystemSettings: async (settings: SystemSettings): Promise<SystemSettings> => {
    const res = await apiClient.put<SystemSettings>('/admin/settings', settings)
    return res.data
  },
}
