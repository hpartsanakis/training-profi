import {useMemo,useState} from 'react'
import {ArrowLeftRight,ChevronRight,Search,Star} from 'lucide-react'
import {starterExercises} from '@/shared/data/exercises'
import type {Exercise} from '@/shared/types/exercise'

const muscleInfo:Record<string,{name:string;latin:string;status:string;note:string}>={
 Brust:{name:'Brust',latin:'Pectoralis major',status:'Gut trainiert',note:'Druckbewegungen nach vorn und innen.'},
 Rücken:{name:'Rücken',latin:'Latissimus & Trapez',status:'Gut trainiert',note:'Zugbewegungen und Stabilisierung der Wirbelsäule.'},
 Schultern:{name:'Schultern',latin:'Deltoideus',status:'Wenig trainiert',note:'Hebt und führt die Arme in verschiedene Richtungen.'},
 Bizeps:{name:'Bizeps',latin:'Biceps brachii',status:'Gut trainiert',note:'Beugt den Ellenbogen und dreht den Unterarm.'},
 Trizeps:{name:'Trizeps',latin:'Triceps brachii',status:'Wenig trainiert',note:'Streckt den Ellenbogen.'},
 Beine:{name:'Beine',latin:'Quadrizeps & Beinbeuger',status:'Zu wenig',note:'Kniestreckung, Kniebeugung und Stabilität.'},
 Gesäß:{name:'Gesäß',latin:'Gluteus maximus',status:'Wenig trainiert',note:'Hüftstreckung und Stabilisierung.'},
 Bauch:{name:'Bauch',latin:'Rectus abdominis',status:'Gut trainiert',note:'Stabilisiert den Rumpf.'},
 Waden:{name:'Waden',latin:'Gastrocnemius',status:'Zu wenig',note:'Fußstreckung und Stabilität.'}
}
const categories=Object.keys(muscleInfo)
export function MuscleAtlas(){
 const[selected,setSelected]=useState('Brust');const[query,setQuery]=useState('');const[equipment,setEquipment]=useState('Alle');const[compare,setCompare]=useState<Exercise[]>([])
 const exercises=useMemo(()=>starterExercises.filter(e=>(e.category===selected||e.primaryMuscle.toLowerCase().includes(selected.toLowerCase()))&&(`${e.name} ${e.primaryMuscle} ${e.equipment}`.toLowerCase().includes(query.toLowerCase()))&&(equipment==='Alle'||e.equipment===equipment)),[selected,query,equipment])
 const info=muscleInfo[selected]
 const toggleCompare=(e:Exercise)=>setCompare(v=>v.some(x=>x.id===e.id)?v.filter(x=>x.id!==e.id):v.length<2?[...v,e]:[v[1],e])
 return <section className='page atlas-page'>
  <header className='page-header atlas-header'><div><span className='eyebrow'>Phase 7.3</span><h1>Muskelatlas</h1><p>Muskel wählen, Übungen finden und vergleichen.</p></div></header>
  <div className='atlas-search'><Search size={19}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder='Muskel, Übung oder Gerät suchen'/></div>
  <div className='atlas-layout'>
   <section className='body-card'>
    <div className='body-tabs'><button className='active'>Vorderansicht</button><button>Rückansicht</button></div>
    <div className='body-map' aria-label='Interaktiver Muskelatlas'>
      <div className='body-head'/><div className='body-neck'/><div className='body-torso'/><div className='body-arm left'/><div className='body-arm right'/><div className='body-leg left'/><div className='body-leg right'/>
      <button className={`muscle-hotspot chest ${selected==='Brust'?'active':''}`} onClick={()=>setSelected('Brust')}>Brust</button>
      <button className={`muscle-hotspot shoulders ${selected==='Schultern'?'active':''}`} onClick={()=>setSelected('Schultern')}>Schulter</button>
      <button className={`muscle-hotspot arms ${selected==='Bizeps'?'active':''}`} onClick={()=>setSelected('Bizeps')}>Bizeps</button>
      <button className={`muscle-hotspot abs ${selected==='Bauch'?'active':''}`} onClick={()=>setSelected('Bauch')}>Bauch</button>
      <button className={`muscle-hotspot legs ${selected==='Beine'?'active':''}`} onClick={()=>setSelected('Beine')}>Beine</button>
    </div>
    <div className='muscle-selector'>{categories.map(c=><button key={c} className={selected===c?'active':''} onClick={()=>setSelected(c)}>{c}</button>)}</div>
   </section>
   <section className='muscle-detail-card'><span className='eyebrow'>Ausgewählter Muskel</span><h2>{info.name}</h2><p className='latin'>{info.latin}</p><p>{info.note}</p><div className={`status-pill ${info.status==='Zu wenig'?'danger':info.status.includes('Wenig')?'warning':''}`}>{info.status}</div><strong>{exercises.length} passende Übungen</strong></section>
  </div>
  <div className='equipment-row'>{['Alle','Maschine','Kabelzug','Kurzhantel','Langhantel','Körpergewicht'].map(x=><button key={x} className={equipment===x?'active':''} onClick={()=>setEquipment(x)}>{x}</button>)}</div>
  <div className='atlas-results'><div className='section-title'><h2>Übungen für {selected}</h2><span>{exercises.length} Treffer</span></div>{exercises.map(e=><article className='atlas-exercise-card' key={e.id}><div className='exercise-icon'>{e.category[0]}</div><div className='atlas-exercise-copy'><div><strong>{e.name}</strong>{e.favorite&&<Star size={15} fill='currentColor'/>}</div><span>{e.equipment} · {e.primaryMuscle}</span><small>{e.difficulty}</small></div><button className={compare.some(x=>x.id===e.id)?'compare-button active':'compare-button'} onClick={()=>toggleCompare(e)} aria-label='Vergleichen'><ArrowLeftRight size={18}/></button><ChevronRight size={20}/></article>)}</div>
  {compare.length>0&&<div className='compare-panel'><div><span className='eyebrow'>Übungsvergleich</span><strong>{compare.map(x=>x.name).join(' ↔ ')}</strong></div>{compare.length===2?<div className='compare-grid'><p><b>{compare[0].equipment}</b><br/>{compare[0].primaryMuscle}<br/>{compare[0].difficulty}</p><p><b>{compare[1].equipment}</b><br/>{compare[1].primaryMuscle}<br/>{compare[1].difficulty}</p></div>:<p>Wähle noch eine zweite Übung.</p>}</div>}
  <section className='balance-card'><div className='section-title'><h2>Trainingsbalance</h2><span>letzte 4 Wochen</span></div><div className='balance-grid'>{categories.slice(0,6).map((c,i)=><div key={c} className={i===5?'low':i===2||i===4?'medium':''}><strong>{c}</strong><span>{i===5?'Zu wenig':i===2||i===4?'Wenig':'Gut'}</span><div><i style={{width:i===5?'28%':i===2||i===4?'52%':'82%'}}/></div></div>)}</div></section>
 </section>
}
