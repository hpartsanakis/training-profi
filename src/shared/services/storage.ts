import type { TrainingDay } from '../data/weeklyPlan'
import { weeklyPlan as defaultPlan } from '../data/weeklyPlan'
import type { ExerciseDefinition, UserProfile } from '../types/profile'

export const KEYS = {
  completed: 'training-profi-completed-days',
  active: 'training-profi-active-session',
  history: 'training-profi-history',
  health: 'training-profi-health-history',
  profile: 'training-profi-profile',
  exercises: 'training-profi-exercises',
  plan: 'training-profi-plan',
  settings: 'training-profi-settings',
  lastSync: 'training-profi-last-sync',
  goals: 'training-profi-goals',
  reminders: 'training-profi-reminders',
  calendar: 'training-profi-calendar',
  notifications: 'training-profi-notifications',
  foods: 'training-profi-foods',
  meals: 'training-profi-meals',
  water: 'training-profi-water',
  body: 'training-profi-body-composition',
  nutritionSettings: 'training-profi-nutrition-settings',
  wearables: 'training-profi-wearables',
  wearableSyncLogs: 'training-profi-wearable-sync-logs',
  heartSessions: 'training-profi-heart-sessions',
  heartSettings: 'training-profi-heart-settings',
  activity: 'training-profi-activity',
  activityGoals: 'training-profi-activity-goals',
  sleep: 'training-profi-sleep',
  sleepGoals: 'training-profi-sleep-goals',
  recoverySettings: 'training-profi-recovery-settings',
  dashboardLayout: 'training-profi-dashboard-layout',
  appData: 'training-profi-app-data',
} as const

export function readLocal<T>(key: string, fallback: T): T {
  try { return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback)) as T } catch { return fallback }
}
export function writeLocal(key: string, value: unknown) { localStorage.setItem(key, JSON.stringify(value)) }

export const defaultProfile: UserProfile = {
  fullName: 'Theocharis', birthYear: 1965, heightCm: 170, bodyWeightKg: 84,
  goals: 'Gesund trainieren, Kraft und Ausdauer gleichmäßig verbessern.',
  trainingExperience: 'beginner', preferredPulseMin: 105, preferredPulseMax: 120,
  appleHealthReady: false, updatedAt: new Date().toISOString(),
}

const strengthNames = Array.from(new Set(defaultPlan.flatMap(day => day.exercises)))
export const defaultExercises: ExerciseDefinition[] = strengthNames.map((name, index) => ({
  id: `default-${index + 1}`,
  name,
  category: /crosstrainer|fahrrad|laufband|spaziergang/i.test(name) ? 'cardio' : /dehnen|mobilität|faszien/i.test(name) ? 'mobility' : /plank|bird dog|dead bug|bauch/i.test(name) ? 'core' : 'strength',
  muscleGroup: 'Allgemein', defaultSets: 2, defaultReps: 12, active: true, custom: false,
}))

export function getPlan(): TrainingDay[] { return readLocal(KEYS.plan, defaultPlan) }
export function getExercises(): ExerciseDefinition[] { return readLocal(KEYS.exercises, defaultExercises) }
export function getProfile(): UserProfile { return readLocal(KEYS.profile, defaultProfile) }

export function exportAllData() {
  const data = Object.fromEntries(Object.values(KEYS).map(key => [key, localStorage.getItem(key)]))
  return { version: 3.0, exportedAt: new Date().toISOString(), data }
}
