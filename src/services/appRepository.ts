import type { AppData } from '@/models/domain'
import { defaultExercises, defaultProfile, KEYS, readLocal, writeLocal } from '@/shared/services/storage'
import { weeklyPlan } from '@/shared/data/weeklyPlan'

const ROOT_KEY = 'training-profi-app-data-v6'
const PREVIOUS_ROOT_KEY = 'training-profi-app-data-v5'

const emptyData = (): AppData => ({
  schemaVersion: 6,
  profile: defaultProfile,
  exercises: defaultExercises,
  plan: weeklyPlan,
  completedDays: [],
  workouts: [],
  health: [],
  bodyMeasurements: [],
  medications: [],
  labs: [],
  sleep: [],
  activity: [],
  goals: [],
  nutrition: [],
  recovery: {},
  coachPreferences: { focus: 'balanced', trainingDaysPerWeek: 4, maxSessionMinutes: 75, conservativeHealthMode: true },
  coachFeedback: [],
  settings: {},
  dashboardLayout: [],
  updatedAt: new Date().toISOString(),
})

export function migrateLegacyData(): AppData {
  const existing = readLocal<AppData | null>(ROOT_KEY, null)
  if (existing?.schemaVersion === 6) return existing

  const previous = readLocal<Partial<AppData> | null>(PREVIOUS_ROOT_KEY, null)

  const migrated: AppData = {
    ...emptyData(),
    ...(previous ?? {}),
    schemaVersion: 6,
    profile: readLocal(KEYS.profile, defaultProfile),
    exercises: readLocal(KEYS.exercises, defaultExercises),
    plan: readLocal(KEYS.plan, weeklyPlan),
    completedDays: readLocal(KEYS.completed, []),
    workouts: readLocal(KEYS.history, []),
    health: previous?.health ?? readLocal(KEYS.health, []),
    bodyMeasurements: previous?.bodyMeasurements ?? [],
    medications: previous?.medications ?? [],
    labs: previous?.labs ?? [],
    sleep: readLocal(KEYS.sleep, []),
    activity: readLocal(KEYS.activity, []),
    goals: readLocal(KEYS.goals, []),
    nutrition: readLocal(KEYS.meals, []),
    recovery: readLocal(KEYS.recoverySettings, {}),
    coachPreferences: previous?.coachPreferences ?? { focus: 'balanced', trainingDaysPerWeek: 4, maxSessionMinutes: 75, conservativeHealthMode: true },
    coachFeedback: previous?.coachFeedback ?? [],
    settings: readLocal(KEYS.settings, {}),
    dashboardLayout: readLocal(KEYS.dashboardLayout, []),
    updatedAt: new Date().toISOString(),
  }
  writeLocal(ROOT_KEY, migrated)
  return migrated
}

export function loadAppData(): AppData {
  return migrateLegacyData()
}

export function saveAppData(data: AppData): void {
  const next = { ...data, schemaVersion: 6 as const, updatedAt: new Date().toISOString() }
  writeLocal(ROOT_KEY, next)
  // Compatibility mirror: existing feature pages continue to work during the gradual refactor.
  writeLocal(KEYS.profile, next.profile)
  writeLocal(KEYS.exercises, next.exercises)
  writeLocal(KEYS.plan, next.plan)
  writeLocal(KEYS.completed, next.completedDays)
  writeLocal(KEYS.history, next.workouts)
  writeLocal(KEYS.health, next.health)
  writeLocal(KEYS.sleep, next.sleep)
  writeLocal(KEYS.activity, next.activity)
  writeLocal(KEYS.goals, next.goals)
  writeLocal(KEYS.meals, next.nutrition)
  writeLocal(KEYS.recoverySettings, next.recovery)
  writeLocal(KEYS.settings, next.settings)
  writeLocal(KEYS.dashboardLayout, next.dashboardLayout)
}

export function exportAppData(data: AppData) {
  return { schemaVersion: 6, exportedAt: new Date().toISOString(), data }
}
