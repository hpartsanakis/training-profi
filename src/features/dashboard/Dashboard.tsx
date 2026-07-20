import { useMemo, useState } from 'react'
import {
  Activity, BatteryCharging, CalendarCheck, ChevronDown, ChevronUp, Dumbbell,
  Flame, Footprints, GripVertical, HeartPulse, Medal, Moon, Pencil, Plus,
  RotateCcw, Settings2, Target, TrendingUp, Utensils, X
} from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'
import { getDashboardStatistics } from '@/services/statistics'
import { Button } from '@/shared/ui/Button'
import { Card } from '@/shared/ui/Card'
import type { PageKey } from '@/components/navigation/BottomNav'

type Props = {
  completedDays: string[]
  onOpenPlan: () => void
  onStartTraining: () => void
  onNavigate: (page: PageKey) => void
}

type WidgetSize = 'small' | 'medium' | 'wide'
type WidgetId = 'today' | 'week' | 'health' | 'recovery' | 'activity' | 'sleep' | 'records' | 'quick-actions' | 'coach'
type DashboardWidget = { id: WidgetId; visible: boolean; size: WidgetSize }

const DEFAULT_WIDGETS: DashboardWidget[] = [
  { id: 'today', visible: true, size: 'wide' },
  { id: 'quick-actions', visible: true, size: 'wide' },
  { id: 'week', visible: true, size: 'medium' },
  { id: 'recovery', visible: true, size: 'small' },
  { id: 'health', visible: true, size: 'medium' },
  { id: 'activity', visible: true, size: 'small' },
  { id: 'sleep', visible: true, size: 'small' },
  { id: 'records', visible: true, size: 'medium' },
  { id: 'coach', visible: true, size: 'wide' },
]

const LABELS: Record<WidgetId, string> = {
  today: 'Heutiges Training', week: 'Wochenfortschritt', health: 'Gesundheit',
  recovery: 'Recovery', activity: 'Aktivität', sleep: 'Schlaf', records: 'Bestleistungen',
  'quick-actions': 'Schnellaktionen', coach: 'Coach-Empfehlung',
}

const idx = () => { const d = new Date().getDay(); return d === 0 ? 6 : d - 1 }

