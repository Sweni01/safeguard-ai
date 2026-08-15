import apiClient from './client'
import type { Alert, Severity } from '../types'

export interface AlertFilters {
  severity?: Severity
  unacknowledged_only?: boolean
  worker_id?: number
  limit?: number
}

export const alertsApi = {
  list: async (filters: AlertFilters = {}): Promise<Alert[]> => {
    const params = Object.fromEntries(
      Object.entries(filters).filter(([, v]) => v !== undefined && v !== ''),
    )
    const res = await apiClient.get<Alert[]>('/alerts/', { params })
    return res.data
  },

  getActive: async (): Promise<Alert[]> => {
    const res = await apiClient.get<Alert[]>('/alerts/', {
      params: { unacknowledged_only: true, limit: 50 },
    })
    return res.data
  },

  acknowledge: async (id: number): Promise<Alert> => {
    const res = await apiClient.post<Alert>(`/alerts/${id}/acknowledge`)
    return res.data
  },

  // Simulate bulk acknowledge by calling individually
  bulkAcknowledge: async (ids: number[]): Promise<{ acknowledged: number }> => {
    await Promise.all(ids.map((id) => apiClient.post(`/alerts/${id}/acknowledge`)))
    return { acknowledged: ids.length }
  },
}
