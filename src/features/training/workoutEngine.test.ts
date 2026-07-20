import { describe, expect, it } from 'vitest'
import type { WorkoutSession } from '@/shared/types/training'
import { activeElapsedSeconds, completedRepCount, completedSetCount, detectPersonalRecords, recoveryRecommendation, sessionVolume } from './workoutEngine'

const workout: WorkoutSession = {
  id: 'w1', date: '2026-07-20', day: 'Mo', title: 'Test', startedAt: '2026-07-20T10:00:00.000Z', completed: false, generalNote: '',
  exercises: [{ name: 'Brustpresse', note: '', sets: [
    { id: 's1', setNumber: 1, weight: 40, reps: 12, rpe: 7, completed: true },
    { id: 's2', setNumber: 2, weight: 45, reps: 10, rpe: 8, completed: true },
  ] }],
}

describe('workout engine', () => {
  it('calculates live totals', () => {
    expect(completedSetCount(workout)).toBe(2)
    expect(completedRepCount(workout)).toBe(22)
    expect(sessionVolume(workout)).toBe(930)
  })
  it('subtracts paused time', () => {
    const paused = { ...workout, pausedAt: '2026-07-20T10:10:00.000Z', pausedDurationSeconds: 60 }
    expect(activeElapsedSeconds(paused, new Date('2026-07-20T10:15:00.000Z').getTime())).toBe(540)
  })
  it('detects new records against history', () => {
    const history = [{ ...workout, id: 'old', exercises: [{ ...workout.exercises[0], sets: [{ ...workout.exercises[0].sets[0], weight: 35, reps: 10 }] }] }]
    expect(detectPersonalRecords(workout, history).some(item => item.type === 'weight')).toBe(true)
  })
  it('adapts recommendation to recovery', () => {
    expect(recoveryRecommendation(40).factor).toBe(0.65)
    expect(recoveryRecommendation(90).factor).toBe(1.05)
  })
})
