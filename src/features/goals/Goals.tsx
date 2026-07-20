import {useMemo,useState} from 'react'
import {Bell,CalendarCheck,Check,Download,Flag,Plus,Target,Trash2,Trophy} from 'lucide-react'
import {KEYS,readLocal,writeLocal} from '@/shared/services/storage'
import type {WorkoutSession} from '@/shared/types/training'

type Goal={id:string;title:string;category:'Training'|'Kraft'|'Körper'|'Gesundheit';target:number;unit:string;current:number;deadline:string;done:boolean}
type Reminder={id:string;title:string;days:string[];time:string;enabled:boolean}
const GOALS='training-profi-goals',REMINDERS='training-profi-reminders'
const defaultGoals:Goal[]=[{id:'g1',title:'Trainingseinheiten im Monat',category:'Training',target:12,unit:'Einheiten',current:0,deadline:'',done:false}]
const defaultReminders:Reminder[]=[{id:'r1',title:'Training planen',days:['Mo','Do'],time:'09:00',enabled:true},{id:'r2',title:'Blutdruck eintragen',days:['So'],time:'10:00',enabled:false}]
export function Goals(){
 const history=readLocal<WorkoutSession[]>(KEYS.history,[])
 const [goals,setGoals]=useState<Goal[]>(()=>readLocal(GOALS,defaultGoals))
 const [reminders,setReminders]=useState<Reminder[]>(()=>readLocal(REMINDERS,defaultReminders))
 const [showGoal,setShowGoal]=useState(false)
 const [draft,setDraft]=useState({title:'',category:'Training' as Goal['category'],target:12,unit:'Einheiten',deadline:''})
 const monthCount=history.filter(x=>{const d=new Date(x.date),n=new Date();return d.getMonth()===n.getMonth()&&d.getFullYear()===n.getFullYear()}).length
 const enriched=useMemo(()=>goals.map(g=>g.title==='Trainingseinheiten im Monat'?{...g,current:monthCount,done:monthCount>=g.target}:g),[goals,monthCount])
 const saveGoals=(v:Goal[])=>{setGoals(v);writeLocal(GOALS,v)};const saveReminders=(v:Reminder[])=>{setReminders(v);writeLocal(REMINDERS,v)}
 const addGoal=()=>{if(!draft.title.trim())return;saveGoals([...goals,{id:crypto.randomUUID?.()||String(Date.now()),...draft,current:0,done:false}]);setDraft({title:'',category:'Training',target:12,unit:'Einheiten',deadline:''});setShowGoal(false)}
 const exportReport=()=>{const report={createdAt:new Date().toISOString(),goals:enriched,reminders,training:{sessions:history.length,totalMinutes:history.reduce((s,x)=>s+(x.durationMinutes||0),0)}};const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));a.download='training-profi-fortschrittsbericht.json';a.click();URL.revokeObjectURL(a.href)}
 return <section className='page goals-page'><header className='simple-header'><p className='eyebrow'>Phase 9</p><h1>Ziele & Berichte</h1><p className='muted'>Persönliche Ziele, dezente Erinnerungen und exportierbare Fortschrittsübersichten.</p></header>
 <div className='goal-summary'><div><Trophy/><strong>{enriched.filter(g=>g.done).length}</strong><span>erreicht</span></div><div><Target/><strong>{enriched.length}</strong><span>aktive Ziele</span></div><div><CalendarCheck/><strong>{monthCount}</strong><span>Trainings diesen Monat</span></div></div>
 <div className='section-title'><h2>Meine Ziele</h2><button className='small-accent-button' onClick={()=>setShowGoal(true)}><Plus size={17}/> Ziel</button></div>
 <div className='goal-list'>{enriched.map(g=>{const pct=Math.min(100,Math.round(g.current/g.target*100)||0);return <article className={g.done?'goal-card done':'goal-card'} key={g.id}><div className='goal-icon'>{g.done?<Check/>:<Flag/>}</div><div><div className='goal-card-head'><strong>{g.title}</strong><button onClick={()=>saveGoals(goals.filter(x=>x.id!==g.id))}><Trash2 size={16}/></button></div><span>{g.category}{g.deadline?` · bis ${new Date(g.deadline).toLocaleDateString('de-DE')}`:''}</span><div className='goal-progress'><i><b style={{width:`${pct}%`}}/></i><small>{g.current} / {g.target} {g.unit} · {pct}%</small></div>{g.title!=='Trainingseinheiten im Monat'&&!g.done&&<button className='increment-button' onClick={()=>saveGoals(goals.map(x=>x.id===g.id?{...x,current:Math.min(x.target,x.current+1),done:x.current+1>=x.target}:x))}>Fortschritt +1</button>}</div></article>})}</div>
 <div className='section-title reminders-title'><h2><Bell size={19}/> Erinnerungen</h2></div><div className='reminder-list'>{reminders.map(r=><article className='reminder-card' key={r.id}><div><strong>{r.title}</strong><span>{r.days.join(', ')} · {r.time}</span></div><button className={r.enabled?'toggle active':'toggle'} onClick={()=>saveReminders(reminders.map(x=>x.id===r.id?{...x,enabled:!x.enabled}:x))}><i/></button></article>)}</div>
 <article className='analysis-card report-card'><div className='analysis-title'><h2><Download/> Fortschrittsbericht</h2></div><p className='muted'>Exportiert Ziele, Erinnerungen und eine kompakte Trainingszusammenfassung als JSON-Datei.</p><button className='primary-button' onClick={exportReport}><Download size={18}/> Bericht exportieren</button></article>
 {showGoal&&<div className='modal-backdrop'><div className='modal-sheet goal-modal'><button className='modal-close' onClick={()=>setShowGoal(false)}>×</button><p className='eyebrow'>Neues Ziel</p><h2>Ziel festlegen</h2><label>Titel<input value={draft.title} onChange={e=>setDraft({...draft,title:e.target.value})} placeholder='z. B. 20 Trainingseinheiten'/></label><label>Kategorie<select value={draft.category} onChange={e=>setDraft({...draft,category:e.target.value as Goal['category']})}><option>Training</option><option>Kraft</option><option>Körper</option><option>Gesundheit</option></select></label><div className='form-row'><label>Zielwert<input type='number' min='1' value={draft.target} onChange={e=>setDraft({...draft,target:Number(e.target.value)})}/></label><label>Einheit<input value={draft.unit} onChange={e=>setDraft({...draft,unit:e.target.value})}/></label></div><label>Zieldatum<input type='date' value={draft.deadline} onChange={e=>setDraft({...draft,deadline:e.target.value})}/></label><button className='primary-button' onClick={addGoal}>Ziel speichern</button></div></div>}
 </section>
}
