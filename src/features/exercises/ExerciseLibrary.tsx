import { useMemo, useState } from 'react'
import { Archive, ArrowLeft, ChevronRight, ClipboardPlus, Edit3, Filter, Plus, Search, Star, Trash2, X } from 'lucide-react'
import { starterExercises } from '@/shared/data/exercises'
import type { EquipmentType, Exercise, ExerciseDifficulty, ExerciseKind, TrainingGoal } from '@/shared/types/exercise'

const KEY = 'training-profi-exercises-v2'
const PLAN_KEY = 'training-profi-plan-exercise-selection-v1'
const normalize = (item: Exercise): Exercise => ({
  ...item,
  kind: item.kind ?? (item.equipment === 'Cardio' ? 'Cardio' : item.equipment === 'Mobilität' ? 'Mobility' : 'Kraft'),
  goals: item.goals ?? ['Muskelaufbau'],
  recommendedSets: item.recommendedSets ?? '2–3',
  recommendedReps: item.recommendedReps ?? '8–15',
})
const load = (): Exercise[] => {
  try { const raw = localStorage.getItem(KEY); return raw ? (JSON.parse(raw) as Exercise[]).map(normalize) : starterExercises.map(normalize) }
  catch { return starterExercises.map(normalize) }
}
const save = (items: Exercise[]) => localStorage.setItem(KEY, JSON.stringify(items))
const addToPlanSelection = (exercise: Exercise) => {
  const current = JSON.parse(localStorage.getItem(PLAN_KEY) || '[]') as string[]
  localStorage.setItem(PLAN_KEY, JSON.stringify([...new Set([...current, exercise.id])]))
}

