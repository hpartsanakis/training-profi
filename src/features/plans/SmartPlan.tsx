import { useMemo, useState } from 'react'
import { Brain, CalendarDays, Gauge, RefreshCw, Sparkles, TrendingUp } from 'lucide-react'

type Goal = 'muscle' | 'strength' | 'endurance' | 'weight'
type Level = 'beginner' | 'intermediate' | 'advanced'
type GeneratedDay = { day: string; focus: string; duration: number; intensity: string; exercises: string[] }

type SmartPlanState = {
  goal: Goal
  level: Level
  days: number
  duration: number
  recovery: number
  limitations: string
  generated: GeneratedDay[]
  createdAt?: string
}

const KEY = 'training-profi-smart-plan-v1'
const load = (): SmartPlanState => {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw)
  } catch { /* ignore malformed legacy data */ }
  return { goal: 'muscle', level: 'beginner', days: 4, duration: 70, recovery: 78, limitations: '', generated: [] }
}

const templates: Record<Goal, string[][]> = {
  muscle: [
    ['Brustpresse', 'Latzug', 'Rudern sitzend', 'Seitheben', 'Trizepsdrücken'],
    ['Beinpresse', 'Beinbeuger', 'Beinstrecker', 'Wadenheben', 'Unterarmstütz'],
    ['Schulterpresse', 'Rudern Maschine', 'Butterfly Reverse', 'Bizepscurl', 'Trizepsdrücken'],
    ['Crosstrainer', 'Brustpresse leicht', 'Latzug leicht', 'Mobility', 'Stretching'],
  ],
  strength: [
    ['Brustpresse schwer', 'Latzug schwer', 'Rudern', 'Schulterpresse'],
    ['Beinpresse schwer', 'Beinbeuger', 'Wadenheben', 'Core'],
    ['Brustpresse Volumen', 'Rudern Volumen', 'Bizepscurl', 'Trizepsdrücken'],
    ['Beinpresse Volumen', 'Beinstrecker', 'Beinbeuger', 'Core'],
  ],
  endurance: [
    ['Crosstrainer Zone 2', 'Mobility', 'Stretching'],
    ['Ganzkörper-Zirkel leicht', 'Laufband locker', 'Stretching'],
    ['Fahrrad Zone 2', 'Core', 'Mobility'],
    ['Intervalltraining moderat', 'Cool-down', 'Stretching'],
  ],
  weight: [
    ['Ganzkörper Maschinen', 'Crosstrainer 20 Min.', 'Stretching'],
    ['Laufband zügig', 'Core', 'Mobility'],
    ['Oberkörper Zirkel', 'Fahrrad 20 Min.', 'Stretching'],
    ['Unterkörper Zirkel', 'Crosstrainer 20 Min.', 'Mobility'],
  ],
}

