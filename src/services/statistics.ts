import type { AppData } from '@/models/domain'

const clamp = (value: number, min = 0, max = 100) => Math.max(min, Math.min(max, value))

export interface DashboardStatistics {
  totalMinutes: number
  bestVolume: number
  weekPercent: number
  sleepHours: string
  sleepScore: number
  recoveryScore: number
  latestSteps: number
  latestActiveMinutes: number
}

export function calculateWorkoutVolume(data: AppData): number {
  return data.workouts.reduce((best, workout) => {
    const volume = workout.exercises.reduce((total, exercise) => total + exercise.sets
      .filter(set => set.completed)
      .reduce((subtotal, set) => subtotal + set.weight * set.reps, 0), 0)
    return Math.max(best, volume)
  }, 0)
}

export function calculateRecoveryScore(data: AppData): number {
  const latestHealth = data.health[0]
  const latestSleep = data.sleep[0]
  const readiness = Number(latestHealth?.readiness || 6)
  const sleepScore = Number(latestSleep?.score || (latestSleep?.durationMinutes ? clamp((latestSleep.durationMinutes / 480) * 100) : 65))
  const pulseScore = latestHealth?.restingPulse ? clamp(100 - Math.max(0, latestHealth.restingPulse - 55) * 2) : 75
  const loadScore = clamp(100 - Math.max(0, data.workouts.slice(0, 3).length - 1) * 8)
  const activityScore = data.activity[0]?.activeMinutes ? clamp((data.activity[0].activeMinutes / 30) * 100) : 60
  const weights = { sleep: .35, readiness: .4, pulse: .15, load: .1, activity: 0, ...data.recovery.weighting }
  const totalWeight = Object.values(weights).reduce((sum, value) => sum + Number(value || 0), 0) || 1
  return Math.round((sleepScore * weights.sleep + readiness * 10 * weights.readiness + pulseScore * weights.pulse + loadScore * weights.load + activityScore * weights.activity) / totalWeight)
}

export function getDashboardStatistics(data: AppData): DashboardStatistics {
  const latestSleep = data.sleep[0]
  const sleepScore = Number(latestSleep?.score || (latestSleep?.durationMinutes ? clamp((latestSleep.durationMinutes / 480) * 100) : 65))
  return {
    totalMinutes: data.workouts.reduce((sum, item) => sum + (item.durationMinutes || 0), 0),
    bestVolume: calculateWorkoutVolume(data),
    weekPercent: Math.round(data.completedDays.length / 7 * 100),
    sleepHours: latestSleep?.durationMinutes ? (latestSleep.durationMinutes / 60).toFixed(1) : '–',
    sleepScore,
    recoveryScore: calculateRecoveryScore(data),
    latestSteps: data.activity[0]?.steps || 0,
    latestActiveMinutes: data.activity[0]?.activeMinutes || 0,
  }
}