export function ExerciseLibrary() {
  const [items, setItems] = useState<Exercise[]>(load)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('Alle')
  const [equipment, setEquipment] = useState<'Alle' | EquipmentType>('Alle')
  const [difficulty, setDifficulty] = useState<'Alle' | ExerciseDifficulty>('Alle')
  const [kind, setKind] = useState<'Alle' | ExerciseKind>('Alle')
  const [goal, setGoal] = useState<'Alle' | TrainingGoal>('Alle')
  const [favorites, setFavorites] = useState(false)
  const [showArchived, setShowArchived] = useState(false)
  const [selected, setSelected] = useState<Exercise | null>(null)
  const [editing, setEditing] = useState<Exercise | null>(null)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [planMessage, setPlanMessage] = useState('')

  const update = (next: Exercise[]) => { setItems(next); save(next); if (selected) setSelected(next.find(x => x.id === selected.id) || null) }
  const categories = ['Alle', ...Array.from(new Set(items.map(x => x.category))).sort()]
  const filtered = useMemo(() => items.filter(x => {
    const haystack = `${x.name} ${x.primaryMuscle} ${x.secondaryMuscles.join(' ')} ${x.equipment} ${x.description}`.toLowerCase()
    return (showArchived || !x.archived) && (!favorites || x.favorite) && (category === 'Alle' || x.category === category) &&
      (equipment === 'Alle' || x.equipment === equipment) && (difficulty === 'Alle' || x.difficulty === difficulty) &&
      (kind === 'Alle' || x.kind === kind) && (goal === 'Alle' || x.goals.includes(goal)) && haystack.includes(query.toLowerCase())
  }), [items, query, category, equipment, difficulty, kind, goal, favorites, showArchived])
  const activeFilterCount = [equipment, difficulty, kind, goal].filter(x => x !== 'Alle').length

  if (selected) return <ExerciseDetail exercise={selected} onBack={() => setSelected(null)} onChange={e => update(items.map(x => x.id === e.id ? e : x))}
    onEdit={() => setEditing(selected)} onDelete={selected.custom ? () => { update(items.filter(x => x.id !== selected.id)); setSelected(null) } : undefined}
    onAddToPlan={() => { addToPlanSelection(selected); setPlanMessage(`${selected.name} wurde für den Trainingsplan vorgemerkt.`); window.setTimeout(() => setPlanMessage(''), 2500) }} message={planMessage} />

  return <section className="page exercise-page">
    <header className="page-header"><div><span className="eyebrow">Sprint 7</span><h1>Übungsbibliothek</h1><p>{items.filter(x => !x.archived).length} aktive Übungen · {items.filter(x => x.favorite && !x.archived).length} Favoriten · {items.filter(x => x.custom).length} eigene</p></div><button className="icon-button primary" onClick={() => setEditing(emptyExercise())} aria-label="Neue Übung"><Plus /></button></header>
    <div className="exercise-search"><Search size={20}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Übung, Muskel, Ziel oder Gerät suchen"/>{query && <button onClick={() => setQuery('')}><X size={18}/></button>}</div>
    <div className="exercise-toolbar"><div className="chip-row"><button className={favorites ? 'filter-chip active' : 'filter-chip'} onClick={() => setFavorites(v => !v)}><Star size={15}/> Favoriten</button><button className={showArchived ? 'filter-chip active' : 'filter-chip'} onClick={() => setShowArchived(v => !v)}><Archive size={15}/> Archiv</button></div><button className={activeFilterCount ? 'filter-chip active' : 'filter-chip'} onClick={() => setFiltersOpen(v => !v)}><Filter size={15}/> Filter {activeFilterCount ? `(${activeFilterCount})` : ''}</button></div>
    {filtersOpen && <div className="exercise-filter-grid"><FilterSelect label="Typ" value={kind} values={['Alle','Kraft','Cardio','Mobility','Reha']} onChange={v => setKind(v as typeof kind)}/><FilterSelect label="Gerät" value={equipment} values={['Alle','Maschine','Kabelzug','Kurzhantel','Langhantel','Körpergewicht','Cardio','Mobilität']} onChange={v => setEquipment(v as typeof equipment)}/><FilterSelect label="Niveau" value={difficulty} values={['Alle','Anfänger','Mittel','Fortgeschritten']} onChange={v => setDifficulty(v as typeof difficulty)}/><FilterSelect label="Ziel" value={goal} values={['Alle','Muskelaufbau','Kraft','Ausdauer','Gewichtsreduktion','Beweglichkeit']} onChange={v => setGoal(v as typeof goal)}/><button className="secondary-button" onClick={() => { setKind('Alle'); setEquipment('Alle'); setDifficulty('Alle'); setGoal('Alle') }}>Filter zurücksetzen</button></div>}
    <div className="category-scroll">{categories.map(c => <button key={c} className={category === c ? 'category-chip active' : 'category-chip'} onClick={() => setCategory(c)}>{c}</button>)}</div>
    <div className="library-summary"><strong>{filtered.length}</strong><span>Übungen gefunden</span></div>
    <div className="exercise-list">{filtered.length ? filtered.map(e => <button className="exercise-card" key={e.id} onClick={() => setSelected(e)}><div className="exercise-icon">{e.category.slice(0,1)}</div><div className="exercise-card-copy"><div className="exercise-title-row"><strong>{e.name}</strong>{e.favorite && <Star size={16} fill="currentColor"/>}</div><span>{e.primaryMuscle} · {e.equipment}</span><small>{e.kind} · {e.difficulty}{e.custom ? ' · Eigene Übung' : ''}</small></div><ChevronRight/></button>) : <div className="empty-card"><h3>Keine Übungen gefunden</h3><p>Ändere die Suche oder lege eine eigene Übung an.</p></div>}</div>
    {editing && <ExerciseEditor initial={editing} onClose={() => setEditing(null)} onSave={exercise => { const exists = items.some(x => x.id === exercise.id); update(exists ? items.map(x => x.id === exercise.id ? exercise : x) : [exercise, ...items]); setEditing(null); setSelected(exercise) }}/>} 
  </section>
}

