import {useMemo,useState} from 'react'
import {Activity,AlertTriangle,BatteryCharging,Brain,CalendarDays,Dumbbell,HeartPulse,Moon,ShieldCheck,Sparkles,TrendingUp} from 'lucide-react'
import {KEYS,readLocal} from '@/shared/services/storage'
import type {HealthEntry} from '@/shared/types/health'
import type {WorkoutSession} from '@/shared/types/training'

type SleepEntry={id:string;date:string;durationHours:number;quality:number;deepMinutes:number;remMinutes:number;awakeMinutes:number;interruptions:number}
type ActivityEntry={id:string;date:string;steps:number;distanceKm:number;activeMinutes:number;calories:number;floors:number}
type DayScore={date:string;score:number;sleep:number;heart:number;readiness:number;load:number;activity:number}
const DAY=86400000
const clamp=(v:number,min=0,max=100)=>Math.max(min,Math.min(max,v))
const dayTime=(d:string)=>new Date(`${d}T12:00:00`).getTime()
const average=(a:number[])=>a.length?a.reduce((s,v)=>s+v,0)/a.length:0
const workoutLoad=(w:WorkoutSession)=>w.exercises.reduce((sum,e)=>sum+e.sets.filter(s=>s.completed).reduce((s,x)=>s+Math.max(1,x.rpe||6)*Math.max(1,x.reps),0),0)
function Bar({value}:{value:number}){return <div className="recovery-bar"><i><b style={{width:`${clamp(value)}%`}}/></i><span>{Math.round(value)}%</span></div>}
function Trend({values}:{values:DayScore[]}){if(values.length<2)return <p className="muted">Mindestens zwei Tage mit Daten sind nötig.</p>;return <div className="recovery-trend">{values.map(v=><div key={v.date} title={`${new Date(`${v.date}T12:00:00`).toLocaleDateString('de-DE')}: ${v.score}/100`}><b style={{height:`${Math.max(8,v.score)}%`}}/><span>{new Date(`${v.date}T12:00:00`).toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit'})}</span></div>)}</div>}
export function RecoveryCenter(){
 const[period,setPeriod]=useState<7|30|90>(30)
 const health=readLocal<HealthEntry[]>(KEYS.health,[])
 const sleep=readLocal<SleepEntry[]>(KEYS.sleep,[])
 const activity=readLocal<ActivityEntry[]>(KEYS.activity,[])
 const workouts=readLocal<WorkoutSession[]>(KEYS.history,[])
 const scores=useMemo(()=>{
  const dates=new Set<string>([...health.map(x=>x.date),...sleep.map(x=>x.date),...activity.map(x=>x.date),...workouts.map(x=>x.date)])
  const all=[...dates].sort()
  const recentRest=health.map(x=>x.restingPulse).filter((x):x is number=>typeof x==='number'&&x>0)
  const baselineRest=average(recentRest.slice(0,30))||55
  const loads=workouts.map(workoutLoad);const baselineLoad=average(loads)||1
  return all.map(date=>{
   const h=health.find(x=>x.date===date),s=sleep.find(x=>x.date===date),a=activity.find(x=>x.date===date)
   const dayWorkouts=workouts.filter(x=>x.date===date),loadRaw=dayWorkouts.reduce((sum,w)=>sum+workoutLoad(w),0)
   const sleepScore=s?clamp((s.durationHours/7.5)*55+(s.quality/10)*35+Math.min(10,(s.deepMinutes+s.remMinutes)/30)):h?clamp(((h.sleepHours||6)/7.5)*60+((h.sleepQuality||6)/10)*40):60
   const resting=h?.restingPulse||baselineRest;const heartScore=clamp(100-Math.max(0,resting-baselineRest)*8)
   const readiness=h?clamp((((h.readiness||5)+(h.energy||5)+(11-(h.stress||5))+(11-(h.soreness||5)))/4)*10):65
   const loadScore=loadRaw===0?85:clamp(100-(loadRaw/baselineLoad)*25)
   const activityScore=a?clamp((Math.min(a.steps,10000)/10000)*55+(Math.min(a.activeMinutes,45)/45)*45):60
   const score=Math.round(sleepScore*.30+heartScore*.18+readiness*.28+loadScore*.16+activityScore*.08)
   return {date,score,sleep:Math.round(sleepScore),heart:Math.round(heartScore),readiness:Math.round(readiness),load:Math.round(loadScore),activity:Math.round(activityScore)}
  })
 },[health,sleep,activity,workouts])
 const cutoff=Date.now()-period*DAY
 const filtered=scores.filter(x=>dayTime(x.date)>=cutoff)
 const latest=filtered.length?filtered[filtered.length-1]:(scores.length?scores[scores.length-1]:undefined)
 const avgScore=Math.round(average(filtered.map(x=>x.score)))||0
 const previous=filtered.length>1?filtered[filtered.length-2]:undefined
 const delta=latest&&previous?latest.score-previous.score:0
 const completed=workouts.filter(w=>dayTime(w.date)>=cutoff&&w.completed)
 const totalMinutes=completed.reduce((s,w)=>s+(w.durationMinutes||0),0)
 const status=!latest?'Noch keine Daten':latest.score>=80?'Sehr gut erholt':latest.score>=65?'Solide erholt':latest.score>=50?'Belastung reduzieren':'Regeneration priorisieren'
 const recommendation=!latest?'Erfasse Schlaf, Tagesform oder Aktivität, damit das Recovery Center starten kann.':latest.score>=80?'Normales Training ist plausibel. Starte kontrolliert und entscheide nach Aufwärmen und Tagesgefühl.':latest.score>=65?'Eine normale bis moderate Einheit passt wahrscheinlich gut. Vermeide unnötige Belastungssprünge.':latest.score>=50?'Plane eine leichtere Einheit, reduziere Volumen oder Intensität und beobachte deine Reaktion.':'Ruhetag oder aktive Erholung priorisieren. Bei Beschwerden oder auffälligen Werten nicht trainieren und medizinisch abklären.'
 const warnings=health.filter(h=>dayTime(h.date)>=cutoff&&h.symptoms?.some(s=>['Brustschmerz','Atemnot','Schwindel'].includes(s))).length
 return <section className="page recovery-page">
  <header className="recovery-header"><div><p className="eyebrow">Phase 14.5</p><h1>Recovery Center</h1><p className="muted">Schlaf, Tagesform, Ruhepuls, Aktivität und Trainingsbelastung gemeinsam betrachten.</p></div><BatteryCharging size={44}/></header>
  <div className="heart-period">{([7,30,90] as const).map(p=><button key={p} className={period===p?'active':''} onClick={()=>setPeriod(p)}>{p} Tage</button>)}</div>
  <article className={`recovery-main-score level-${latest&&latest.score>=80?'high':latest&&latest.score>=60?'medium':'low'}`}><div className="recovery-score-ring" style={{'--recovery':`${latest?.score||0}%`} as React.CSSProperties}><div><strong>{latest?.score||0}</strong><span>/100</span></div></div><div><p className="eyebrow">Aktueller Status</p><h2>{status}</h2><p>{recommendation}</p>{latest&&<small>{new Date(`${latest.date}T12:00:00`).toLocaleDateString('de-DE')} · {delta===0?'stabil':`${delta>0?'+':''}${delta} Punkte zum vorherigen Tag`}</small>}</div></article>
  {warnings>0&&<article className="recovery-warning"><AlertTriangle/><div><strong>Warnzeichen dokumentiert</strong><p>Im ausgewählten Zeitraum wurden {warnings} Einträge mit Brustschmerz, Atemnot oder Schwindel gespeichert. Diese Warnzeichen haben Vorrang vor jedem Score.</p></div></article>}
  <div className="recovery-kpis"><article><ShieldCheck/><strong>{avgScore}</strong><span>Ø Recovery</span></article><article><Dumbbell/><strong>{completed.length}</strong><span>Trainings</span></article><article><Activity/><strong>{totalMinutes}</strong><span>Trainingsminuten</span></article><article><CalendarDays/><strong>{filtered.length}</strong><span>Tage mit Daten</span></article></div>
  <div className="recovery-layout"><div>
   <article className="panel-card"><div className="panel-title-row"><div><h2>Recovery-Verlauf</h2><p className="muted">Tageswerte im ausgewählten Zeitraum.</p></div><TrendingUp/></div><Trend values={filtered.slice(-21)}/></article>
   <article className="panel-card"><div className="panel-title-row"><div><h2>Aktuelle Einflussfaktoren</h2><p className="muted">Die Teilwerte erklären, wie sich der Score zusammensetzt.</p></div><Brain/></div>{latest?<div className="recovery-components"><div><span><Moon/> Schlaf</span><Bar value={latest.sleep}/></div><div><span><HeartPulse/> Ruhepuls</span><Bar value={latest.heart}/></div><div><span><Sparkles/> Tagesform</span><Bar value={latest.readiness}/></div><div><span><Dumbbell/> Belastungsreserve</span><Bar value={latest.load}/></div><div><span><Activity/> Aktivität</span><Bar value={latest.activity}/></div></div>:<p className="muted">Noch keine auswertbaren Daten.</p>}</article>
  </div><aside>
   <article className="panel-card"><h2>Empfehlung für heute</h2><div className="recovery-plan"><strong>{latest?.score&&latest.score>=80?'Reguläres Training':latest?.score&&latest.score>=65?'Moderates Training':latest?.score&&latest.score>=50?'Leichte Einheit':'Regeneration'}</strong><p>{recommendation}</p><ul><li>Aufwärmen und Tagesgefühl zuerst prüfen</li><li>Keine abrupten Steigerungen</li><li>Warnzeichen haben immer Vorrang</li></ul></div></article>
   <article className="recovery-source"><ShieldCheck/><div><strong>So wird gerechnet</strong><p>30 % Schlaf, 28 % Tagesform, 18 % Ruhepuls, 16 % Trainingsbelastung und 8 % Aktivität. Fehlende Werte werden neutral gewichtet.</p></div></article>
   <article className="recovery-source"><HeartPulse/><div><strong>Wichtiger Hinweis</strong><p>Der Recovery-Score ist eine Trainingsorientierung und keine medizinische Freigabe oder Diagnose.</p></div></article>
  </aside></div>
 </section>
}
