import {useState} from 'react'
import {Activity,HeartPulse,Info,Save,TrendingDown,TrendingUp,Trash2} from 'lucide-react'
import type {HealthEntry} from '@/shared/types/health'
import {KEYS,readLocal,writeLocal} from '@/shared/services/storage'

type ZoneMinutes={z1:number;z2:number;z3:number;z4:number;z5:number}
type HeartSession={id:string;date:string;title:string;averagePulse:number;maxPulse:number;recovery1:number;recovery2:number;duration:number;zones:ZoneMinutes;note:string}
type HeartSettings={maxHeartRate:number;restingBaseline:number}
const HEART_KEY='training-profi-heart-sessions'
const SETTINGS_KEY='training-profi-heart-settings'
const uid=()=>globalThis.crypto?.randomUUID?.()||`${Date.now()}-${Math.random().toString(16).slice(2)}`
const today=()=>new Date().toISOString().slice(0,10)
const blank=():HeartSession=>({id:uid(),date:today(),title:'Krafttraining',averagePulse:105,maxPulse:125,recovery1:110,recovery2:100,duration:60,zones:{z1:15,z2:25,z3:15,z4:5,z5:0},note:''})
const zoneLabels=[['z1','Zone 1','50–60 %'],['z2','Zone 2','60–70 %'],['z3','Zone 3','70–80 %'],['z4','Zone 4','80–90 %'],['z5','Zone 5','90–100 %']] as const
function LineChart({values}:{values:number[]}){if(values.length<2)return <p className="muted">Mindestens zwei Messwerte erforderlich.</p>;const min=Math.min(...values),max=Math.max(...values),d=Math.max(1,max-min);const pts=values.map((v,i)=>`${16+i*288/(values.length-1)},${105-(v-min)/d*82}`).join(' ');return <svg className="heart-line-chart" viewBox="0 0 320 125" role="img" aria-label="Herzfrequenztrend"><line x1="16" y1="106" x2="304" y2="106"/><polyline points={pts}/><text x="16" y="121">{values[0]}</text><text x="270" y="121">{values[values.length-1]}</text></svg>}
export function HeartAnalysis(){
 const[period,setPeriod]=useState<7|30|90>(30)
 const[sessions,setSessions]=useState<HeartSession[]>(()=>readLocal(HEART_KEY,[]))
 const[settings,setSettings]=useState<HeartSettings>(()=>readLocal(SETTINGS_KEY,{maxHeartRate:160,restingBaseline:55}))
 const[form,setForm]=useState<HeartSession>(blank)
 const health=readLocal<HealthEntry[]>(KEYS.health,[])
 const cutoff=Date.now()-period*86400000
 const filtered=sessions.filter(s=>new Date(s.date).getTime()>=cutoff)
 const healthFiltered=health.filter(h=>new Date(h.date).getTime()>=cutoff)
 const avg=(xs:number[])=>xs.length?Math.round(xs.reduce((a,b)=>a+b,0)/xs.length):0
 const totalZones=filtered.reduce((acc,s)=>({z1:acc.z1+s.zones.z1,z2:acc.z2+s.zones.z2,z3:acc.z3+s.zones.z3,z4:acc.z4+s.zones.z4,z5:acc.z5+s.zones.z5}),{z1:0,z2:0,z3:0,z4:0,z5:0})
 const zoneTotal=Object.values(totalZones).reduce((a,b)=>a+b,0)
 const resting=healthFiltered.map(h=>h.restingPulse).filter((x):x is number=>typeof x==='number')
 const avgPulse=avg(filtered.map(s=>s.averagePulse)),peak=filtered.length?Math.max(...filtered.map(s=>s.maxPulse)):0
 const recovery1=avg(filtered.map(s=>Math.max(0,s.maxPulse-s.recovery1))),recovery2=avg(filtered.map(s=>Math.max(0,s.maxPulse-s.recovery2)))
 const saveSessions=(next:HeartSession[])=>{setSessions(next);writeLocal(HEART_KEY,next)}
 const setNumber=(key:keyof Omit<HeartSession,'zones'>,value:string)=>setForm(v=>({...v,[key]:Number(value)}))
 const save=()=>{const clean={...form,id:uid()};saveSessions([clean,...sessions].slice(0,300));setForm(blank())}
 const updateSettings=(key:keyof HeartSettings,value:number)=>{const next={...settings,[key]:value};setSettings(next);writeLocal(SETTINGS_KEY,next)}
 const guidance=filtered.length===0?'Erfasse eine Einheit, um die Belastungsverteilung auszuwerten.':recovery1>=20?'Die dokumentierte Herzfrequenz fällt nach einer Minute deutlich ab.':recovery1>=12?'Die Erholung nach einer Minute liegt im mittleren Bereich. Beobachte den persönlichen Verlauf.':'Die dokumentierte Erholung ist geringer als in den anderen Kategorien. Werte nur im persönlichen Verlauf betrachten.'
 return <section className="page heart-analysis-page">
  <header className="heart-header"><div><p className="eyebrow">Phase 14.2</p><h1>Herz & Belastung</h1><p className="muted">Herzfrequenz, Trainingszonen und Erholung im persönlichen Verlauf.</p></div><HeartPulse size={42}/></header>
  <div className="heart-period">{([7,30,90] as const).map(p=><button className={period===p?'active':''} onClick={()=>setPeriod(p)} key={p}>{p} Tage</button>)}</div>
  <div className="heart-kpis">
   <article><HeartPulse/><strong>{resting.length?avg(resting):'–'}</strong><span>Ø Ruhepuls</span></article>
   <article><Activity/><strong>{avgPulse||'–'}</strong><span>Ø Trainingspuls</span></article>
   <article><TrendingUp/><strong>{peak||'–'}</strong><span>Höchster Puls</span></article>
   <article><TrendingDown/><strong>{recovery1||'–'}</strong><span>Ø Abfall nach 1 Min.</span></article>
  </div>
  <div className="heart-layout">
   <div>
    <article className="panel-card"><h2>Belastungszonen</h2><p className="muted">Verteilung der manuell dokumentierten Minuten.</p><div className="zone-stack">{zoneLabels.map(([key,label,range])=>{const value=totalZones[key],share=zoneTotal?Math.round(value/zoneTotal*100):0;return <div className="zone-row" key={key}><div><strong>{label}</strong><span>{range}</span></div><i><b style={{width:`${share}%`}}/></i><em>{value} Min. · {share}%</em></div>})}</div></article>
    <article className="panel-card"><h2>Ruhepuls-Trend</h2><LineChart values={healthFiltered.slice().reverse().map(h=>h.restingPulse).filter((x):x is number=>typeof x==='number')}/></article>
    <article className="panel-card"><h2>Trainingseinheiten</h2>{sessions.length===0?<p className="muted">Noch keine Herzfrequenz-Einheit erfasst.</p>:<div className="heart-session-list">{sessions.slice(0,12).map(s=><div className="heart-session" key={s.id}><div><strong>{s.title}</strong><span>{new Date(s.date).toLocaleDateString('de-DE')} · {s.duration} Min.</span></div><div><b>{s.averagePulse} Ø</b><span>{s.maxPulse} max</span></div><button onClick={()=>saveSessions(sessions.filter(x=>x.id!==s.id))} aria-label="Eintrag löschen"><Trash2 size={17}/></button></div>)}</div>}</article>
   </div>
   <aside>
    <article className="panel-card"><h2>Einheit erfassen</h2><div className="heart-form"><label>Datum<input type="date" value={form.date} onChange={e=>setForm(v=>({...v,date:e.target.value}))}/></label><label>Bezeichnung<input value={form.title} onChange={e=>setForm(v=>({...v,title:e.target.value}))}/></label><label>Ø Puls<input type="number" value={form.averagePulse} onChange={e=>setNumber('averagePulse',e.target.value)}/></label><label>Maximalpuls<input type="number" value={form.maxPulse} onChange={e=>setNumber('maxPulse',e.target.value)}/></label><label>Puls nach 1 Min.<input type="number" value={form.recovery1} onChange={e=>setNumber('recovery1',e.target.value)}/></label><label>Puls nach 2 Min.<input type="number" value={form.recovery2} onChange={e=>setNumber('recovery2',e.target.value)}/></label><label>Dauer (Min.)<input type="number" value={form.duration} onChange={e=>setNumber('duration',e.target.value)}/></label></div><h3 className="subheading">Minuten pro Zone</h3><div className="zone-inputs">{zoneLabels.map(([key,label])=><label key={key}>{label}<input type="number" min="0" value={form.zones[key]} onChange={e=>setForm(v=>({...v,zones:{...v.zones,[key]:Number(e.target.value)}}))}/></label>)}</div><textarea className="general-note" placeholder="Notiz zur Einheit" value={form.note} onChange={e=>setForm(v=>({...v,note:e.target.value}))}/><button className="primary-button" onClick={save}><Save size={18}/> Einheit speichern</button></article>
    <article className="panel-card"><h2>Persönliche Referenz</h2><div className="heart-form"><label>Persönlicher Maximalpuls<input type="number" value={settings.maxHeartRate} onChange={e=>updateSettings('maxHeartRate',Number(e.target.value))}/></label><label>Üblicher Ruhepuls<input type="number" value={settings.restingBaseline} onChange={e=>updateSettings('restingBaseline',Number(e.target.value))}/></label></div><p className="muted small-copy">Die Werte werden nicht automatisch medizinisch interpretiert. Nutze gemessene oder ärztlich festgelegte Referenzwerte.</p></article>
    <article className="heart-guidance"><Info/><div><strong>Erholungsübersicht</strong><p>{guidance}</p><small>Ø Abfall: {recovery1||'–'} bpm nach 1 Min. · {recovery2||'–'} bpm nach 2 Min.</small></div></article>
   </aside>
  </div>
  <article className="heart-disclaimer"><Activity/><p>Diese Ansicht dokumentiert persönliche Messwerte und zeigt Trends. Bei Brustschmerz, Atemnot, Schwindel oder neuen Herzbeschwerden Training beenden und medizinisch abklären.</p></article>
 </section>
}