function FilterSelect({ label, value, values, onChange }: { label:string; value:string; values:string[]; onChange:(value:string)=>void }) { return <label>{label}<select value={value} onChange={e => onChange(e.target.value)}>{values.map(x => <option key={x}>{x}</option>)}</select></label> }

function ExerciseDetail({ exercise, onBack, onChange, onEdit, onDelete, onAddToPlan, message }: { exercise:Exercise; onBack:()=>void; onChange:(e:Exercise)=>void; onEdit:()=>void; onDelete?:()=>void; onAddToPlan:()=>void; message:string }) {
  return <section className="page exercise-page"><header className="detail-header"><button className="icon-button" onClick={onBack}><ArrowLeft/></button><div><span className="eyebrow">{exercise.category} · {exercise.kind}</span><h1>{exercise.name}</h1></div><button className={exercise.favorite ? 'icon-button favorite' : 'icon-button'} onClick={() => onChange({...exercise, favorite:!exercise.favorite})}><Star fill={exercise.favorite ? 'currentColor' : 'none'}/></button></header>
    {message && <div className="settings-message">{message}</div>}
    <div className="exercise-hero"><div className="exercise-hero-letter">{exercise.category.slice(0,1)}</div><div><div className="badge-row"><span className="badge">{exercise.equipment}</span><span className="badge">{exercise.difficulty}</span>{exercise.goals.map(g => <span className="badge" key={g}>{g}</span>)}</div><h2>{exercise.primaryMuscle}</h2><p>Sekundär: {exercise.secondaryMuscles.join(', ') || '—'}</p></div></div>
    <div className="exercise-prescription"><article><span>Sätze</span><strong>{exercise.recommendedSets || '2–3'}</strong></article><article><span>Wiederholungen</span><strong>{exercise.recommendedReps || '8–15'}</strong></article></div>
    <button className="primary-button plan-add-button" onClick={onAddToPlan}><ClipboardPlus size={18}/> Für Trainingsplan vormerken</button>
    <article className="info-card"><h3>Beschreibung</h3><p>{exercise.description}</p></article><article className="info-card"><h3>Richtige Ausführung</h3><ol>{exercise.execution.map((x,i) => <li key={i}>{x}</li>)}</ol></article><article className="info-card"><h3>Atmung</h3><p>{exercise.breathing}</p></article><article className="info-card warning"><h3>Häufige Fehler</h3><ul>{exercise.commonMistakes.map((x,i) => <li key={i}>{x}</li>)}</ul></article><article className="info-card safety"><h3>Sicherheit</h3><p>{exercise.safety}</p>{exercise.contraindications?.length ? <p><strong>Vorsicht bei:</strong> {exercise.contraindications.join(', ')}</p> : null}</article>
    <label className="notes-card"><span>Eigene Notizen</span><textarea value={exercise.notes || ''} onChange={e => onChange({...exercise, notes:e.target.value, updatedAt:new Date().toISOString()})} placeholder="Geräteeinstellung, Hinweise oder Varianten…"/></label>
    <div className="exercise-detail-actions">{exercise.custom && <button className="secondary-button" onClick={onEdit}><Edit3 size={17}/> Bearbeiten</button>}{onDelete && <button className="danger-button" onClick={() => { if (window.confirm('Eigene Übung wirklich löschen?')) onDelete() }}><Trash2 size={17}/> Löschen</button>}<button className="secondary-button" onClick={() => { onChange({...exercise, archived:!exercise.archived}); onBack() }}>{exercise.archived ? 'Übung wieder aktivieren' : 'Übung archivieren'}</button></div>
  </section>
}

const emptyExercise = (): Exercise => ({ id:`custom-${Date.now()}`, name:'', category:'Brust', kind:'Kraft', goals:['Muskelaufbau'], primaryMuscle:'', secondaryMuscles:[], equipment:'Maschine', difficulty:'Anfänger', description:'', execution:[''], breathing:'Gleichmäßig atmen und Pressatmung vermeiden.', commonMistakes:[''], safety:'Nur schmerzfrei und kontrolliert trainieren.', recommendedSets:'2–3', recommendedReps:'8–15', favorite:false, archived:false, custom:true, createdAt:new Date().toISOString() })

