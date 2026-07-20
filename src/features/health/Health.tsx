import { useMemo, useState } from 'react'
import { Activity, AlertTriangle, Beaker, HeartPulse, Pill, Plus, Save, Scale, Trash2 } from 'lucide-react'
import type { BodyMeasurement, LabRecord, MedicationRecord } from '@/models/domain'
import type { HealthEntry } from '@/shared/types/health'
import { useAppStore } from '@/store/useAppStore'

const uid = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`)
const today = () => new Date().toISOString().slice(0, 10)
const emptyVital = (): HealthEntry => ({ id: uid(), date: today(), time: new Date().toTimeString().slice(0, 5), phase: 'daily', systolic: 130, diastolic: 80, restingPulse: 55, symptoms: [], note: '' })
const emptyBody = (): BodyMeasurement => ({ id: uid(), date: today(), weightKg: 84, waistCm: 96 })
const emptyMedication = (): MedicationRecord => ({ id: uid(), name: '', dose: '', schedule: '', active: true, startedOn: today(), note: '' })
const emptyLab = (): LabRecord => ({ id: uid(), date: today(), marker: '', value: 0, unit: '', reference: '', flagged: false, note: '' })

type Tab = 'overview' | 'vitals' | 'body' | 'medications' | 'labs' | 'history'

export function Health() {
  const { data, setSection } = useAppStore()
  const [tab, setTab] = useState<Tab>('overview')
  const [vital, setVital] = useState(emptyVital)
  const [body, setBody] = useState(emptyBody)
  const [medication, setMedication] = useState(emptyMedication)
  const [lab, setLab] = useState(emptyLab)

  const latestVital = data.health[0]
  const latestBody = data.bodyMeasurements[0]
  const activeMedicationCount = data.medications.filter(item => item.active).length
  const flaggedLabs = data.labs.filter(item => item.flagged).length
  const pressureStatus = latestVital?.systolic && latestVital?.diastolic
    ? latestVital.systolic >= 180 || latestVital.diastolic >= 120
      ? 'Dringend prüfen'
      : latestVital.systolic >= 140 || latestVital.diastolic >= 90
        ? 'Erhöht'
        : 'Im Zielbereich'
    : 'Keine Messung'
  const sortedTimeline = useMemo(() => {
    const vitals = data.health.map(item => ({ id: `v-${item.id}`, date: item.date, label: 'Vitalwerte', value: `${item.systolic ?? '–'}/${item.diastolic ?? '–'} mmHg · ${item.restingPulse ?? '–'} bpm` }))
    const bodyItems = data.bodyMeasurements.map(item => ({ id: `b-${item.id}`, date: item.date, label: 'Körperanalyse', value: `${item.weightKg ?? '–'} kg · Taille ${item.waistCm ?? '–'} cm` }))
    const labs = data.labs.map(item => ({ id: `l-${item.id}`, date: item.date, label: item.marker, value: `${item.value} ${item.unit}${item.flagged ? ' · auffällig' : ''}` }))
    return [...vitals, ...bodyItems, ...labs].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 40)
  }, [data.bodyMeasurements, data.health, data.labs])

  const saveVital = () => { setSection('health', [{ ...vital, id: uid() }, ...data.health].slice(0, 730)); setVital(emptyVital()); setTab('overview') }
  const saveBody = () => { setSection('bodyMeasurements', [{ ...body, id: uid() }, ...data.bodyMeasurements].slice(0, 730)); setBody(emptyBody()); setTab('overview') }
  const saveMedication = () => { if (!medication.name.trim()) return; setSection('medications', [{ ...medication, id: uid(), name: medication.name.trim() }, ...data.medications]); setMedication(emptyMedication()) }
  const saveLab = () => { if (!lab.marker.trim() || !lab.unit.trim()) return; setSection('labs', [{ ...lab, id: uid(), marker: lab.marker.trim(), unit: lab.unit.trim() }, ...data.labs].slice(0, 1000)); setLab(emptyLab()) }

  return <section className="page health-center-page">
    <header className="simple-header"><p className="eyebrow">Sprint 9</p><h1>Health Center</h1><p className="muted">Vitalwerte, Körperanalyse, Medikamente und Laborwerte zentral verwalten.</p></header>
    <div className="health-center-tabs">{(['overview','vitals','body','medications','labs','history'] as Tab[]).map(key => <button key={key} className={tab === key ? 'active' : ''} onClick={() => setTab(key)}>{({overview:'Übersicht',vitals:'Vitalwerte',body:'Körper',medications:'Medikamente',labs:'Labor',history:'Verlauf'} as Record<Tab,string>)[key]}</button>)}</div>

    {tab === 'overview' && <>
      <div className="health-kpi-grid">
        <article><HeartPulse/><span>Blutdruck</span><strong>{latestVital?.systolic ?? '–'}/{latestVital?.diastolic ?? '–'}</strong><small>{pressureStatus}</small></article>
        <article><Activity/><span>Ruhepuls</span><strong>{latestVital?.restingPulse ?? '–'} bpm</strong><small>{latestVital?.date ? new Date(latestVital.date).toLocaleDateString('de-DE') : 'Noch keine Messung'}</small></article>
        <article><Scale/><span>Gewicht</span><strong>{latestBody?.weightKg ?? '–'} kg</strong><small>Taille {latestBody?.waistCm ?? '–'} cm</small></article>
        <article><Pill/><span>Medikamente</span><strong>{activeMedicationCount}</strong><small>aktiv eingetragen</small></article>
        <article><Beaker/><span>Laborwerte</span><strong>{data.labs.length}</strong><small>{flaggedLabs} markiert</small></article>
      </div>
      {(latestVital?.systolic ?? 0) >= 180 || (latestVital?.diastolic ?? 0) >= 120 ? <article className="warning-card"><AlertTriangle/><div><strong>Sehr hoher Messwert</strong><p>Messung nach Ruhe wiederholen. Bei Beschwerden oder anhaltend sehr hohen Werten medizinische Hilfe einholen.</p></div></article> : null}
      <article className="health-quick-card"><h2>Schnellerfassung</h2><div><button onClick={() => setTab('vitals')}><HeartPulse/> Vitalwerte</button><button onClick={() => setTab('body')}><Scale/> Körperanalyse</button><button onClick={() => setTab('labs')}><Beaker/> Laborwert</button></div></article>
      <article className="health-list-card"><h2>Aktive Medikamente</h2>{data.medications.filter(item => item.active).length ? data.medications.filter(item => item.active).map(item => <div className="health-list-row" key={item.id}><div><strong>{item.name}</strong><span>{item.dose || 'Keine Dosis'} · {item.schedule || 'Kein Einnahmeplan'}</span></div></div>) : <p className="muted">Noch keine Medikamente eingetragen.</p>}</article>
    </>}

    {tab === 'vitals' && <article className="health-editor"><h2>Vitalwerte erfassen</h2><div className="health-form-grid"><label>Datum<input type="date" value={vital.date} onChange={e => setVital(v => ({...v,date:e.target.value}))}/></label><label>Uhrzeit<input type="time" value={vital.time} onChange={e => setVital(v => ({...v,time:e.target.value}))}/></label><label>Systolisch<input type="number" value={vital.systolic ?? ''} onChange={e => setVital(v => ({...v,systolic:Number(e.target.value)}))}/><span>mmHg</span></label><label>Diastolisch<input type="number" value={vital.diastolic ?? ''} onChange={e => setVital(v => ({...v,diastolic:Number(e.target.value)}))}/><span>mmHg</span></label><label>Ruhepuls<input type="number" value={vital.restingPulse ?? ''} onChange={e => setVital(v => ({...v,restingPulse:Number(e.target.value)}))}/><span>bpm</span></label><label>Gewicht optional<input type="number" step=".1" value={vital.bodyWeight ?? ''} onChange={e => setVital(v => ({...v,bodyWeight:Number(e.target.value)}))}/><span>kg</span></label></div><textarea placeholder="Notiz oder Beschwerden" value={vital.note} onChange={e => setVital(v => ({...v,note:e.target.value}))}/><button className="finish-button" onClick={saveVital}><Save size={18}/> Vitalwerte speichern</button></article>}

    {tab === 'body' && <article className="health-editor"><h2>Körperanalyse erfassen</h2><div className="health-form-grid"><label>Datum<input type="date" value={body.date} onChange={e => setBody(v => ({...v,date:e.target.value}))}/></label><label>Gewicht<input type="number" step=".1" value={body.weightKg ?? ''} onChange={e => setBody(v => ({...v,weightKg:Number(e.target.value)}))}/><span>kg</span></label><label>Körperfett<input type="number" step=".1" value={body.bodyFatPercent ?? ''} onChange={e => setBody(v => ({...v,bodyFatPercent:Number(e.target.value)}))}/><span>%</span></label><label>Muskelmasse<input type="number" step=".1" value={body.muscleMassKg ?? ''} onChange={e => setBody(v => ({...v,muscleMassKg:Number(e.target.value)}))}/><span>kg</span></label><label>Taille<input type="number" step=".1" value={body.waistCm ?? ''} onChange={e => setBody(v => ({...v,waistCm:Number(e.target.value)}))}/><span>cm</span></label><label>Viszeralfett<input type="number" step=".1" value={body.visceralFat ?? ''} onChange={e => setBody(v => ({...v,visceralFat:Number(e.target.value)}))}/></label></div><textarea placeholder="Notiz" value={body.note ?? ''} onChange={e => setBody(v => ({...v,note:e.target.value}))}/><button className="finish-button" onClick={saveBody}><Save size={18}/> Körperanalyse speichern</button></article>}

    {tab === 'medications' && <><article className="health-editor"><h2>Medikament hinzufügen</h2><div className="health-form-grid"><label>Name<input value={medication.name} onChange={e => setMedication(v => ({...v,name:e.target.value}))}/></label><label>Dosis<input placeholder="z. B. 10 mg" value={medication.dose ?? ''} onChange={e => setMedication(v => ({...v,dose:e.target.value}))}/></label><label>Einnahme<input placeholder="z. B. morgens" value={medication.schedule ?? ''} onChange={e => setMedication(v => ({...v,schedule:e.target.value}))}/></label><label>Beginn<input type="date" value={medication.startedOn ?? ''} onChange={e => setMedication(v => ({...v,startedOn:e.target.value}))}/></label></div><textarea placeholder="Hinweise" value={medication.note ?? ''} onChange={e => setMedication(v => ({...v,note:e.target.value}))}/><button className="finish-button" onClick={saveMedication}><Plus size={18}/> Medikament hinzufügen</button></article><article className="health-list-card"><h2>Medikamentenliste</h2>{data.medications.map(item => <div className="health-list-row" key={item.id}><div><strong>{item.name}</strong><span>{item.dose || 'Keine Dosis'} · {item.schedule || 'Kein Plan'} · {item.active ? 'Aktiv' : 'Pausiert'}</span></div><div className="health-row-actions"><button onClick={() => setSection('medications', data.medications.map(x => x.id === item.id ? {...x,active:!x.active} : x))}>{item.active ? 'Pausieren' : 'Aktivieren'}</button><button aria-label="Löschen" onClick={() => setSection('medications', data.medications.filter(x => x.id !== item.id))}><Trash2 size={16}/></button></div></div>)}</article></>}

    {tab === 'labs' && <><article className="health-editor"><h2>Laborwert erfassen</h2><div className="health-form-grid"><label>Datum<input type="date" value={lab.date} onChange={e => setLab(v => ({...v,date:e.target.value}))}/></label><label>Marker<input placeholder="z. B. LDL" value={lab.marker} onChange={e => setLab(v => ({...v,marker:e.target.value}))}/></label><label>Wert<input type="number" step=".01" value={lab.value} onChange={e => setLab(v => ({...v,value:Number(e.target.value)}))}/></label><label>Einheit<input placeholder="mg/dl" value={lab.unit} onChange={e => setLab(v => ({...v,unit:e.target.value}))}/></label><label>Referenzbereich<input placeholder="z. B. < 116" value={lab.reference ?? ''} onChange={e => setLab(v => ({...v,reference:e.target.value}))}/></label><label className="health-check"><input type="checkbox" checked={lab.flagged ?? false} onChange={e => setLab(v => ({...v,flagged:e.target.checked}))}/>Als auffällig markieren</label></div><textarea placeholder="Notiz" value={lab.note ?? ''} onChange={e => setLab(v => ({...v,note:e.target.value}))}/><button className="finish-button" onClick={saveLab}><Save size={18}/> Laborwert speichern</button></article><article className="health-list-card"><h2>Laborwerte</h2>{data.labs.map(item => <div className={`health-list-row ${item.flagged ? 'flagged' : ''}`} key={item.id}><div><strong>{item.marker} · {item.value} {item.unit}</strong><span>{new Date(item.date).toLocaleDateString('de-DE')} · Referenz {item.reference || 'nicht angegeben'}</span></div><button aria-label="Löschen" onClick={() => setSection('labs', data.labs.filter(x => x.id !== item.id))}><Trash2 size={16}/></button></div>)}</article></>}

    {tab === 'history' && <article className="health-list-card"><h2>Gesundheitsverlauf</h2>{sortedTimeline.length ? sortedTimeline.map(item => <div className="health-list-row" key={item.id}><div><strong>{item.label}</strong><span>{new Date(item.date).toLocaleDateString('de-DE')} · {item.value}</span></div></div>) : <p className="muted">Noch keine Gesundheitsdaten gespeichert.</p>}</article>}
  </section>
}
