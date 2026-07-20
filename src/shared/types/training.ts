export type WorkoutMood = 'low' | 'neutral' | 'good' | 'great'

export type SetEntry = {
  id: string
  setNumber: number
  weight: number
  reps: number
  rpe: number
  completed: boolean
  completedAt?: string
  durationSeconds?: number
}

export type ExerciseLog = {
  name: string
  sets: SetEntry[]
  note: string
  suggestion?: string
  previousWeight?: number
  startedAt?: string
  finishedAt?: string
}

export type PersonalRecord = {
  id: string
  exerciseName: string
  type: 'weight' | 'reps' | 'volume'
  value: number
  achievedAt: string
  setId: string
}

export type WorkoutSession = {
  id: string
  date: string
  day: string
  title: string
  startedAt: string
  pausedAt?: string
  pausedDurationSeconds?: number
  finishedAt?: string
  durationMinutes?: number
  exercises: ExerciseLog[]
  generalNote: string
  completed: boolean
  recoveryScore?: number
  sessionRpe?: number
  mood?: WorkoutMood
  estimatedCalories?: number
  personalRecords?: PersonalRecord[]
}
