import type { RiskLevel, Severity } from '../types'

export const RISK_COLORS: Record<RiskLevel, string> = {
  SAFE: '#10b981',
  LOW: '#f59e0b',
  MEDIUM: '#f97316',
  HIGH: '#ef4444',
  CRITICAL: '#dc2626',
}

export const RISK_BG_COLORS: Record<RiskLevel, string> = {
  SAFE: 'rgba(16,185,129,0.15)',
  LOW: 'rgba(245,158,11,0.15)',
  MEDIUM: 'rgba(249,115,22,0.15)',
  HIGH: 'rgba(239,68,68,0.15)',
  CRITICAL: 'rgba(220,38,38,0.2)',
}

export const RISK_BORDER_COLORS: Record<RiskLevel, string> = {
  SAFE: '#059669',
  LOW: '#d97706',
  MEDIUM: '#ea580c',
  HIGH: '#dc2626',
  CRITICAL: '#b91c1c',
}

export const SEVERITY_COLORS: Record<Severity, string> = {
  CRITICAL: '#dc2626',
  HIGH: '#ef4444',
  MEDIUM: '#f97316',
  LOW: '#f59e0b',
  INFO: '#3b82f6',
}

export const SEVERITY_BG: Record<Severity, string> = {
  CRITICAL: 'rgba(220,38,38,0.2)',
  HIGH: 'rgba(239,68,68,0.15)',
  MEDIUM: 'rgba(249,115,22,0.15)',
  LOW: 'rgba(245,158,11,0.15)',
  INFO: 'rgba(59,130,246,0.15)',
}

export function getRiskColor(level: RiskLevel): string {
  return RISK_COLORS[level] ?? '#6b7280'
}

export function getSeverityColor(severity: Severity): string {
  return SEVERITY_COLORS[severity] ?? '#6b7280'
}

export function getRiskTextClass(level: RiskLevel): string {
  const map: Record<RiskLevel, string> = {
    SAFE: 'text-emerald-400',
    LOW: 'text-amber-400',
    MEDIUM: 'text-orange-400',
    HIGH: 'text-red-400',
    CRITICAL: 'text-red-500',
  }
  return map[level] ?? 'text-gray-400'
}

export function getRiskBgClass(level: RiskLevel): string {
  const map: Record<RiskLevel, string> = {
    SAFE: 'bg-emerald-500/10 border-emerald-500/30',
    LOW: 'bg-amber-500/10 border-amber-500/30',
    MEDIUM: 'bg-orange-500/10 border-orange-500/30',
    HIGH: 'bg-red-500/10 border-red-500/30',
    CRITICAL: 'bg-red-600/20 border-red-600/50',
  }
  return map[level] ?? 'bg-gray-500/10 border-gray-500/30'
}

export const RECHARTS_COLORS = {
  SAFE: '#10b981',
  LOW: '#f59e0b',
  MEDIUM: '#f97316',
  HIGH: '#ef4444',
  CRITICAL: '#dc2626',
  blue: '#3b82f6',
  purple: '#8b5cf6',
  cyan: '#06b6d4',
  pink: '#ec4899',
}
