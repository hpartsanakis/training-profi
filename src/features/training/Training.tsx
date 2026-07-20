import { useEffect, useMemo, useState } from 'react'
import { Check, ChevronDown, ChevronUp, CircleStop, Clock3, Dumbbell, Eye, History, Medal, Pause, Play, Plus, RotateCcw, Save, TimerReset, Trash2, Trophy, X } from 'lucide-react'
import type { TrainingDay } from '@/shared/data/weeklyPlan'
import type { ExerciseLog, SetEntry, WorkoutMood, WorkoutSession } from '@/shared/types/training'
import { getExercises, getPlan, getProfile, KEYS, readLocal, writeLocal } from '@/shared/services/storage'
import { activeElapsedSeconds, completedRepCount, completedSetCount, detectPersonalRecords, estimatedCalories, recoveryRecommendation, sessionVolume, totalSetCount } from './workoutEngine'

const uid = () => crypto.randomUUID?.() || `${Date.now()}-${Math.random()}`
const weekdayIndex = () => { const day = new Date().getDay(); return day === 0 ? 6 : day - 1 }
const isNonStrength = (name: string) => /min\.|crosstrainer|fahrrad|laufband|dehnen|mobilität|faszien|spaziergang|kein kraft|leichte gewichte|je /i.test(name)
const createSet = (setNumber: number, weight = 0, reps = 12): SetEntry => ({ id: uid(), setNumber, weight, reps, rpe: 5, completed: false })
const formatTime = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

function lastExercise(history: WorkoutSession[], name: string) {
  for (const workout of history) {
    const exercise = workout.exercises.find(item => item.name === name)
    const sets = exercise?.sets.filter(set => set.completed) ?? []
    if (sets.length) {
      const last = sets[sets.length - 1]
      if (!last) continue
      return { weight: last.weight, rpe: sets.reduce((sum, set) => sum + set.rpe, 0) / sets.length }
    }
  }
}

function createSession(day: TrainingDay, history: WorkoutSession[], recoveryScore: number): WorkoutSession {
  const definitions = getExercises()
  const factor = recoveryRecommendation(recoveryScore).factor
  const exercises: ExerciseLog[] = day.exercises.filter(name => !isNonStrength(name)).map(name => {
    const previous = lastExercise(history, name)
    const definition = definitions.find(item => item.name === name)
    const base = previous ? previous.weight + (previous.rpe <= 6.5 ? 2.5 : previous.rpe >= 9 ? -2.5 : 0) : 0
    const suggested = Math.max(0, Math.round(base * factor * 2) / 2)
    return {
      name,
      sets: Array.from({ length: definition?.defaultSets || 2 }, (_, index) => createSet(index + 1, suggested, definition?.defaultReps || 12)),
      note: '', previousWeight: previous?.weight,
      suggestion: previous ? (factor < 1 ? 'Recovery-bedingt reduziert' : previous.rpe <= 6.5 ? 'Leicht steigern' : previous.rpe >= 9 ? 'Gewicht reduzieren' : 'Gewicht halten') : 'Erstes Training',
    }
  })
  return { id: uid(), date: new Date().toISOString().slice(0, 10), day: day.day, title: day.title, startedAt: new Date().toISOString(), pausedDurationSeconds: 0, exercises, generalNote: '', completed: false, recoveryScore }
}

