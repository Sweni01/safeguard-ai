// ─── Enums ───────────────────────────────────────────────────────────────────

export type RiskLevel = 'SAFE' | 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
export type Severity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'INFO'
export type IncidentStatus = 'OPEN' | 'ACKNOWLEDGED' | 'INVESTIGATING' | 'RESOLVED'
export type AlertType =
  | 'CRITICAL_RISK'
  | 'HIGH_RISK'
  | 'PPE_VIOLATION'
  | 'FATIGUE_ALERT'
  | 'ZONE_VIOLATION'
  | 'SMOKE_DETECTED'
  | 'FIRE_DETECTED'
  | 'INCIDENT_PREDICTED'
  | 'ESCALATION'

// ─── Auth ────────────────────────────────────────────────────────────────────

export interface LoginRequest {
  username: string
  password: string
}

export interface LoginResponse {
  access_token: string
  token_type: string
  username: string
  role: string
  user_id: number
}

export interface User {
  id: number
  username: string
  email: string
  role: string
  full_name: string
}

// ─── Workers ─────────────────────────────────────────────────────────────────

export interface PPEData {
  helmet: boolean
  safety_vest: boolean
  gloves: boolean
  goggles: boolean
  safety_shoes: boolean
  mask: boolean
  compliance_percentage: number
}

export interface FatigueData {
  score: number
  risk_level: RiskLevel
  work_duration_minutes: number
  breaks_taken: number
  activity_level: 'Low' | 'Medium' | 'High'
}

export interface BehaviorData {
  restricted_zone_violations: number
  unsafe_posture_events: number
  near_miss_events: number
}

export interface RiskExplanationFactor {
  factor: string
  contribution: number
  description: string
}

export interface WorkerRisk {
  score: number
  level: RiskLevel
  trend: number
  explanation: RiskExplanationFactor[]
}

export interface IncidentPrediction {
  probability: number
  contributing_factors: string[]
  predicted_incident_type: string
}

export interface Worker {
  worker_id: string
  name: string
  department: string
  shift: 'DAY' | 'NIGHT' | 'EVENING'
  zone: string
  status: 'ACTIVE' | 'INACTIVE' | 'ON_BREAK'
  ppe: PPEData
  fatigue: FatigueData
  behavior: BehaviorData
  risk: WorkerRisk
  incident_prediction: IncidentPrediction
  last_updated: string
  recommendations: {
    en: string
    gu: string
  }
}

export interface WorkerListItem {
  id: number
  worker_id: string
  name: string
  department: string
  shift: string
  status: string
  current_zone_id: number | null
  current_risk_score: number
  current_fatigue_score: number
  total_work_minutes: number
  created_at: string
  shift_start: string | null
  // Convenience aliases used in some components (same value, different name)
  risk_score?: number
  fatigue_score?: number
  risk_level?: RiskLevel
  zone?: string
  ppe_compliance?: number
}

// ─── Incidents ───────────────────────────────────────────────────────────────

export interface Incident {
  id: number
  worker_id: string
  zone: string
  incident_type: string
  severity: Severity
  status: IncidentStatus
  description: string
  timestamp: string
  acknowledged_at?: string
  resolved_at?: string
  acknowledged_by?: string
  details?: Record<string, unknown>
}

// ─── Alerts ──────────────────────────────────────────────────────────────────

export interface Alert {
  id: number
  alert_id: string
  worker_id?: number | null
  zone_id?: number | null
  alert_type: string
  severity: Severity
  message: string
  message_gujarati?: string | null
  timestamp: string
  is_acknowledged: boolean
  acknowledged_at?: string | null
  acknowledged_by?: number | null
  escalated_to?: string | null
}

// ─── Analytics ───────────────────────────────────────────────────────────────

export interface DashboardKPIs {
  total_workers: number
  active_workers: number
  critical_risk_count: number
  high_risk_count: number
  medium_risk_count: number
  safe_workers: number
  open_incidents: number
  unacknowledged_alerts: number
  avg_ppe_compliance: number
  avg_fatigue_score: number
  avg_risk_score: number
}

export interface PPEComplianceData {
  equipment: string
  compliance_rate: number
  violations: number
}

export interface FatigueDistribution {
  level: RiskLevel
  count: number
  percentage: number
}

export interface IncidentTrend {
  date: string
  critical: number
  high: number
  medium: number
  low: number
  total: number
}

export interface ZoneRisk {
  zone: string
  zone_type: string
  risk_level: RiskLevel
  avg_risk_score: number
  worker_count: number
  active_alerts: number
}

export interface ViolationStat {
  type: string
  count: number
}

export interface ShiftComparison {
  shift: string
  avg_risk_score: number
  avg_ppe_compliance: number
  incident_count: number
  worker_count: number
}

export interface AIInsight {
  id: string
  category: string
  severity: Severity
  insight: string
  recommendation: string
  affected_count?: number
}

export interface AnalyticsData {
  ppe_compliance: PPEComplianceData[]
  fatigue_distribution: FatigueDistribution[]
  incident_trends: IncidentTrend[]
  zone_risks: ZoneRisk[]
  top_violations: ViolationStat[]
  shift_comparison: ShiftComparison[]
  ai_insights: AIInsight[]
}

// ─── Zones ───────────────────────────────────────────────────────────────────

export interface Zone {
  id: number
  name: string
  zone_type: string
  risk_level: number        // 0-100 numeric from backend
  is_active: boolean
  coordinates?: Record<string, unknown> | null
  worker_count: number
}

// ─── Simulation ───────────────────────────────────────────────────────────────

export interface SimulationScenario {
  id: string          // e.g. "scenario_normal_worker"
  name: string
  description: string
  severity: 'INFO' | 'WARNING' | 'HIGH' | 'CRITICAL' | 'MIXED'
  // Optional / legacy
  scenario_number?: number
  risk_level?: RiskLevel
  icon?: string
}

export interface SimulationResult {
  // Backend returns these keys
  scenario: string          // e.g. "NormalWorker"
  description: string
  worker: string            // worker_id string e.g. "W-104"
  final_risk: number        // 0-100
  risk_level: RiskLevel
  event_log: SimulationEvent[]
  // Optional fields from some scenarios
  incident_id?: string
  alerts?: string[]
  recommendations?: string[]
  results?: SimulationResult[]  // multi-worker scenario
  // Computed convenience alias (normalised in hook)
  risk_score?: number
  scenario_name?: string
  worker_id?: string
}

export interface SimulationEvent {
  timestamp: string
  level: 'INFO' | 'WARNING' | 'ERROR' | 'CRITICAL' | 'AGENT'
  agent?: string
  message: string
}

// ─── Admin ────────────────────────────────────────────────────────────────────

export interface RiskWeights {
  ppe_weight: number
  fatigue_weight: number
  behavior_weight: number
  environmental_weight: number
  exposure_weight: number
}

export interface SystemSettings {
  fatigue_alert_threshold: number
  ppe_compliance_alert_threshold: number
  simulation_speed: number
  auto_escalation_enabled: boolean
  escalation_timeout_minutes: number
}

// ─── WebSocket ────────────────────────────────────────────────────────────────

export interface LiveUpdatePayload {
  type: 'kpi_update' | 'new_alert' | 'worker_update' | 'new_incident' | 'simulation_event'
  data: unknown
}

// ─── Pagination ───────────────────────────────────────────────────────────────

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  size: number
  pages: number
}