export function Dashboard({ completedDays, onOpenPlan, onStartTraining, onNavigate }: Props) {
  const [editing, setEditing] = useState(false)
  const { data, setSection } = useAppStore()
  const [widgets, setWidgets] = useState<DashboardWidget[]>(() => data.dashboardLayout.length ? data.dashboardLayout as DashboardWidget[] : DEFAULT_WIDGETS)
  const [dragged, setDragged] = useState<WidgetId | null>(null)

  const plan = data.plan
  const today = plan[idx()] || plan[0]
  const workouts = data.workouts
  const health = data.health
  const latest = health[0]
  const recoverySettings = data.recovery
  const metrics = useMemo(() => getDashboardStatistics(data), [data])

  const persist = (next: DashboardWidget[]) => { setWidgets(next); setSection('dashboardLayout', next) }
  const move = (id: WidgetId, direction: -1 | 1) => {
    const index = widgets.findIndex(w => w.id === id)
    const target = index + direction
    if (index < 0 || target < 0 || target >= widgets.length) return
    const next = [...widgets]; [next[index], next[target]] = [next[target], next[index]]; persist(next)
  }
  const resize = (id: WidgetId) => {
    const order: WidgetSize[] = ['small', 'medium', 'wide']
    persist(widgets.map(w => w.id === id ? { ...w, size: order[(order.indexOf(w.size) + 1) % order.length] } : w))
  }
  const dropOn = (target: WidgetId) => {
    if (!dragged || dragged === target) return setDragged(null)
    const next = [...widgets]
    const from = next.findIndex(w => w.id === dragged)
    const to = next.findIndex(w => w.id === target)
    const [item] = next.splice(from, 1); next.splice(to, 0, item)
    persist(next); setDragged(null)
  }

  const renderWidget = (id: WidgetId) => {
    switch (id) {
      case 'today': return <Card className='today-card dashboard-widget-card' elevated>
        <div className='today-top'><div><p className='eyebrow'>Heute · {today.day}</p><h2>{today.title}</h2><p>{today.duration}{today.pulse ? ` · Zielpuls ${today.pulse}` : ''}</p></div><Activity size={30}/></div>
        <div className='dashboard-actions'><Button onClick={onStartTraining} icon={<Dumbbell size={18}/>}>Training starten</Button><Button variant='secondary' onClick={onOpenPlan}>Plan ansehen</Button></div>
      </Card>
      case 'quick-actions': return <Card className='dashboard-widget-card'><div className='widget-heading'><div><p className='eyebrow'>Direkt erfassen</p><h3>Schnellaktionen</h3></div><Plus/></div><div className='quick-action-grid'>
        <button onClick={onStartTraining}><Dumbbell/><span>Training</span></button>
        <button onClick={() => onNavigate('health')}><HeartPulse/><span>Blutdruck</span></button>
        <button onClick={() => onNavigate('nutrition')}><Utensils/><span>Mahlzeit</span></button>
        <button onClick={() => onNavigate('goals')}><Target/><span>Ziele</span></button>
      </div></Card>
      case 'week': return <Card className='dashboard-widget-card'><div className='widget-heading'><div><p className='eyebrow'>Diese Woche</p><h3>{completedDays.length} von 7 Tagen</h3></div><CalendarCheck/></div><div className='progress-track'><span style={{ width: `${metrics.weekPercent}%` }}/></div><div className='widget-kpis'><strong>{metrics.weekPercent}%</strong><span>{metrics.totalMinutes} Trainingsminuten</span><span>{workouts.length} Einheiten gesamt</span></div></Card>
      case 'health': return <Card className='dashboard-widget-card clickable-widget' onClick={() => onNavigate('health')}><div className='widget-heading'><div><p className='eyebrow'>Letzter Check</p><h3>{latest ? `${latest.systolic ?? '–'}/${latest.diastolic ?? '–'} mmHg` : 'Noch kein Wert'}</h3></div><HeartPulse/></div><p>{latest ? `Ruhepuls ${latest.restingPulse ?? '–'} bpm · Tagesform ${latest.readiness ?? '–'}/10` : 'Gesundheitswert jetzt erfassen.'}</p></Card>
      case 'recovery': return <Card className='dashboard-widget-card score-widget clickable-widget' onClick={() => onNavigate('recovery')}><BatteryCharging/><strong>{metrics.recoveryScore}</strong><span>Recovery Score</span><small>Ziel {recoverySettings.target || 75}</small></Card>
      case 'activity': return <Card className='dashboard-widget-card score-widget clickable-widget' onClick={() => onNavigate('activity')}><Footprints/><strong>{metrics.latestSteps ? metrics.latestSteps.toLocaleString('de-DE') : '–'}</strong><span>Schritte heute</span><small>{metrics.latestActiveMinutes} aktive Min.</small></Card>
      case 'sleep': return <Card className='dashboard-widget-card score-widget clickable-widget' onClick={() => onNavigate('sleep')}><Moon/><strong>{metrics.sleepHours} h</strong><span>Letzter Schlaf</span><small>Score {Math.round(metrics.sleepScore)}</small></Card>
      case 'records': return <Card className='dashboard-widget-card'><div className='widget-heading'><div><p className='eyebrow'>Fortschritt</p><h3>Bestleistungen</h3></div><Medal/></div><div className='records-grid dashboard-records'><article><TrendingUp/><div><span>Beste Einheit</span><strong>{Math.round(metrics.bestVolume).toLocaleString('de-DE')} kg</strong></div></article><article><Flame/><div><span>Serie</span><strong>{Math.min(workouts.length, 7)} Einheiten</strong></div></article></div></Card>
      case 'coach': return <Card className='dashboard-widget-card coach-widget'><div><p className='eyebrow'>Coach-Empfehlung</p><h3>{metrics.recoveryScore >= 75 ? 'Reguläres Training möglich' : metrics.recoveryScore >= 55 ? 'Heute moderat trainieren' : 'Regeneration priorisieren'}</h3><p>{metrics.recoveryScore >= 75 ? 'Du wirkst ausreichend erholt. Bleibe im vorgesehenen Pulsbereich.' : metrics.recoveryScore >= 55 ? 'Reduziere Gewicht oder Umfang leicht und achte auf die Tagesform.' : 'Mobility, Spaziergang oder komplette Pause sind heute sinnvoller.'}</p></div><Button variant='outline' onClick={() => onNavigate('coach')}>Coach öffnen</Button></Card>
    }
  }

  return <section className='page dashboard-page'>
    <header className='hero'><div><p className='eyebrow'>Training Profi</p><h1>Hallo Theocharis</h1><p className='muted'>Dein persönlicher Überblick für Training und Gesundheit.</p></div><button className={editing ? 'dashboard-edit active' : 'dashboard-edit'} onClick={() => setEditing(!editing)} aria-label='Dashboard bearbeiten'>{editing ? <X/> : <Pencil/>}<span>{editing ? 'Fertig' : 'Bearbeiten'}</span></button></header>

    {editing && <Card className='dashboard-editor' elevated><div className='widget-heading'><div><p className='eyebrow'>Dashboard 2.0</p><h2>Widgets anpassen</h2></div><Button variant='ghost' icon={<RotateCcw size={17}/>} onClick={() => persist(DEFAULT_WIDGETS)}>Zurücksetzen</Button></div><p>Ziehe Karten in eine neue Reihenfolge oder nutze die Pfeile. Durch „Größe“ wechselst du zwischen klein, mittel und breit.</p><div className='widget-toggle-list'>{widgets.map(widget => <div key={widget.id}><button className={widget.visible ? 'toggle active' : 'toggle'} onClick={() => persist(widgets.map(w => w.id === widget.id ? { ...w, visible: !w.visible } : w))}><span/></button><strong>{LABELS[widget.id]}</strong><span>{widget.size}</span></div>)}</div></Card>}

    <div className='dashboard-grid'>
      {widgets.filter(w => w.visible).map(widget => <div key={widget.id} className={`dashboard-widget widget-${widget.size}${dragged === widget.id ? ' dragging' : ''}`} draggable={editing} onDragStart={() => setDragged(widget.id)} onDragOver={event => event.preventDefault()} onDrop={() => dropOn(widget.id)}>
        {editing && <div className='widget-toolbar'><span><GripVertical size={16}/> {LABELS[widget.id]}</span><div><button onClick={() => move(widget.id, -1)} aria-label='Nach oben'><ChevronUp/></button><button onClick={() => move(widget.id, 1)} aria-label='Nach unten'><ChevronDown/></button><button onClick={() => resize(widget.id)} aria-label='Größe ändern'><Settings2/></button><button onClick={() => persist(widgets.map(w => w.id === widget.id ? { ...w, visible: false } : w))} aria-label='Ausblenden'><X/></button></div></div>}
        {renderWidget(widget.id)}
      </div>)}
    </div>
  </section>
}