export function Training() {
  const plan = getPlan()
  const profile = getProfile()
  const [selectedDay, setSelectedDay] = useState(plan[weekdayIndex()] || plan[0])
  const [session, setSession] = useState<WorkoutSession | null>(() => readLocal(KEYS.active, null))
  const [history, setHistory] = useState<WorkoutSession[]>(() => readLocal(KEYS.history, []))
  const [expanded, setExpanded] = useState<string | null>(session?.exercises[0]?.name ?? null)
  const [rest, setRest] = useState(0)
  const [restRunning, setRestRunning] = useState(false)
  const [restPreset, setRestPreset] = useState(75)
  const [historyItem, setHistoryItem] = useState<WorkoutSession | null>(null)
  const [summary, setSummary] = useState<WorkoutSession | null>(null)
  const [elapsed, setElapsed] = useState(session ? activeElapsedSeconds(session) : 0)
  const [error, setError] = useState('')
  const recoveryScore = readLocal<{ score?: number }>(KEYS.recoverySettings, {}).score ?? 72

  useEffect(() => { if (session) writeLocal(KEYS.active, session); else localStorage.removeItem(KEYS.active) }, [session])
  useEffect(() => writeLocal(KEYS.history, history), [history])
  useEffect(() => {
    if (!session) return
    const timer = window.setInterval(() => setElapsed(activeElapsedSeconds(session)), 1000)
    return () => window.clearInterval(timer)
  }, [session])
  useEffect(() => {
    if (!restRunning || rest <= 0) return
    const timer = window.setInterval(() => setRest(value => value - 1), 1000)
    return () => window.clearInterval(timer)
  }, [restRunning, rest])
  useEffect(() => { if (rest === 0) setRestRunning(false) }, [rest])

  const completedSets = useMemo(() => session ? completedSetCount(session) : 0, [session])
  const totalSets = useMemo(() => session ? totalSetCount(session) : 0, [session])
  const reps = useMemo(() => session ? completedRepCount(session) : 0, [session])
  const volume = useMemo(() => session ? sessionVolume(session) : 0, [session])
  const calories = useMemo(() => session ? estimatedCalories(session, profile.bodyWeightKg) : 0, [session, profile.bodyWeightKg])

  const updateSet = (name: string, id: string, patch: Partial<SetEntry>) => setSession(current => current ? { ...current, exercises: current.exercises.map(exercise => exercise.name === name ? { ...exercise, sets: exercise.sets.map(set => set.id === id ? { ...set, ...patch } : set) } : exercise) } : current)
  const updateExercise = (name: string, patch: Partial<ExerciseLog>) => setSession(current => current ? { ...current, exercises: current.exercises.map(exercise => exercise.name === name ? { ...exercise, ...patch } : exercise) } : current)
  const togglePause = () => setSession(current => {
    if (!current) return current
    if (!current.pausedAt) return { ...current, pausedAt: new Date().toISOString() }
    const extra = Math.floor((Date.now() - new Date(current.pausedAt).getTime()) / 1000)
    return { ...current, pausedAt: undefined, pausedDurationSeconds: (current.pausedDurationSeconds ?? 0) + extra }
  })
  const completeSet = (exerciseName: string, set: SetEntry) => {
    const completed = !set.completed
    updateSet(exerciseName, set.id, { completed, completedAt: completed ? new Date().toISOString() : undefined })
    if (completed) { setRest(restPreset); setRestRunning(true) }
  }
  const addSet = (exercise: ExerciseLog) => updateExercise(exercise.name, { sets: [...exercise.sets, createSet(exercise.sets.length + 1, exercise.sets[exercise.sets.length - 1]?.weight, exercise.sets[exercise.sets.length - 1]?.reps)] })
  const finish = () => {
    if (!session || completedSets === 0) { setError('Bitte mindestens einen Satz abschließen.'); return }
    const finishedAt = new Date().toISOString()
    const finished = { ...session, pausedAt: undefined, finishedAt, durationMinutes: Math.max(1, Math.round(activeElapsedSeconds(session) / 60)), estimatedCalories: calories, completed: true }
    const records = detectPersonalRecords(finished, history)
    const done = { ...finished, personalRecords: records }
    setHistory(items => [done, ...items].slice(0, 500)); setSession(null); setSummary(done); setRest(0); setRestRunning(false); setError('')
  }
  const saveSummary = (rpe: number, mood: WorkoutMood, note: string) => {
    if (!summary) return
    const updated = { ...summary, sessionRpe: rpe, mood, generalNote: note }
    setHistory(items => items.map(item => item.id === updated.id ? updated : item)); setSummary(null)
  }

  if (!session) return <section className="page workout-home">
    <header className="simple-header"><p className="eyebrow">Sprint 8 · Workout Player</p><h1>Training starten</h1><p className="muted">Live-Zeit, Satzprotokoll, Pausentimer, Rekorde und Abschlussanalyse.</p></header>
    <article className="recovery-start-card"><div><strong>{recoveryScore}/100</strong><span>Recovery</span></div><p>{recoveryRecommendation(recoveryScore).label}</p></article>
    <div className="training-day-picker">{plan.map(day => <button key={day.day} className={selectedDay?.day === day.day ? 'day-chip active' : 'day-chip'} onClick={() => setSelectedDay(day)}><strong>{day.day.slice(0, 2)}</strong><span>{day.title}</span></button>)}</div>
    {selectedDay && <article className="today-card training-start-card"><p className="eyebrow">{selectedDay.day}</p><h2>{selectedDay.title}</h2><p>{selectedDay.duration}</p><ul className="preview-list">{selectedDay.exercises.slice(0, 6).map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}</ul><button className="primary-button" onClick={() => setSession(createSession(selectedDay, history, recoveryScore))}><Play size={19}/> Training beginnen</button></article>}
    <section className="history-section"><h2><History size={21}/> Trainingshistorie</h2>{history.length === 0 ? <p className="muted">Noch keine abgeschlossenen Einheiten.</p> : history.slice(0, 12).map(item => <article className="history-card history-card-action" key={item.id}><button onClick={() => setHistoryItem(item)}><div><strong>{item.title}</strong><span>{new Date(item.date).toLocaleDateString('de-DE')} · {item.durationMinutes || 0} Min.</span></div><div className="history-metric"><strong>{sessionVolume(item).toLocaleString('de-DE')} kg</strong><Eye size={17}/></div></button></article>)}</section>
    {historyItem && <HistoryModal session={historyItem} onClose={() => setHistoryItem(null)} onDelete={() => { setHistory(items => items.filter(item => item.id !== historyItem.id)); setHistoryItem(null) }}/>} 
    {summary && <WorkoutSummary session={summary} onSave={saveSummary}/>} 
  </section>

  return <section className="page training-page workout-player">
    <header className="training-header"><div><p className="eyebrow">Live-Training</p><h1>{session.title}</h1><p className="muted">{completedSets}/{totalSets} Sätze · {Math.round(totalSets ? completedSets / totalSets * 100 : 0)} %</p></div><div className="workout-header-actions"><button className="icon-button" onClick={togglePause}>{session.pausedAt ? <Play/> : <Pause/>}</button><button className="danger-button" onClick={() => { if (confirm('Aktives Training verwerfen?')) setSession(null) }}><RotateCcw size={18}/></button></div></header>
    <div className="workout-clock"><Clock3/><strong>{formatTime(elapsed)}</strong><span>{session.pausedAt ? 'Pausiert' : 'Gesamtzeit'}</span></div>
    <div className="progress-track"><span style={{ width: totalSets ? `${completedSets / totalSets * 100}%` : '0%' }}/></div>
    <div className="live-stat-grid"><article><Check/><strong>{completedSets}</strong><span>Sätze</span></article><article><Dumbbell/><strong>{volume.toLocaleString('de-DE')}</strong><span>kg Volumen</span></article><article><TimerReset/><strong>{reps}</strong><span>Wdh.</span></article><article><Trophy/><strong>{calories}</strong><span>kcal ca.</span></article></div>
    <div className="exercise-stack">{session.exercises.map(exercise => {
      const open = expanded === exercise.name
      return <article className={exercise.sets.every(set => set.completed) ? 'exercise-card done' : 'exercise-card'} key={exercise.name}>
        <button className="exercise-heading" onClick={() => setExpanded(open ? null : exercise.name)}><div><span className="exercise-check">{exercise.sets.every(set => set.completed) && <Check size={16}/>}</span><strong>{exercise.name}</strong></div>{open ? <ChevronUp/> : <ChevronDown/>}</button>
        {open && <div className="exercise-body"><div className="suggestion-row"><span>{exercise.suggestion}</span><strong>{exercise.previousWeight !== undefined ? `Zuletzt ${exercise.previousWeight} kg` : 'Kein Vergleich'}</strong></div><div className="set-labels"><span>Satz</span><span>kg</span><span>Wdh.</span><span>RPE</span><span>Fertig</span></div>{exercise.sets.map(set => <div className="set-row" key={set.id}><strong>{set.setNumber}</strong><input aria-label="Gewicht" type="number" step=".5" value={set.weight} onChange={event => updateSet(exercise.name, set.id, { weight: Number(event.target.value) })}/><input aria-label="Wiederholungen" type="number" value={set.reps} onChange={event => updateSet(exercise.name, set.id, { reps: Number(event.target.value) })}/><input aria-label="RPE" type="number" min="1" max="10" value={set.rpe} onChange={event => updateSet(exercise.name, set.id, { rpe: Number(event.target.value) })}/><button className={set.completed ? 'set-check checked' : 'set-check'} onClick={() => completeSet(exercise.name, set)}><Check size={18}/></button></div>)}<button className="secondary-button add-set" onClick={() => addSet(exercise)}><Plus size={17}/> Satz hinzufügen</button><textarea placeholder="Notiz, Technik oder Beschwerden" value={exercise.note} onChange={event => updateExercise(exercise.name, { note: event.target.value })}/></div>}
      </article>
    })}</div>
    <textarea className="general-note" placeholder="Allgemeine Trainingsnotiz" value={session.generalNote} onChange={event => setSession({ ...session, generalNote: event.target.value })}/>{error && <p className="form-error">{error}</p>}<button className="finish-button" onClick={finish}><Save size={19}/> Training abschließen</button>
    {(rest > 0 || restRunning) && <div className="rest-timer"><div><p>Pausentimer</p><strong>{formatTime(rest)}</strong><span>{restPreset} Sek. Standard</span></div><button onClick={() => setRest(value => value + 30)}>+30</button><button onClick={() => setRestRunning(value => !value)}>{restRunning ? <Pause/> : <Play/>}</button><button onClick={() => { setRest(0); setRestRunning(false) }}><CircleStop/></button><select aria-label="Pausenlänge" value={restPreset} onChange={event => setRestPreset(Number(event.target.value))}><option value="60">60 s</option><option value="75">75 s</option><option value="90">90 s</option><option value="120">120 s</option></select></div>}
  </section>
}

