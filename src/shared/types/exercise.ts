export type ExerciseDifficulty = 'Anfänger' | 'Mittel' | 'Fortgeschritten'
export type EquipmentType = 'Maschine' | 'Kabelzug' | 'Kurzhantel' | 'Langhantel' | 'Körpergewicht' | 'Cardio' | 'Mobilität'
export type ExerciseKind = 'Kraft' | 'Cardio' | 'Mobility' | 'Reha'
export type TrainingGoal = 'Muskelaufbau' | 'Kraft' | 'Ausdauer' | 'Gewichtsreduktion' | 'Beweglichkeit'

export type Exercise = {
  id: string
  name: string
  category: string
  kind: ExerciseKind
  goals: TrainingGoal[]
  primaryMuscle: string
  secondaryMuscles: string[]
  equipment: EquipmentType
  difficulty: ExerciseDifficulty
  description: string
  execution: string[]
  breathing: string
  commonMistakes: string[]
  safety: string
  recommendedSets?: string
  recommendedReps?: string
  contraindications?: string[]
  favorite: boolean
  archived: boolean
  custom?: boolean
  notes?: string
  createdAt?: string
  updatedAt?: string
}
