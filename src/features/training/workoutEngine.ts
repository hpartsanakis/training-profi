import type { ExerciseLog, PersonalRecord, SetEntry, WorkoutSession } from '@/shared/types/training'

export const sessionVolume = (session: WorkoutSession) =>
  Math.round(session.exercises.reduce((total, exercise) => total + exercise.sets.filter(set => set.completed).reduce((sum, set) => sum + set.weight * set.reps, 0), 0))

export const completedSetCount = (session: WorkoutSession) => session.exercises.flatMap(exercise => exercise.sets).filter(set => set.completed).length
export const totalSetCount = (session: WorkoutSession) => session.exercises.flatMap(exercise => exercise.sets).length
export const completedRepCount = (session: WorkoutSession) => session.exercises.flatMap(exercise => exercise.sets).filter(set => set.completed).reduce((sum, set) => sum + set.reps, 0)

export function activeElapsedSeconds(session: WorkoutSession, now = Date.now()) {
  const started = new Date(session.startedAt).getTime()
  const currentPause = session.pausedAt ? Math.max(0, now - new Date(session.pausedAt).getTime()) / 1000 : 0
  return Math.max(0, Math.floor((now - started) / 1000 - (session.pausedDurationSeconds ?? 0) - currentPause))
}

export function estimatedCalories(session: WorkoutSession, bodyWeightKg = 84, now = Date.now()) {
  const minutes = activeElapsedSeconds(session, now) / 60
  const intensity = session.sessionRpe ? Math.max(3, Math.min(8, session.sessionRpe * 0.75)) : 5
  return Math.max(0, Math.round((intensity * 3.5 * bodyWeightKg / 200) * minutes))
}

const completedSetsFor = (history: WorkoutSession[], exerciseName: string) => history.flatMap(workout => workout.exercises.find(exercise => exercise.name === exerciseName)?.sets ?? []).filter(set => set.completed)

export function detectPersonalRecords(session: WorkoutSession, history: WorkoutSession[]): PersonalRecord[] {
  const records: PersonalRecord[] = []
  for (const exercise of session.exercises) {
    const previous = completedSetsFor(history, exercise.name)
    const maxWeight = Math.max(0, ...previous.map(set => set.weight))
    const maxReps = Math.max(0, ...previous.map(set => set.reps))
    const maxVolume = Math.max(0, ...previous.map(set => set.weight * set.reps))
    for (const set of exercise.sets.filter(item => item.completed)) {
      if (set.weight > maxWeight && set.weight > 0) records.push(record(exercise, set, 'weight', set.weight, session.finishedAt ?? new Date().toISOString()))
      if (set.reps > maxReps && set.reps > 0) records.push(record(exercise, set, 'reps', set.reps, session.finishedAt ?? new Date().toISOString()))
      if (set.weight * set.reps > maxVolume && set.weight > 0) records.push(record(exercise, set, 'volume', set.weight * set.reps, session.finishedAt ?? new Date().toISOString()))
    }
  }
  return records
}

function record(exercise: ExerciseLog, set: SetEntry, type: PersonalRecord['type'], value: number, achievedAt: string): PersonalRecord {
  return { id: `${set.id}-${type}`, exerciseName: exercise.name, type, value, achievedAt, setId: set.id }
}

export function recoveryRecommendation(score: number) {
  if (score < 45) return { level: 'recovery', label: 'Erholung empfohlen', factor: 0.65 }
  if (score < 60) return { level: 'light', label: 'Leicht trainieren', factor: 0.8 }
  if (score < 85) return { level: 'normal', label: 'Normales Training', factor: 1 }
  return { level: 'strong', label: 'Gute Trainingsbereitschaft', factor: 1.05 }
}
