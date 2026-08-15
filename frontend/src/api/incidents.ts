import apiClient from './client'
import type { Incident, PaginatedResponse, IncidentStatus, Severity } from '../types'

export interface IncidentFilters {
  severity?: Severity
  status?: IncidentStatus
  zone?: string
  worker_id?: string
  date_from?: string
  date_to?: string
  page?: number
  size?: number
}

export const incidentsApi = {
  list: async (filters: IncidentFilters = {}): Promise<PaginatedResponse<Incident>> => {
    const params = Object.fromEntries(
      Object.entries(filters).filter(([, v]) => v !== undefined && v !== ''),
    )
    const res = await apiClient.get<PaginatedResponse<Incident>>('/incidents', { params })
    return res.data
  },

  getById: async (id: number): Promise<Incident> => {
    const res = await apiClient.get<Incident>(`/incidents/${id}`)
    return res.data
  },

  acknowledge: async (id: number): Promise<Incident> => {
    const res = await apiClient.post<Incident>(`/incidents/${id}/acknowledge`)
    return res.data
  },

  resolve: async (id: number): Promise<Incident> => {
    const res = await apiClient.post<Incident>(`/incidents/${id}/resolve`)
    return res.data
  },

  investigate: async (id: number): Promise<Incident> => {
    const res = await apiClient.post<Incident>(`/incidents/${id}/investigate`)
    return res.data
  },
}
