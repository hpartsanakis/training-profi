import {Activity, BarChart3, CalendarDays, Clock3, Dumbbell, Lightbulb, Medal, TrendingUp} from 'lucide-react'
import {KEYS,readLocal} from '@/shared/services/storage'
import type {WorkoutSession} from '@/shared/types/training'

type Range='7'|'30'|'90'|'all'
const volume=(w:WorkoutSession)=>w.exercises.reduce((sum,e)=>sum+e.sets.filter(s=>s.completed).reduce((s,x)=>s+x.weight*x.reps,0),0)
const sets=(w:WorkoutSession)=>w.exercises.reduce((sum,e)=>sum+e.sets.filter(s=>s.completed).length,0)
const muscle=(name:string)=>{
 const n=name.toLowerCase()
 if(/brust|bench|butterfly/.test(n))return 'Brust'
 if(/ruder|lat|zug|row|rücken/.test(n))return 'Rücken'
 if(/schulter|lateral|reverse/.test(n))return 'Schultern'
 if(/bizeps|curl/.test(n))return 'Bizeps'
 if(/trizeps|overhead/.test(n))return 'Trizeps'
 if(/bein|squat|lunge|wade|adduk|gesäß|split/.test(n))return 'Beine & Gesäß'
 if(/bauch|plank|twist|crunch|core/.test(n))return 'Core'
 return 'Sonstige'
}
export function Analytics(){
 const history=readLocal<WorkoutSession[]>(KEYS.history,[])
 const params=new URLSearchParams(location.search);const selected=(params.get('analyse') as Range)||'30'
 const setRange=(r:Range)=>{const url=new URL(location.href);url.searchParams.set('analyse',r);window.history.replaceState(null,'',url);location.reload()}
 const days=selected==='all'?99999:Number(selected)
 const data=history.filter(w=>(Date.now()-new Date(w.date).getTime())/86400000<=days)
 const totalVolume=Math.round(data.reduce((s,w)=>s+volume(w),0));const totalSets=data.reduce((s,w)=>s+sets(w),0);const minutes=data.reduce((s,w)=>s+(w.durationMinutes||0),0)
 const avgRpe=(()=>{const all=data.flatMap(w=>w.exercises.flatMap(e=>e.sets.filter(s=>s.completed).map(s=>s.rpe)));return all.length?(all.reduce((a,b)=>a+b,0)/all.length).toFixed(1):'–'})()
 const groups=new Map<string,number>();data.forEach(w=>w.exercises.forEach(e=>groups.set(muscle(e.name),(groups.get(muscle(e.name))||0)+e.sets.filter(s=>s.completed).length)))
 const ranking=[...groups.entries()].sort((a,b)=>b[1]-a[1]);const max=Math.max(1,...ranking.map(x=>x[1]))
 const weeks=new Map<string,number>();history.forEach(w=>{const d=new Date(w.date);const key=`${d.getFullYear()}-${String(Math.ceil((((d.getTime()-new Date(d.getFullYear(),0,1).getTime())/86400000)+new Date(d.getFullYear(),0,1).getDay()+1)/7)).padStart(2,'0')}`;weeks.set(key,(weeks.get(key)||0)+volume(w))});const trend=[...weeks.values()].slice(-2);const change=trend.length===2&&trend[0]>0?Math.round((trend[1]-trend[0])/trend[0]*100):0
 const recommendations:string[]=[]
 if(data.length===0)recommendations.push('Schließe dein erstes Training ab, damit die Analyse beginnen kann.')
 if(data.length>0&&data.length<3)recommendations.push('Regelmäßigkeit zuerst: Plane mindestens zwei ruhige Einheiten pro Woche.')
 if(ranking.length&&ranking[0][1]>(totalSets*.45))recommendations.push(`${ranking[0][0]} macht einen großen Teil deines Trainings aus. Prüfe die Balance zu anderen Muskelgruppen.`)
 if(avgRpe!=='–'&&Number(avgRpe)>=8.5)recommendations.push('Die durchschnittliche Anstrengung ist hoch. Plane ausreichend Erholung und steigere nicht zu schnell.')
 if(change>20)recommendations.push('Dein Wochenvolumen ist deutlich gestiegen. Halte die nächste Steigerung bewusst klein.')
 if(!recommendations.length)recommendations.push('Deine Belastung wirkt im gewählten Zeitraum stabil. Behalte Technik und Erholung im Fokus.')
 const best=history.length?history.reduce((a,w)=>volume(w)>volume(a)?w:a):null
 return <section className='page analytics-page'><header className='simple-header'><p className='eyebrow'>Phase 7.4</p><h1>Analyse & Coach</h1><p className='muted'>Auswertung deiner abgeschlossenen Trainingseinheiten. Hinweise dienen der Orientierung.</p></header>
 <div className='analysis-range'>{([['7','7 Tage'],['30','30 Tage'],['90','90 Tage'],['all','Gesamt']] as const).map(([r,l])=><button className={selected===r?'active':''} onClick={()=>setRange(r)}>{l}</button>)}</div>
 <div className='analysis-kpis'><article><Dumbbell/><strong>{data.length}</strong><span>Einheiten</span></article><article><Clock3/><strong>{minutes}</strong><span>Minuten</span></article><article><BarChart3/><strong>{totalVolume.toLocaleString('de-DE')}</strong><span>kg Volumen</span></article><article><Activity/><strong>{avgRpe}</strong><span>Ø RPE</span></article></div>
 <article className='analysis-card'><div className='analysis-title'><h2><TrendingUp/> Fortschritt</h2><span className={change>=0?'positive':'negative'}>{change>=0?'+':''}{change}% zur Vorwoche</span></div><div className='progress-summary'><div><small>Arbeitssätze</small><strong>{totalSets}</strong></div><div><small>Ø pro Einheit</small><strong>{data.length?Math.round(totalSets/data.length):0}</strong></div><div><small>Beste Einheit</small><strong>{best?.title||'–'}</strong></div></div></article>
 <article className='analysis-card'><div className='analysis-title'><h2><Dumbbell/> Muskelverteilung</h2><span>{totalSets} Sätze</span></div>{ranking.length===0?<p className='muted'>Noch keine auswertbaren Kraftsätze.</p>:<div className='muscle-bars'>{ranking.map(([name,count])=><div><div><strong>{name}</strong><span>{count} Sätze</span></div><i><b style={{width:`${count/max*100}%`}}/></i></div>)}</div>}</article>
 <article className='analysis-card coach-card'><div className='analysis-title'><h2><Lightbulb/> Persönliche Hinweise</h2></div>{recommendations.map((x,i)=><div className='coach-note' key={i}><span>{i+1}</span><p>{x}</p></div>)}</article>
 <article className='analysis-card'><div className='analysis-title'><h2><CalendarDays/> Bericht</h2><Medal/></div><p className='muted'>{data.length} Einheiten, {minutes} Trainingsminuten und {totalVolume.toLocaleString('de-DE')} kg Gesamtvolumen im gewählten Zeitraum.</p></article></section>
}
