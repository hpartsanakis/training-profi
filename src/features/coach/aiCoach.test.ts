import { describe, expect, it } from 'vitest'
import type { AppData } from '@/models/domain'
import { createCoachBriefing } from './aiCoach'

const base = (): AppData => ({
  schemaVersion: 6,
  profile: { fullName: 'Test', heightCm: 170, bodyWeightKg: 84, birthYear: 1965, goals: 'Gesund trainieren', trainingExperience: 'beginner', appleHealthReady: false, updatedAt: new Date().toISOString() },
  exercises: [], plan: [], completedDays: [], workouts: [], health: [], bodyMeasurements: [], medications: [], labs: [], sleep: [], activity: [], goals: [], nutrition: [], recovery: {},
  coachPreferences: { focus: 'balanced', trainingDaysPerWeek: 4, maxSessionMinutes: 75, conservativeHealthMode: true }, coachFeedback: [], settings: {}, dashboardLayout: [], updatedAt: new Date().toISOString(),
})

describe('createCoachBriefing', () => {
  it('creates a stable briefing without data', () => {
    const result = createCoachBriefing(base())
    expect(result.score).toBeGreaterThanOrEqual(0)
    expect(result.recommendations.length).toBeGreaterThan(0)
  })

  it('prioritizes health safety for very high blood pressure', () => {
    const data = base()
    data.health = [{ id: 'h1', date: new Date().toISOString().slice(0, 10), time: '10:00', phase: 'daily', systolic: 170, diastolic: 105, symptoms: [], note: '' }]
    const result = createCoachBriefing(data)
    expect(result.recommendations[0]?.id).toBe('health-bp')
    expect(result.score).toBeLessThan(60)
  })
})
