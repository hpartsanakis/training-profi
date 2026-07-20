import type { ExerciseDefinition, UserProfile } from '@/shared/types/profile'
import type { HealthEntry } from '@/shared/types/health'
import type { WorkoutSession } from '@/shared/types/training'
import type { TrainingDay } from '@/shared/data/weeklyPlan'

export type ISODate = string
export type EntityId = string

export interface SleepRecord {
  id?: EntityId
  date?: ISODate
  durationMinutes?: number
  score?: number
  deepMinutes?: number
  remMinutes?: number
  awakeMinutes?: number
  interruptions?: number
}

export interface ActivityRecord {
  id?: EntityId
  date?: ISODate
  steps?: number
  distanceKm?: number
  floors?: number
  activeMinutes?: number
  calories?: number
}

export interface GoalRecord {
  id?: EntityId
  title?: string
  target?: number
  current?: number
  unit?: string
  completed?: boolean
  dueDate?: ISODate
}

export interface NutritionRecord {
  id?: EntityId
  date?: ISODate
  calories?: number
  protein?: number
  carbohydrates?: number
  fat?: number
  waterMl?: number
}

export interface BodyMeasurement {
  id: EntityId
  date: ISODate
  weightKg?: number
  bodyFatPercent?: number
  muscleMassKg?: number
  waistCm?: number
  visceralFat?: number
  note?: string
}

export interface MedicationRecord {
  id: EntityId
  name: string
  dose?: string
  schedule?: string
  active: boolean
  startedOn?: ISODate
  note?: string
}

export interface LabRecord {
  id: EntityId
  date: ISODate
  marker: string
  value: number
  unit: string
  reference?: string
  flagged?: boolean
  note?: string
}

export type CoachFocus = 'balanced' | 'strength' | 'endurance' | 'recovery' | 'weight'

export interface CoachPreferences {
  focus: CoachFocus
  trainingDaysPerWeek: number
  maxSessionMinutes: number
  conservativeHealthMode: boolean
}

export interface CoachFeedback {
  id: EntityId
  recommendationId: string
  createdAt: ISODate
  helpful: boolean
}

export interface RecoveryPreferences {
  target?: number
  weighting?: Partial<Record<'sleep' | 'readiness' | 'pulse' | 'load' | 'activity', number>>
}

export interface AppSettings {
  theme?: 'light' | 'dark' | 'system'
  accent?: string
  notifications?: boolean
  [key: string]: unknown
}

export interface DashboardWidgetState {
  id: string
  visible: boolean
  size: 'small' | 'medium' | 'wide'
}

export interface AppData {
  schemaVersion: 6
  profile: UserProfile
  exercises: ExerciseDefinition[]
  plan: TrainingDay[]
  completedDays: string[]
  workouts: WorkoutSession[]
  health: HealthEntry[]
  bodyMeasurements: BodyMeasurement[]
  medications: MedicationRecord[]
  labs: LabRecord[]
  sleep: SleepRecord[]
  activity: ActivityRecord[]
  goals: GoalRecord[]
  nutrition: NutritionRecord[]
  recovery: RecoveryPreferences
  coachPreferences: CoachPreferences
  coachFeedback: CoachFeedback[]
  settings: AppSettings
  dashboardLayout: DashboardWidgetState[]
  updatedAt: ISODate
}

export type AppDataSection = keyof Omit<AppData, 'schemaVersion' | 'updatedAt'>