function HistoryModal({ session, onClose, onDelete }: { session: WorkoutSession; onClose: () => void; onDelete: () => void }) {
  return <div className="modal-backdrop" onClick={onClose}><article className="modal-sheet history-detail" onClick={event => event.stopPropagation()}><button className="modal-close" onClick={onClose}><X/></button><p className="eyebrow">{new Date(session.date).toLocaleDateString('de-DE')}</p><h2>{session.title}</h2><div className="detail-meta"><span><Clock3 size={17}/>{session.durationMinutes || 0} Min.</span><span><Medal size={17}/>{sessionVolume(session)} kg</span><span><Trophy size={17}/>{session.personalRecords?.length || 0} Rekorde</span></div>{session.exercises.map(exercise => <div className="history-exercise" key={exercise.name}><strong>{exercise.name}</strong>{exercise.sets.filter(set => set.completed).map(set => <span key={set.id}>{set.weight} kg × {set.reps} · RPE {set.rpe}</span>)}</div>)}<button className="settings-action danger" onClick={() => { if (confirm('Eintrag löschen?')) onDelete() }}><Trash2 size={18}/> Löschen</button></article></div>
}

function WorkoutSummary({ session, onSave }: { session: WorkoutSession; onSave: (rpe: number, mood: WorkoutMood, note: string) => void }) {
  const [rpe, setRpe] = useState(7)
  const [mood, setMood] = useState<WorkoutMood>('good')
  const [note, setNote] = useState(session.generalNote)
  return <div className="modal-backdrop"><article className="modal-sheet workout-summary"><p className="eyebrow">Training abgeschlossen</p><h2>Starke Einheit!</h2><div className="summary-grid"><article><Clock3/><strong>{session.durationMinutes}</strong><span>Minuten</span></article><article><Dumbbell/><strong>{sessionVolume(session)}</strong><span>kg Volumen</span></article><article><Check/><strong>{completedSetCount(session)}</strong><span>Sätze</span></article><article><Trophy/><strong>{session.personalRecords?.length || 0}</strong><span>Rekorde</span></article></div>{Boolean(session.personalRecords?.length) && <div className="record-banner"><Trophy/><div><strong>Neue persönliche Bestleistung</strong><span>{session.personalRecords?.[0]?.exerciseName}</span></div></div>}<label>Subjektive Belastung (RPE {rpe})<input type="range" min="1" max="10" value={rpe} onChange={event => setRpe(Number(event.target.value))}/></label><label>Stimmung<select value={mood} onChange={event => setMood(event.target.value as WorkoutMood)}><option value="low">Schwach</option><option value="neutral">Neutral</option><option value="good">Gut</option><option value="great">Sehr gut</option></select></label><label>Abschlussnotiz<textarea value={note} onChange={event => setNote(event.target.value)}/></label><button className="primary-button" onClick={() => onSave(rpe, mood, note)}><Save size={18}/> Zusammenfassung speichern</button></article></div>
}
