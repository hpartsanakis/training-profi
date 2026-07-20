import type { AppData, CoachFocus } from '@/models/domain'
import type { HealthEntry } from '@/shared/types/health'
import type { WorkoutSession } from '@/shared/types/training'

export type CoachPriority = 'high' | 'medium' | 'low'
export type CoachCategory = 'training' | 'recovery' | 'sleep' | 'health' | 'activity' | 'nutrition'

export interface CoachRecommendation {
  id: string
  category: CoachCategory
  priority: CoachPriority
  title: string
  message: string
  action: string
  evidence: string[]
}

export interface CoachBriefing {
  score: number
  status: 'ready' | 'moderate' | 'recover'
  headline: string
  summary: string
  recommendations: CoachRecommendation[]
  signals: {
    label: string
    value: string
    state: 'good' | 'neutral' | 'attention'
  }[]
}

const DAY = 86_400_000
const daysAgo = (value: string) => (Date.now() - new Date(value).getTime()) / DAY
const average = (values: number[]) => values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0
const completedSets = (session: WorkoutSession) => session.exercises.flatMap(exercise => exercise.sets.filter(set => set.completed))
const volume = (session: WorkoutSession) => completedSets(session).reduce((sum, set) => sum + set.weight * set.reps, 0)
const latest = <T extends { date?: string }>(items: T[]) => [...items].sort((a, b) => String(b.date).localeCompare(String(a.date)))[0]

function healthTimestamp(entry: HealthEntry) {
  return `${entry.date}T${entry.time || '12:00'}`
}

function focusLabel(focus: CoachFocus) {
  return ({ balanced: 'ausgewogene Entwicklung', strength: 'Kraft', endurance: 'Ausdauer', recovery: 'Erholung', weight: 'Gewichtsmanagement' })[focus]
}

