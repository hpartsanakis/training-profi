export type UserProfile = {
  fullName: string
  birthYear?: number
  heightCm?: number
  bodyWeightKg?: number
  targetWeightKg?: number
  goals: string
  trainingExperience: 'beginner' | 'intermediate' | 'advanced'
  preferredPulseMin?: number
  preferredPulseMax?: number
  appleHealthReady: boolean
  updatedAt: string
}

export type ExerciseDefinition = {
  id: string
  name: string
  category: 'strength' | 'cardio' | 'mobility' | 'core' | 'recovery'
  muscleGroup: string
  defaultSets: number
  defaultReps: number
  active: boolean
  custom: boolean
}
