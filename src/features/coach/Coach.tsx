import { useMemo, useState } from 'react'
import {
  Activity,
  AlertTriangle,
  Brain,
  Check,
  ChevronRight,
  Dumbbell,
  HeartPulse,
  Moon,
  RefreshCw,
  Settings2,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Utensils,
} from 'lucide-react'
import type { CoachFocus } from '@/models/domain'
import { useAppStore } from '@/store/useAppStore'
import { createCoachBriefing, type CoachCategory, type CoachRecommendation } from './aiCoach'

const categoryIcon: Record<CoachCategory, typeof Activity> = {
  training: Dumbbell,
  recovery: RefreshCw,
  sleep: Moon,
  health: HeartPulse,
  activity: Activity,
  nutrition: Utensils,
}

const focusOptions: { value: CoachFocus; label: string }[] = [
  { value: 'balanced', label: 'Ausgewogen' },
  { value: 'strength', label: 'Kraft' },
  { value: 'endurance', label: 'Ausdauer' },
  { value: 'recovery', label: 'Erholung' },
  { value: 'weight', label: 'Gewicht' },
]

function RecommendationCard({ item, onFeedback }: { item: CoachRecommendation; onFeedback: (helpful: boolean) => void }) {
  const Icon = categoryIcon[item.category]
  const [rated, setRated] = useState<boolean | null>(null)

  const rate = (helpful: boolean) => {
    setRated(helpful)
    onFeedback(helpful)
  }

  return (
    <article className={`ai-recommendation priority-${item.priority}`}>
      <div className="ai-rec-icon"><Icon size={22} /></div>
      <div className="ai-rec-body">
        <div className="ai-rec-heading">
          <div>
            <span className="ai-priority">{item.priority === 'high' ? 'Wichtig' : item.priority === 'medium' ? 'Empfohlen' : 'Optional'}</span>
            <h3>{item.title}</h3>
          </div>
          <ChevronRight size={20} />
        </div>
        <p>{item.message}</p>
        <div className="ai-action"><Check size={16} /><strong>{item.action}</strong></div>
        <details>
          <summary>Warum diese Empfehlung?</summary>
          <ul>{item.evidence.map(value => <li key={value}>{value}</li>)}</ul>
        </details>
        <div className="ai-feedback">
          <span>War das hilfreich?</span>
          <button className={rated === true ? 'selected' : ''} onClick={() => rate(true)} aria-label="Hilfreich"><ThumbsUp size={16} /></button>
          <button className={rated === false ? 'selected' : ''} onClick={() => rate(false)} aria-label="Nicht hilfreich"><ThumbsDown size={16} /></button>
        </div>
      </div>
    </article>
  )
}