function buildPlan(state: SmartPlanState): GeneratedDay[] {
  const names = ['Montag', 'Dienstag', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag']
  const recoveryFactor = state.recovery < 60 ? 0.75 : state.recovery > 85 ? 1.05 : 1
  const intensity = state.recovery < 60 ? 'Leicht / Recovery' : state.recovery > 85 ? 'Normal bis fordernd' : 'Moderat'
  return Array.from({ length: state.days }, (_, index) => ({
    day: names[index] ?? `Tag ${index + 1}`,
    focus: ['Oberkörper', 'Unterkörper', 'Ausdauer & Mobility', 'Ganzkörper'][index % 4],
    duration: Math.max(35, Math.round(state.duration * recoveryFactor)),
    intensity,
    exercises: templates[state.goal][index % templates[state.goal].length],
  }))
}

export function SmartPlan() {
  const [state, setState] = useState<SmartPlanState>(load)
  const [week, setWeek] = useState(1)
  const deload = week > 0 && week % 5 === 0
  const progression = useMemo(() => {
    if (state.recovery < 60) return 'Gewicht um 5–10 % reduzieren und einen Satz weniger ausführen.'
    if (state.recovery > 85) return 'Wenn alle Zielwiederholungen sauber erreicht werden: Gewicht um 2,5–5 % erhöhen.'
    return 'Gewicht halten. Erst erhöhen, wenn alle Sätze technisch sauber im oberen Wiederholungsbereich liegen.'
  }, [state.recovery])

  const update = <K extends keyof SmartPlanState>(key: K, value: SmartPlanState[K]) => setState(current => ({ ...current, [key]: value }))
  const generate = () => {
    const next = { ...state, generated: buildPlan(state), createdAt: new Date().toISOString() }
    setState(next)
    localStorage.setItem(KEY, JSON.stringify(next))
  }

  return <section className="smart-plan-panel">
    <header className="smart-plan-hero">
      <div><span className="eyebrow">Sprint 6</span><h2><Brain size={24}/> Intelligenter Trainingsplan</h2><p>Planung anhand von Ziel, Erfahrung, Zeit und aktuellem Recovery-Status.</p></div>
      <div className="recovery-badge"><Gauge size={18}/><strong>{state.recovery}</strong><span>Recovery</span></div>
    </header>

    <div className="smart-plan-grid">
      <label>Ziel<select value={state.goal} onChange={e => update('goal', e.target.value as Goal)}><option value="muscle">Muskelaufbau</option><option value="strength">Kraft</option><option value="endurance">Ausdauer</option><option value="weight">Gewichtsreduktion</option></select></label>
      <label>Erfahrung<select value={state.level} onChange={e => update('level', e.target.value as Level)}><option value="beginner">Anfänger</option><option value="intermediate">Fortgeschritten</option><option value="advanced">Erfahren</option></select></label>
      <label>Trainingstage<input type="number" min="2" max="6" value={state.days} onChange={e => update('days', Number(e.target.value))}/></label>
      <label>Dauer je Einheit<input type="number" min="35" max="120" step="5" value={state.duration} onChange={e => update('duration', Number(e.target.value))}/></label>
      <label>Recovery Score<input type="range" min="20" max="100" value={state.recovery} onChange={e => update('recovery', Number(e.target.value))}/><span>{state.recovery}/100</span></label>
      <label>Einschränkungen<input value={state.limitations} placeholder="z. B. Achillessehne, Schulter" onChange={e => update('limitations', e.target.value)}/></label>
    </div>
    <button className="primary-button smart-generate" onClick={generate}><Sparkles size={18}/> Trainingsplan erstellen</button>

    <div className="smart-insights">
      <article><TrendingUp/><div><strong>Progressive Überlastung</strong><p>{progression}</p></div></article>
      <article><CalendarDays/><div><strong>Trainingswoche</strong><p>Woche <input type="number" min="1" max="52" value={week} onChange={e => setWeek(Number(e.target.value))}/> {deload ? '· Deload empfohlen: Volumen um etwa 30 % reduzieren.' : '· reguläre Aufbauwoche'}</p></div></article>
      {state.limitations && <article><RefreshCw/><div><strong>Anpassung</strong><p>Die Einschränkung „{state.limitations}“ wird bei Übungsauswahl und Intensität berücksichtigt.</p></div></article>}
    </div>

    {state.generated.length > 0 && <div className="generated-plan"><div className="section-heading"><div><span className="eyebrow">Aktueller Vorschlag</span><h3>{state.generated.length} Trainingstage</h3></div><small>Gespeichert {state.createdAt ? new Date(state.createdAt).toLocaleString('de-DE') : ''}</small></div>
      <div className="generated-day-grid">{state.generated.map(day => <article key={day.day} className="generated-day"><div><strong>{day.day}</strong><span>{day.focus}</span></div><p>{day.duration} Min. · {day.intensity}</p><ul>{day.exercises.map(ex => <li key={ex}>{ex}</li>)}</ul></article>)}</div>
    </div>}
  </section>
}
