import { format, formatDistanceToNow, parseISO } from 'date-fns'

export function formatDateTime(iso: string): string {
  try {
    return format(parseISO(iso), 'MMM d, yyyy HH:mm')
  } catch {
    return iso
  }
}

export function formatTime(iso: string): string {
  try {
    return format(parseISO(iso), 'HH:mm:ss')
  } catch {
    return iso
  }
}

export function formatTimeAgo(iso: string): string {
  try {
    return formatDistanceToNow(parseISO(iso), { addSuffix: true })
  } catch {
    return iso
  }
}

export function formatDate(iso: string): string {
  try {
    return format(parseISO(iso), 'MMM d, yyyy')
  } catch {
    return iso
  }
}

export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (h === 0) return `${m}m`
  return `${h}h ${m}m`
}

export function formatPercent(value: number, decimals = 1): string {
  return `${value.toFixed(decimals)}%`
}

export function formatScore(value: number): string {
  return Math.round(value).toString()
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase()
}

export function formatShift(shift: string): string {
  const map: Record<string, string> = {
    DAY: 'Day Shift',
    NIGHT: 'Night Shift',
    EVENING: 'Evening Shift',
  }
  return map[shift] ?? shift
}

export function formatAlertType(type: string): string {
  return type
    .split('_')
    .map((w) => capitalize(w))
    .join(' ')
}
