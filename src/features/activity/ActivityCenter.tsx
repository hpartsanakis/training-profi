import {useMemo,useState} from 'react'
import {Activity,CalendarDays,Flame,Footprints,Goal,Mountain,Route,Save,Timer,Trash2,TrendingUp} from 'lucide-react'
import {KEYS,readLocal,writeLocal} from '@/shared/services/storage'

type ActivityEntry={id:string;date:string;steps:number;distanceKm:number;activeMinutes:number;calories:number;floors:number;note:string}
type ActivityGoals={steps:number;distanceKm:number;activeMinutes:number;calories:number;floors:number}
const uid=()=>globalThis.crypto?.randomUUID?.()||`${Date.now()}-${Math.random().toString(16).slice(2)}`
const today=()=>new Date().toISOString().slice(0,10)
const defaultGoals:ActivityGoals={steps:8000,distanceKm:5,activeMinutes:30,calories:350,floors:8}
const blank=():ActivityEntry=>({id:uid(),date:today(),steps:0,distanceKm:0,activeMinutes:0,calories:0,floors:0,note:''})
const fmt=(value:number,digits=0)=>new Intl.NumberFormat('de-DE',{maximumFractionDigits:digits}).format(value)
function startOfDay(value:string){const d=new Date(`${value}T00:00:00`);return d.getTime()}
function Progress({value,target}:{value:number;target:number}){const p=target>0?Math.min(100,Math.round(value/target*100)):0;return <div className="activity-progress"><i><b style={{width:`${p}%`}}/></i><span>{p}%</span></div>}
function MiniChart({values}:{values:number[]}){if(values.length<2)return <p className="muted">Mindestens zwei Tage erfassen.</p>;const max=Math.max(1,...values);return <div className="activity-bars" aria-label="Aktivitätstrend">{values.map((v,i)=><div key={i} title={`${fmt(v)} Schritte`}><b style={{height:`${Math.max(5,v/max*100)}%`}}/><span>{i+1}</span></div>)}</div>}
export function ActivityCenter(){
 const[period,setPeriod]=useState<7|30|90>(7)
 const[entries,setEntries]=useState<ActivityEntry[]>(()=>readLocal(KEYS.activity,[]))
 const[goals,setGoals]=useState<ActivityGoals>(()=>readLocal(KEYS.activityGoals,defaultGoals))
 const[form,setForm]=useState<ActivityEntry>(blank)
 const cutoff=Date.now()-period*86400000
 const filtered=useMemo(()=>entries.filter(e=>startOfDay(e.date)>=cutoff).sort((a,b)=>a.date.localeCompare(b.date)),[entries,cutoff])
 const latest=entries.slice().sort((a,b)=>b.date.localeCompare(a.date))[0]
 const total=(key:keyof Pick<ActivityEntry,'steps'|'distanceKm'|'activeMinutes'|'calories'|'floors'>)=>filtered.reduce((sum,e)=>sum+e[key],0)
 const avg=(key:keyof Pick<ActivityEntry,'steps'|'distanceKm'|'activeMinutes'|'calories'|'floors'>)=>filtered.length?total(key)/filtered.length:0
 const saveEntries=(next:ActivityEntry[])=>{const ordered=next.slice().sort((a,b)=>b.date.localeCompare(a.date));setEntries(ordered);writeLocal(KEYS.activity,ordered)}
 const save=()=>{if(!form.date)return;const existing=entries.find(e=>e.date===form.date);const next=existing?entries.map(e=>e.date===form.date?{...form,id:e.id}:e):[form,...entries];saveEntries(next);setForm(blank())}
 const updateGoal=(key:keyof ActivityGoals,value:number)=>{const next={...goals,[key]:Math.max(0,value)};setGoals(next);writeLocal(KEYS.activityGoals,next)}
 const setNumber=(key:keyof Omit<ActivityEntry,'id'|'date'|'note'>,value:string)=>setForm(v=>({...v,[key]:Number(value)}))
 const dayCount=Math.max(1,filtered.length)
 const achievement=filtered.length?Math.round(filtered.reduce((sum,e)=>sum+Math.min(1,e.steps/goals.steps),0)/filtered.length*100):0
 return <section className="page activity-page">
  <header className="activity-header"><div><p className="eyebrow">Phase 14.3</p><h1>Aktivitätscenter</h1><p className="muted">Schritte, Distanz, aktive Minuten und Tagesziele im persönlichen Verlauf.</p></div><Footprints size={42}/></header>
  <div className="heart-period">{([7,30,90] as const).map(p=><button className={period===p?'active':''} onClick={()=>setPeriod(p)} key={p}>{p} Tage</button>)}</div>
  <div className="activity-kpis">
   <article><Footprints/><strong>{fmt(avg('steps'))}</strong><span>Ø Schritte/Tag</span></article>
   <article><Route/><strong>{fmt(avg('distanceKm'),1)} km</strong><span>Ø Distanz/Tag</span></article>
   <article><Timer/><strong>{fmt(avg('activeMinutes'))} Min.</strong><span>Ø aktive Zeit</span></article>
   <article><Flame/><strong>{fmt(avg('calories'))} kcal</strong><span>Ø Aktivkalorien</span></article>
  </div>
  <div className="activity-layout">
   <div>
    <article className="panel-card"><div className="panel-title-row"><div><h2>Heute / letzter Eintrag</h2><p className="muted">Fortschritt gegenüber deinen persönlichen Tageszielen.</p></div><Goal/></div>{latest?<div className="daily-goal-grid">
     <div><span>Schritte</span><strong>{fmt(latest.steps)} / {fmt(goals.steps)}</strong><Progress value={latest.steps} target={goals.steps}/></div>
     <div><span>Distanz</span><strong>{fmt(latest.distanceKm,1)} / {fmt(goals.distanceKm,1)} km</strong><Progress value={latest.distanceKm} target={goals.distanceKm}/></div>
     <div><span>Aktive Minuten</span><strong>{fmt(latest.activeMinutes)} / {fmt(goals.activeMinutes)}</strong><Progress value={latest.activeMinutes} target={goals.activeMinutes}/></div>
     <div><span>Aktivkalorien</span><strong>{fmt(latest.calories)} / {fmt(goals.calories)} kcal</strong><Progress value={latest.calories} target={goals.calories}/></div>
     <div><span>Etagen</span><strong>{fmt(latest.floors)} / {fmt(goals.floors)}</strong><Progress value={latest.floors} target={goals.floors}/></div>
    </div>:<p className="muted">Noch keine Aktivitätsdaten erfasst.</p>}</article>
    <article className="panel-card"><div className="panel-title-row"><div><h2>Schritte-Trend</h2><p className="muted">Die zuletzt erfassten Tage im gewählten Zeitraum.</p></div><TrendingUp/></div><MiniChart values={filtered.slice(-14).map(e=>e.steps)}/></article>
    <article className="panel-card"><h2>Aktivitätsverlauf</h2>{entries.length===0?<p className="muted">Noch keine Einträge vorhanden.</p>:<div className="activity-history">{entries.slice(0,18).map(e=><div className="activity-history-row" key={e.id}><CalendarDays/><div><strong>{new Date(`${e.date}T00:00:00`).toLocaleDateString('de-DE',{weekday:'short',day:'2-digit',month:'2-digit'})}</strong><span>{fmt(e.steps)} Schritte · {fmt(e.distanceKm,1)} km · {e.activeMinutes} Min.</span>{e.note&&<small>{e.note}</small>}</div><b>{e.calories} kcal</b><button onClick={()=>saveEntries(entries.filter(x=>x.id!==e.id))} aria-label="Eintrag löschen"><Trash2 size={17}/></button></div>)}</div>}</article>
   </div>
   <aside>
    <article className="panel-card"><h2>Aktivität erfassen</h2><div className="activity-form">
     <label>Datum<input type="date" value={form.date} onChange={e=>setForm(v=>({...v,date:e.target.value}))}/></label>
     <label>Schritte<input type="number" min="0" value={form.steps} onChange={e=>setNumber('steps',e.target.value)}/></label>
     <label>Distanz (km)<input type="number" min="0" step="0.1" value={form.distanceKm} onChange={e=>setNumber('distanceKm',e.target.value)}/></label>
     <label>Aktive Minuten<input type="number" min="0" value={form.activeMinutes} onChange={e=>setNumber('activeMinutes',e.target.value)}/></label>
     <label>Aktivkalorien<input type="number" min="0" value={form.calories} onChange={e=>setNumber('calories',e.target.value)}/></label>
     <label>Etagen<input type="number" min="0" value={form.floors} onChange={e=>setNumber('floors',e.target.value)}/></label>
    </div><textarea className="general-note" placeholder="Notiz, z. B. Spaziergang oder Arbeitstag" value={form.note} onChange={e=>setForm(v=>({...v,note:e.target.value}))}/><button className="primary-button" onClick={save}><Save size={18}/> Tag speichern</button></article>
    <article className="panel-card"><h2>Tagesziele</h2><div className="activity-form goal-form">
     <label>Schritte<input type="number" value={goals.steps} onChange={e=>updateGoal('steps',Number(e.target.value))}/></label>
     <label>Distanz (km)<input type="number" step="0.5" value={goals.distanceKm} onChange={e=>updateGoal('distanceKm',Number(e.target.value))}/></label>
     <label>Aktive Minuten<input type="number" value={goals.activeMinutes} onChange={e=>updateGoal('activeMinutes',Number(e.target.value))}/></label>
     <label>Aktivkalorien<input type="number" value={goals.calories} onChange={e=>updateGoal('calories',Number(e.target.value))}/></label>
     <label>Etagen<input type="number" value={goals.floors} onChange={e=>updateGoal('floors',Number(e.target.value))}/></label>
    </div></article>
    <article className="activity-summary"><Activity/><div><strong>{achievement}% Zielerfüllung</strong><p>Im gewählten Zeitraum wurden an {filtered.length} von {dayCount} erfassten Tagen durchschnittlich {fmt(avg('steps'))} Schritte erreicht.</p><small>Gesamt: {fmt(total('steps'))} Schritte · {fmt(total('distanceKm'),1)} km</small></div></article>
    <article className="activity-note"><Mountain/><p>Aktivitätswerte können manuell eingegeben oder in späteren Phasen aus kompatiblen Wearables übernommen werden.</p></article>
   </aside>
  </div>
 </section>
}