export function createCoachBriefing(data: AppData): CoachBriefing {
  const recentWorkouts = data.workouts.filter(session => session.completed && daysAgo(session.date) <= 14)
  const last7Workouts = recentWorkouts.filter(session => daysAgo(session.date) <= 7)
  const previous7Workouts = recentWorkouts.filter(session => daysAgo(session.date) > 7)
  const recentHealth = data.health.filter(entry => daysAgo(healthTimestamp(entry)) <= 7)
  const latestHealth = [...recentHealth].sort((a, b) => healthTimestamp(b).localeCompare(healthTimestamp(a)))[0]
  const latestSleep = latest(data.sleep)
  const latestActivity = latest(data.activity)
  const latestNutrition = latest(data.nutrition)

  const sleepHours = latestHealth?.sleepHours ?? ((latestSleep?.durationMinutes ?? 0) / 60)
  const sleepScore = latestSleep?.score ?? latestHealth?.sleepQuality ? Math.min(100, (latestSleep?.score ?? latestHealth?.sleepQuality ?? 0) * (latestSleep?.score ? 1 : 10)) : 0
  const readiness = latestHealth?.readiness ? latestHealth.readiness * 10 : 0
  const stress = latestHealth?.stress ? latestHealth.stress * 10 : 0
  const soreness = latestHealth?.soreness ? latestHealth.soreness * 10 : 0
  const avgRpe = average(last7Workouts.map(session => session.sessionRpe ?? average(completedSets(session).map(set => set.rpe).filter(Boolean))).filter(Boolean))
  const currentVolume = last7Workouts.reduce((sum, session) => sum + volume(session), 0)
  const previousVolume = previous7Workouts.reduce((sum, session) => sum + volume(session), 0)
  const loadChange = previousVolume ? ((currentVolume - previousVolume) / previousVolume) * 100 : 0
  const bloodPressureAttention = Boolean(latestHealth?.systolic && latestHealth.systolic >= 160) || Boolean(latestHealth?.diastolic && latestHealth.diastolic >= 100)
  const symptoms = latestHealth?.symptoms ?? []
  const symptomAttention = symptoms.some(item => /brust|atem|schwindel|ohnmacht/i.test(item))

  let score = 68
  if (readiness) score += (readiness - 60) * 0.22
  if (sleepHours) score += (sleepHours - 7) * 5
  if (sleepScore) score += (sleepScore - 70) * 0.12
  if (stress) score -= Math.max(0, stress - 50) * 0.18
  if (soreness) score -= Math.max(0, soreness - 40) * 0.15
  if (avgRpe >= 8.5) score -= 9
  if (loadChange > 25) score -= 8
  if (bloodPressureAttention) score -= 18
  if (symptomAttention) score = Math.min(score, 25)
  score = Math.max(0, Math.min(100, Math.round(score)))

  const recommendations: CoachRecommendation[] = []
  const add = (recommendation: CoachRecommendation) => recommendations.push(recommendation)

  if (symptomAttention) {
    add({ id: 'health-symptoms', category: 'health', priority: 'high', title: 'Training heute aussetzen', message: 'Die eingetragenen Symptome gehören nicht in eine automatische Trainingsentscheidung.', action: 'Belastung stoppen und medizinisch abklären.', evidence: [`Symptome: ${symptoms.join(', ')}`] })
  } else if (bloodPressureAttention && data.coachPreferences.conservativeHealthMode) {
    add({ id: 'health-bp', category: 'health', priority: 'high', title: 'Blutdruck zuerst kontrollieren', message: 'Der letzte Blutdruckwert liegt deutlich über deinem üblichen Trainingsbereich.', action: 'In Ruhe erneut messen und heute keine intensive Einheit starten.', evidence: [`Letzter Wert: ${latestHealth?.systolic}/${latestHealth?.diastolic} mmHg`] })
  }

  if (sleepHours > 0 && sleepHours < 6) {
    add({ id: 'sleep-low', category: 'sleep', priority: 'high', title: 'Schlafdefizit berücksichtigen', message: 'Weniger als sechs Stunden Schlaf können Leistung, Technik und Erholung beeinträchtigen.', action: 'Volumen um etwa 20 % reduzieren und keine Maximalversuche.', evidence: [`Letzte Schlafdauer: ${sleepHours.toFixed(1)} Stunden`] })
  }

  if (loadChange > 25) {
    add({ id: 'load-spike', category: 'training', priority: 'high', title: 'Belastung nicht weiter steigern', message: 'Das Trainingsvolumen ist gegenüber der Vorwoche stark angestiegen.', action: 'Gewichte halten oder eine leichtere Einheit wählen.', evidence: [`Volumenänderung: +${Math.round(loadChange)} %`, `Aktuelle Woche: ${Math.round(currentVolume).toLocaleString('de-DE')} kg`] })
  } else if (avgRpe > 0 && avgRpe < 7.5 && score >= 75 && last7Workouts.length > 0) {
    add({ id: 'progress-ready', category: 'training', priority: 'medium', title: 'Kontrollierte Progression möglich', message: 'Erholung und Anstrengung sprechen für eine kleine Steigerung.', action: 'Bei einer Hauptübung 1–2 Wiederholungen oder 2,5 % Gewicht ergänzen.', evidence: [`Coach-Score: ${score}/100`, `Ø RPE: ${avgRpe.toFixed(1)}`] })
  }

  if (last7Workouts.length < Math.max(2, data.coachPreferences.trainingDaysPerWeek - 1) && score >= 55) {
    add({ id: 'consistency', category: 'training', priority: 'medium', title: 'Nächste Einheit fest einplanen', message: 'Die Trainingshäufigkeit liegt unter deinem persönlichen Wochenziel.', action: `Plane eine Einheit von maximal ${data.coachPreferences.maxSessionMinutes} Minuten.`, evidence: [`Diese Woche: ${last7Workouts.length} Einheiten`, `Ziel: ${data.coachPreferences.trainingDaysPerWeek} Einheiten`] })
  }

  if ((latestActivity?.steps ?? 0) < 5000 && latestActivity?.date) {
    add({ id: 'activity-low', category: 'activity', priority: 'low', title: 'Sanfte Alltagsbewegung ergänzen', message: 'Die letzte Aktivitätsmessung lag unter 5.000 Schritten.', action: '20–30 Minuten locker gehen, sofern du dich gut fühlst.', evidence: [`Schritte: ${(latestActivity?.steps ?? 0).toLocaleString('de-DE')}`] })
  }

  if (latestNutrition && (latestNutrition.protein ?? 0) < 100) {
    add({ id: 'protein-low', category: 'nutrition', priority: 'low', title: 'Proteinverteilung prüfen', message: 'Die zuletzt erfasste Proteinmenge liegt unter deinem typischen Muskelaufbau-Bereich.', action: 'Protein über mehrere Mahlzeiten verteilen.', evidence: [`Erfasst: ${latestNutrition.protein ?? 0} g`] })
  }

  if (!recommendations.length) {
    add({ id: 'stable', category: 'recovery', priority: 'low', title: 'Stabile Ausgangslage', message: `Die verfügbaren Daten zeigen keine auffällige Abweichung. Schwerpunkt: ${focusLabel(data.coachPreferences.focus)}.`, action: 'Den geplanten Umfang beibehalten und Technik priorisieren.', evidence: [`Coach-Score: ${score}/100`] })
  }

  const status = score >= 75 ? 'ready' : score >= 50 ? 'moderate' : 'recover'
  const headline = status === 'ready' ? 'Bereit für eine kontrollierte Einheit' : status === 'moderate' ? 'Heute moderat und sauber trainieren' : 'Erholung und Sicherheit haben Vorrang'
  const summary = `Die Einschätzung basiert auf ${recentHealth.length} Gesundheitswerten, ${recentWorkouts.length} Trainings und den zuletzt verfügbaren Schlaf-, Aktivitäts- und Ernährungsdaten.`

  return {
    score,
    status,
    headline,
    summary,
    recommendations: recommendations.sort((a, b) => ({ high: 0, medium: 1, low: 2 })[a.priority] - ({ high: 0, medium: 1, low: 2 })[b.priority]).slice(0, 6),
    signals: [
      { label: 'Schlaf', value: sleepHours ? `${sleepHours.toFixed(1)} Std.` : 'Keine Daten', state: sleepHours >= 7 ? 'good' : sleepHours > 0 ? 'attention' : 'neutral' },
      { label: 'Tagesform', value: readiness ? `${Math.round(readiness)}/100` : 'Keine Daten', state: readiness >= 70 ? 'good' : readiness > 0 ? 'attention' : 'neutral' },
      { label: 'Belastung', value: previousVolume ? `${loadChange >= 0 ? '+' : ''}${Math.round(loadChange)} %` : 'Basisphase', state: loadChange > 25 ? 'attention' : 'good' },
      { label: 'Training', value: `${last7Workouts.length}/${data.coachPreferences.trainingDaysPerWeek}`, state: last7Workouts.length >= data.coachPreferences.trainingDaysPerWeek ? 'good' : 'neutral' },
    ],
  }
}