export function Coach() {
  const { data, update } = useAppStore()
  const [showSettings, setShowSettings] = useState(false)
  const briefing = useMemo(() => createCoachBriefing(data), [data])

  const savePreference = <K extends keyof typeof data.coachPreferences>(key: K, value: typeof data.coachPreferences[K]) => {
    update(current => ({ ...current, coachPreferences: { ...current.coachPreferences, [key]: value } }))
  }

  const saveFeedback = (recommendationId: string, helpful: boolean) => {
    update(current => ({
      ...current,
      coachFeedback: [
        ...current.coachFeedback.filter(item => item.recommendationId !== recommendationId),
        { id: crypto.randomUUID(), recommendationId, helpful, createdAt: new Date().toISOString() },
      ],
    }))
  }

  return (
    <section className="page ai-coach-page">
      <header className="simple-header ai-coach-header">
        <div>
          <p className="eyebrow"><Sparkles size={15} /> Sprint 11</p>
          <h1>KI-Coach</h1>
          <p className="muted">Tägliche, nachvollziehbare Empfehlungen aus deinen eigenen Daten – lokal und ohne externe KI-API.</p>
        </div>
        <button className="secondary-button" onClick={() => setShowSettings(value => !value)}><Settings2 size={18} /> Coach einstellen</button>
      </header>

      {showSettings && (
        <article className="analysis-card ai-settings-card">
          <div className="analysis-title"><h2><Settings2 /> Persönliche Steuerung</h2></div>
          <div className="ai-settings-grid">
            <label>
              Schwerpunkt
              <select value={data.coachPreferences.focus} onChange={event => savePreference('focus', event.target.value as CoachFocus)}>
                {focusOptions.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
              </select>
            </label>
            <label>
              Trainingstage pro Woche
              <input type="number" min="2" max="7" value={data.coachPreferences.trainingDaysPerWeek} onChange={event => savePreference('trainingDaysPerWeek', Number(event.target.value))} />
            </label>
            <label>
              Maximale Einheit
              <select value={data.coachPreferences.maxSessionMinutes} onChange={event => savePreference('maxSessionMinutes', Number(event.target.value))}>
                {[45, 60, 75, 90].map(value => <option key={value} value={value}>{value} Minuten</option>)}
              </select>
            </label>
            <label className="ai-toggle-label">
              <input type="checkbox" checked={data.coachPreferences.conservativeHealthMode} onChange={event => savePreference('conservativeHealthMode', event.target.checked)} />
              <span><strong>Gesundheitsmodus</strong><small>Bei auffälligen Vitalwerten besonders vorsichtig empfehlen.</small></span>
            </label>
          </div>
        </article>
      )}

      <article className={`ai-briefing-hero status-${briefing.status}`}>
        <div className="ai-score-ring" style={{ '--coach-score': `${briefing.score * 3.6}deg` } as React.CSSProperties}>
          <div><strong>{briefing.score}</strong><span>/100</span></div>
        </div>
        <div className="ai-hero-copy">
          <p className="eyebrow"><Brain size={16} /> Heutige Einschätzung</p>
          <h2>{briefing.headline}</h2>
          <p>{briefing.summary}</p>
          <div className="ai-hero-badge">{briefing.status === 'ready' ? 'Training möglich' : briefing.status === 'moderate' ? 'Intensität anpassen' : 'Erholung bevorzugen'}</div>
        </div>
        {briefing.status === 'recover' ? <AlertTriangle className="ai-hero-symbol" /> : <Sparkles className="ai-hero-symbol" />}
      </article>

      <div className="ai-signal-grid">
        {briefing.signals.map(signal => (
          <article key={signal.label} className={`ai-signal state-${signal.state}`}>
            <span>{signal.label}</span>
            <strong>{signal.value}</strong>
          </article>
        ))}
      </div>

      <div className="ai-content-grid">
        <div className="ai-recommendations-column">
          <div className="analysis-title"><h2><Sparkles /> Dein Tagesplan</h2><span>{briefing.recommendations.length} Empfehlungen</span></div>
          {briefing.recommendations.map(item => <RecommendationCard key={item.id} item={item} onFeedback={helpful => saveFeedback(item.id, helpful)} />)}
        </div>

        <aside className="ai-coach-aside">
          <article className="analysis-card">
            <div className="analysis-title"><h2><Brain /> So arbeitet der Coach</h2></div>
            <ol className="ai-process-list">
              <li><span>1</span><div><strong>Daten sammeln</strong><p>Training, Schlaf, Tagesform, Aktivität und Gesundheit.</p></div></li>
              <li><span>2</span><div><strong>Muster bewerten</strong><p>Belastungssprünge, Erholung und persönliche Ziele.</p></div></li>
              <li><span>3</span><div><strong>Handlung empfehlen</strong><p>Konkrete, vorsichtige nächste Schritte mit Begründung.</p></div></li>
            </ol>
          </article>
          <article className="analysis-card ai-safety-card">
            <HeartPulse />
            <h3>Gesundheit vor Leistung</h3>
            <p>Der Coach stellt keine Diagnose. Bei Brustschmerz, Atemnot, Schwindel, Ohnmacht oder ungewöhnlichen Beschwerden Training abbrechen und medizinisch abklären.</p>
          </article>
          <article className="analysis-card">
            <div className="analysis-title"><h2>Feedback</h2><span>{data.coachFeedback.length}</span></div>
            <p className="muted">Deine Bewertungen werden lokal gespeichert und helfen dabei, die spätere Personalisierung vorzubereiten.</p>
          </article>
        </aside>
      </div>
    </section>
  )
}
