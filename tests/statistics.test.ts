import { describe, expect, it } from 'vitest'
import type { AppData } from '@/models/domain'
import { calculateRecoveryScore, calculateWorkoutVolume, getDashboardStatistics } from '@/services/statistics'

const baseData = (): AppData => ({
  schemaVersion: 5,
  profile: {} as AppData['profile'],
  exercises: [],
  plan: [],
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
  settings: {},
  dashboardLayout: [],
  updatedAt: '2026-07-20T00:00:00.000Z',
})

describe('statistics service', () => {
  it('calculates only completed set volume and keeps the best workout', () => {
    const data = baseData()
    data.workouts = [
      { exercises: [{ sets: [{ completed: true, weight: 50, reps: 10 }, { completed: false, weight: 100, reps: 10 }] }] } as AppData['workouts'][number],
      { exercises: [{ sets: [{ completed: true, weight: 60, reps: 10 }] }] } as AppData['workouts'][number],
    ]
    expect(calculateWorkoutVolume(data)).toBe(600)
  })

  it('returns a bounded recovery score', () => {
    const data = baseData()
    data.health = [{ readiness: 10, restingPulse: 50 } as AppData['health'][number]]
    data.sleep = [{ durationMinutes: 600, score: 100 }]
    data.activity = [{ activeMinutes: 120 }]
    const score = calculateRecoveryScore(data)
    expect(score).toBeGreaterThanOrEqual(0)
    expect(score).toBeLessThanOrEqual(100)
  })

  it('creates dashboard totals from unified app data', () => {
    const data = baseData()
    data.completedDays = ['mo', 'mi', 'fr']
    data.workouts = [{ durationMinutes: 45, exercises: [] }, { durationMinutes: 30, exercises: [] }] as AppData['workouts']
    data.sleep = [{ durationMinutes: 450, score: 82 }]
    data.activity = [{ steps: 8500, activeMinutes: 38 }]
    const result = getDashboardStatistics(data)
    expect(result.totalMinutes).toBe(75)
    expect(result.weekPercent).toBe(43)
    expect(result.sleepHours).toBe('7.5')
    expect(result.latestSteps).toBe(8500)
  })
})