function ExerciseEditor({ initial, onClose, onSave }: { initial:Exercise; onClose:()=>void; onSave:(e:Exercise)=>void }) {
  const [form, setForm] = useState(initial)
  const set = <K extends keyof Exercise>(key:K, value:Exercise[K]) => setForm(current => ({...current, [key]:value}))
  const toggleGoal = (goal:TrainingGoal) => set('goals', form.goals.includes(goal) ? form.goals.filter(x => x !== goal) : [...form.goals, goal])
  const submit = () => { if (!form.name.trim() || !form.primaryMuscle.trim()) return; onSave({...form, name:form.name.trim(), primaryMuscle:form.primaryMuscle.trim(), description:form.description.trim() || 'Eigene Übung.', execution:form.execution.filter(Boolean), commonMistakes:form.commonMistakes.filter(Boolean), updatedAt:new Date().toISOString()}) }
  return <div className="modal-backdrop"><div className="modal-card exercise-editor"><div className="modal-title"><h2>{initial.name ? 'Übung bearbeiten' : 'Neue Übung'}</h2><button className="icon-button" onClick={onClose}><X/></button></div><div className="editor-grid"><label>Name<input value={form.name} onChange={e => set('name',e.target.value)} autoFocus/></label><label>Kategorie<input value={form.category} onChange={e => set('category',e.target.value)}/></label><label>Hauptmuskel<input value={form.primaryMuscle} onChange={e => set('primaryMuscle',e.target.value)}/></label><label>Sekundärmuskeln<input value={form.secondaryMuscles.join(', ')} onChange={e => set('secondaryMuscles',e.target.value.split(',').map(x=>x.trim()).filter(Boolean))}/></label><FilterSelect label="Typ" value={form.kind} values={['Kraft','Cardio','Mobility','Reha']} onChange={v => set('kind',v as ExerciseKind)}/><FilterSelect label="Gerät" value={form.equipment} values={['Maschine','Kabelzug','Kurzhantel','Langhantel','Körpergewicht','Cardio','Mobilität']} onChange={v => set('equipment',v as EquipmentType)}/><FilterSelect label="Schwierigkeit" value={form.difficulty} values={['Anfänger','Mittel','Fortgeschritten']} onChange={v => set('difficulty',v as ExerciseDifficulty)}/><label>Sätze<input value={form.recommendedSets || ''} onChange={e => set('recommendedSets',e.target.value)}/></label><label>Wiederholungen / Dauer<input value={form.recommendedReps || ''} onChange={e => set('recommendedReps',e.target.value)}/></label></div><fieldset><legend>Trainingsziele</legend><div className="goal-checks">{(['Muskelaufbau','Kraft','Ausdauer','Gewichtsreduktion','Beweglichkeit'] as TrainingGoal[]).map(g => <button type="button" className={form.goals.includes(g) ? 'filter-chip active' : 'filter-chip'} key={g} onClick={() => toggleGoal(g)}>{g}</button>)}</div></fieldset><label>Beschreibung<textarea value={form.description} onChange={e => set('description',e.target.value)}/></label><label>Ausführung – ein Schritt pro Zeile<textarea value={form.execution.join('\n')} onChange={e => set('execution',e.target.value.split('\n'))}/></label><label>Häufige Fehler – einer pro Zeile<textarea value={form.commonMistakes.join('\n')} onChange={e => set('commonMistakes',e.target.value.split('\n'))}/></label><label>Sicherheit<textarea value={form.safety} onChange={e => set('safety',e.target.value)}/></label><button className="primary-button" disabled={!form.name.trim() || !form.primaryMuscle.trim()} onClick={submit}>Übung speichern</button></div></div>
}
