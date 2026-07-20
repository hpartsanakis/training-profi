import {useMemo,useState} from 'react'
import {AlarmClock,BarChart3,BedDouble,Brain,Clock3,Moon,Save,ShieldCheck,Sparkles,Trash2,TrendingUp} from 'lucide-react'
import {KEYS,readLocal,writeLocal} from '@/shared/services/storage'

type SleepEntry={
 id:string;date:string;bedtime:string;wakeTime:string;durationHours:number;quality:number;
 deepMinutes:number;remMinutes:number;awakeMinutes:number;interruptions:number;note:string
}
type SleepGoals={durationHours:number;bedtime:string;wakeTime:string;quality:number}
const uid=()=>globalThis.crypto?.randomUUID?.()||`${Date.now()}-${Math.random().toString(16).slice(2)}`
const today=()=>new Date().toISOString().slice(0,10)
const defaults:SleepGoals={durationHours:7.5,bedtime:'22:45',wakeTime:'06:45',quality:7}
const blank=():SleepEntry=>({id:uid(),date:today(),bedtime:'22:45',wakeTime:'06:45',durationHours:0,quality:7,deepMinutes:0,remMinutes:0,awakeMinutes:0,interruptions:0,note:''})
const fmt=(v:number,d=0)=>new Intl.NumberFormat('de-DE',{maximumFractionDigits:d}).format(v)
const dayMs=86400000
function atDay(value:string){return new Date(`${value}T00:00:00`).getTime()}
function minutesOf(time:string){const [h,m]=time.split(':').map(Number);return (h||0)*60+(m||0)}
function circularDifference(a:string,b:string){const diff=Math.abs(minutesOf(a)-minutesOf(b));return Math.min(diff,1440-diff)}
function Progress({value,target}:{value:number;target:number}){const p=target>0?Math.min(100,Math.round(value/target*100)):0;return <div className="sleep-progress"><i><b style={{width:`${p}%`}}/></i><span>{p}%</span></div>}
function SleepBars({entries}:{entries:SleepEntry[]}){if(entries.length<2)return <p className="muted">Mindestens zwei Nächte erfassen.</p>;const max=Math.max(1,...entries.map(e=>e.durationHours));return <div className="sleep-bars">{entries.map((e,i)=><div key={e.id} title={`${e.date}: ${fmt(e.durationHours,1)} Std.`}><b style={{height:`${Math.max(6,e.durationHours/max*100)}%`}}/><span>{i+1}</span></div>)}</div>}
export function SleepAnalysis(){
 const[period,setPeriod]=useState<7|30|90>(30)
 const[entries,setEntries]=useState<SleepEntry[]>(()=>readLocal(KEYS.sleep,[]))
 const[goals,setGoals]=useState<SleepGoals>(()=>readLocal(KEYS.sleepGoals,defaults))
 const[form,setForm]=useState<SleepEntry>(blank)
 const cutoff=Date.now()-period*dayMs
 const filtered=useMemo(()=>entries.filter(e=>atDay(e.date)>=cutoff).sort((a,b)=>a.date.localeCompare(b.date)),[entries,cutoff])
 const avg=(key:keyof Pick<SleepEntry,'durationHours'|'quality'|'deepMinutes'|'remMinutes'|'awakeMinutes'|'interruptions'>)=>filtered.length?filtered.reduce((s,e)=>s+Number(e[key]||0),0)/filtered.length:0
 const latest=entries.slice().sort((a,b)=>b.date.localeCompare(a.date))[0]
 const regularity=filtered.length?Math.max(0,100-Math.round(filtered.reduce((s,e)=>s+circularDifference(e.bedtime,goals.bedtime),0)/filtered.length/1.8)):0
 const score=Math.round(Math.min(100,
   Math.min(1,avg('durationHours')/Math.max(1,goals.durationHours))*45+
   Math.min(1,avg('quality')/Math.max(1,goals.quality))*35+
   regularity*.2
 ))
 const saveEntries=(next:SleepEntry[])=>{const sorted=next.slice().sort((a,b)=>b.date.localeCompare(a.date));setEntries(sorted);writeLocal(KEYS.sleep,sorted)}
 const save=()=>{if(!form.date)return;const existing=entries.find(e=>e.date===form.date);const next=existing?entries.map(e=>e.date===form.date?{...form,id:e.id}:e):[form,...entries];saveEntries(next);setForm(blank())}
 const setNumber=(key:keyof Pick<SleepEntry,'durationHours'|'quality'|'deepMinutes'|'remMinutes'|'awakeMinutes'|'interruptions'>,value:string)=>setForm(v=>({...v,[key]:Number(value)}))
 const updateGoal=(key:keyof SleepGoals,value:string|number)=>{const next={...goals,[key]:typeof value==='number'?Math.max(0,value):value};setGoals(next);writeLocal(KEYS.sleepGoals,next)}
 const guidance=score>=80?'Dein Schlafprofil wirkt im gewählten Zeitraum stabil.':score>=60?'Die Basis ist ordentlich. Achte besonders auf Dauer und regelmäßige Schlafenszeiten.':'Deine Schlafwerte liegen deutlich unter den gesetzten Zielen. Plane bewusst mehr Erholung ein.'
 return <section className="page sleep-page">
  <header className="sleep-header"><div><p className="eyebrow">Phase 14.4</p><h1>Schlafanalyse</h1><p className="muted">Schlafdauer, Qualität, Schlafphasen und Regelmäßigkeit im Verlauf.</p></div><Moon size={42}/></header>
  <div className="heart-period">{([7,30,90] as const).map(p=><button key={p} className={period===p?'active':''} onClick={()=>setPeriod(p)}>{p} Tage</button>)}</div>
  <div className="sleep-kpis">
   <article><BedDouble/><strong>{fmt(avg('durationHours'),1)} Std.</strong><span>Ø Schlafdauer</span></article>
   <article><Sparkles/><strong>{fmt(avg('quality'),1)}/10</strong><span>Ø Schlafqualität</span></article>
   <article><Brain/><strong>{fmt(avg('deepMinutes'))} Min.</strong><span>Ø Tiefschlaf</span></article>
   <article><ShieldCheck/><strong>{score}/100</strong><span>Schlaf-Score</span></article>
  </div>
  <div className="sleep-layout">
   <div>
    <article className="panel-card"><div className="panel-title-row"><div><h2>Letzte Nacht</h2><p className="muted">Fortschritt gegenüber deinen persönlichen Schlafzielen.</p></div><BedDouble/></div>{latest?<div className="sleep-goal-grid">
      <div><span>Dauer</span><strong>{fmt(latest.durationHours,1)} / {fmt(goals.durationHours,1)} Std.</strong><Progress value={latest.durationHours} target={goals.durationHours}/></div>
      <div><span>Qualität</span><strong>{latest.quality} / {goals.quality}</strong><Progress value={latest.quality} target={goals.quality}/></div>
      <div><span>Tiefschlaf</span><strong>{latest.deepMinutes} Min.</strong><small className="muted">REM: {latest.remMinutes} Min.</small></div>
      <div><span>Wachphasen</span><strong>{latest.awakeMinutes} Min.</strong><small className="muted">Unterbrechungen: {latest.interruptions}</small></div>
     </div>:<p className="muted">Noch keine Schlafdaten erfasst.</p>}</article>
    <article className="panel-card"><div className="panel-title-row"><div><h2>Schlafdauer-Trend</h2><p className="muted">Die letzten Nächte im gewählten Zeitraum.</p></div><TrendingUp/></div><SleepBars entries={filtered.slice(-14)}/></article>
    <article className="panel-card"><div className="panel-title-row"><div><h2>Regelmäßigkeit</h2><p className="muted">Bewertet die Abweichung von deiner gewünschten Schlafenszeit.</p></div><AlarmClock/></div><div className="regularity-score"><strong>{regularity}%</strong><Progress value={regularity} target={100}/><p>{regularity>=80?'Sehr regelmäßiger Rhythmus':regularity>=60?'Leichte Schwankungen im Schlafrhythmus':'Deutlich wechselnde Schlafenszeiten'}</p></div></article>
    <article className="panel-card"><h2>Schlafverlauf</h2>{entries.length===0?<p className="muted">Noch keine Einträge vorhanden.</p>:<div className="sleep-history">{entries.slice(0,18).map(e=><div className="sleep-history-row" key={e.id}><Moon/><div><strong>{new Date(`${e.date}T12:00:00`).toLocaleDateString('de-DE')}</strong><span>{e.bedtime}–{e.wakeTime} · Qualität {e.quality}/10</span></div><b>{fmt(e.durationHours,1)} Std.</b><button aria-label="Eintrag löschen" onClick={()=>saveEntries(entries.filter(x=>x.id!==e.id))}><Trash2 size={17}/></button></div>)}</div>}</article>
   </div>
   <aside>
    <article className="panel-card"><h2>Nacht erfassen</h2><div className="sleep-form">
     <label>Datum<input type="date" value={form.date} onChange={e=>setForm(v=>({...v,date:e.target.value}))}/></label>
     <label>Schlafenszeit<input type="time" value={form.bedtime} onChange={e=>setForm(v=>({...v,bedtime:e.target.value}))}/></label>
     <label>Aufwachzeit<input type="time" value={form.wakeTime} onChange={e=>setForm(v=>({...v,wakeTime:e.target.value}))}/></label>
     <label>Schlafdauer (Std.)<input type="number" min="0" step="0.1" value={form.durationHours||''} onChange={e=>setNumber('durationHours',e.target.value)}/></label>
     <label>Qualität 1–10<input type="number" min="1" max="10" value={form.quality} onChange={e=>setNumber('quality',e.target.value)}/></label>
     <label>Tiefschlaf (Min.)<input type="number" min="0" value={form.deepMinutes||''} onChange={e=>setNumber('deepMinutes',e.target.value)}/></label>
     <label>REM (Min.)<input type="number" min="0" value={form.remMinutes||''} onChange={e=>setNumber('remMinutes',e.target.value)}/></label>
     <label>Wach (Min.)<input type="number" min="0" value={form.awakeMinutes||''} onChange={e=>setNumber('awakeMinutes',e.target.value)}/></label>
     <label>Unterbrechungen<input type="number" min="0" value={form.interruptions||''} onChange={e=>setNumber('interruptions',e.target.value)}/></label>
     <label className="wide">Notiz<input value={form.note} onChange={e=>setForm(v=>({...v,note:e.target.value}))} placeholder="z. B. spät gegessen, Schichtdienst"/></label>
    </div><button className="primary-button" onClick={save}><Save size={17}/> Schlaf speichern</button></article>
    <article className="panel-card"><h2>Persönliche Ziele</h2><div className="sleep-form goal-form">
     <label>Zieldauer<input type="number" step="0.1" value={goals.durationHours} onChange={e=>updateGoal('durationHours',Number(e.target.value))}/></label>
     <label>Zielqualität<input type="number" min="1" max="10" value={goals.quality} onChange={e=>updateGoal('quality',Number(e.target.value))}/></label>
     <label>Schlafenszeit<input type="time" value={goals.bedtime} onChange={e=>updateGoal('bedtime',e.target.value)}/></label>
     <label>Aufwachzeit<input type="time" value={goals.wakeTime} onChange={e=>updateGoal('wakeTime',e.target.value)}/></label>
    </div></article>
    <article className="sleep-guidance"><BarChart3/><div><strong>Schlafhinweis</strong><p>{guidance}</p><small>{filtered.length} Nächte im Zeitraum ausgewertet</small></div></article>
    <article className="sleep-note"><Clock3/><div><strong>Datenquelle</strong><p>Die Werte werden aktuell manuell erfasst. Schlafphasen aus Wearables können später über kompatible Importe ergänzt werden.</p></div></article>
  </aside>
  </div>
 </section>
}
