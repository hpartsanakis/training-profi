export type HealthEntry = {
  id: string
  date: string
  time: string
  phase: 'before' | 'after' | 'daily'
  systolic?: number
  diastolic?: number
  restingPulse?: number
  maxPulse?: number
  recoveryPulse1?: number
  recoveryPulse2?: number
  sleepHours?: number
  sleepQuality?: number
  readiness?: number
  energy?: number
  stress?: number
  soreness?: number
  bodyWeight?: number
  achillesPain?: number
  generalPain?: number
  symptoms: string[]
  note: string
}
