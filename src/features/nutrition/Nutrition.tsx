import {useMemo,useState} from 'react'
import {Apple,Beef,ChevronRight,Droplets,Flame,Plus,Scale,Trash2,Wheat} from 'lucide-react'
import {KEYS,readLocal,writeLocal} from '@/shared/services/storage'

type MealType='Frühstück'|'Mittagessen'|'Abendessen'|'Snack'
type Food={id:string;name:string;kcal:number;protein:number;carbs:number;fat:number;fiber:number;portion:string}
type MealEntry={id:string;date:string;time:string;meal:MealType;foodId:string;foodName:string;amount:number;kcal:number;protein:number;carbs:number;fat:number;fiber:number}
type BodyEntry={id:string;date:string;weight:number;bodyFat?:number;muscle?:number;waist?:number;visceral?:number}
type NutritionSettings={kcal:number;protein:number;carbs:number;fat:number;fiber:number;water:number}
type WaterEntry={date:string;ml:number}

const today=()=>new Date().toISOString().slice(0,10)
const uid=()=>crypto.randomUUID?.()||`${Date.now()}-${Math.random()}`
const defaults:Food[]=[
 {id:'oats',name:'Haferflocken',kcal:370,protein:13,carbs:59,fat:7,fiber:10,portion:'100 g'},
 {id:'yogurt',name:'Griechischer Joghurt 2 %',kcal:73,protein:9,carbs:4,fat:2,fiber:0,portion:'100 g'},
 {id:'chicken',name:'Hähnchenbrust, gegart',kcal:165,protein:31,carbs:0,fat:3.6,fiber:0,portion:'100 g'},
 {id:'salmon',name:'Lachs, gegart',kcal:208,protein:20,carbs:0,fat:13,fiber:0,portion:'100 g'},
 {id:'rice',name:'Naturreis, gekocht',kcal:123,protein:2.7,carbs:25.6,fat:1,fiber:1.6,portion:'100 g'},
 {id:'apple',name:'Apfel',kcal:52,protein:.3,carbs:14,fat:.2,fiber:2.4,portion:'100 g'},
 {id:'lentils',name:'Linsen, gekocht',kcal:116,protein:9,carbs:20,fat:.4,fiber:7.9,portion:'100 g'},
]
const settingsDefault:NutritionSettings={kcal:2200,protein:135,carbs:245,fat:70,fiber:30,water:2500}

export function Nutrition(){
 const[day,setDay]=useState(today())
 const[foods,setFoods]=useState<Food[]>(()=>readLocal(KEYS.foods,defaults))
 const[entries,setEntries]=useState<MealEntry[]>(()=>readLocal(KEYS.meals,[]))
 const[water,setWater]=useState<WaterEntry[]>(()=>readLocal(KEYS.water,[]))
 const[body,setBody]=useState<BodyEntry[]>(()=>readLocal(KEYS.body,[]))
 const[settings,setSettings]=useState<NutritionSettings>(()=>readLocal(KEYS.nutritionSettings,settingsDefault))
 const[meal,setMeal]=useState<MealType>('Frühstück');const[foodId,setFoodId]=useState(foods[0]?.id||'');const[amount,setAmount]=useState(100)
 const[newFood,setNewFood]=useState({name:'',kcal:0,protein:0,carbs:0,fat:0,fiber:0})
 const[bodyForm,setBodyForm]=useState({weight:'',bodyFat:'',muscle:'',waist:'',visceral:''})
 const save=<T,>(key:string,value:T,setter:(v:T)=>void)=>{setter(value);writeLocal(key,value)}
 const current=entries.filter(e=>e.date===day)
 const totals=useMemo(()=>current.reduce((a,e)=>({kcal:a.kcal+e.kcal,protein:a.protein+e.protein,carbs:a.carbs+e.carbs,fat:a.fat+e.fat,fiber:a.fiber+e.fiber}),{kcal:0,protein:0,carbs:0,fat:0,fiber:0}),[current])
 const waterToday=water.find(w=>w.date===day)?.ml||0
 const addMeal=()=>{const f=foods.find(x=>x.id===foodId);if(!f||amount<=0)return;const ratio=amount/100;const next=[...entries,{id:uid(),date:day,time:new Date().toTimeString().slice(0,5),meal,foodId:f.id,foodName:f.name,amount,kcal:f.kcal*ratio,protein:f.protein*ratio,carbs:f.carbs*ratio,fat:f.fat*ratio,fiber:f.fiber*ratio}];save(KEYS.meals,next,setEntries)}
 const addWater=(ml:number)=>{const next=water.filter(w=>w.date!==day).concat({date:day,ml:waterToday+ml});save(KEYS.water,next,setWater)}
 const addFood=()=>{if(!newFood.name.trim())return;const next=[...foods,{id:uid(),portion:'100 g',...newFood}];save(KEYS.foods,next,setFoods);setNewFood({name:'',kcal:0,protein:0,carbs:0,fat:0,fiber:0})}
 const addBody=()=>{const weight=Number(bodyForm.weight);if(!weight)return;const n=(v:string)=>v?Number(v):undefined;const next=[...body,{id:uid(),date:day,weight,bodyFat:n(bodyForm.bodyFat),muscle:n(bodyForm.muscle),waist:n(bodyForm.waist),visceral:n(bodyForm.visceral)}];save(KEYS.body,next,setBody);setBodyForm({weight:'',bodyFat:'',muscle:'',waist:'',visceral:''})}
 const latest=[...body].sort((a,b)=>b.date.localeCompare(a.date))[0]
 return <section className='page nutrition-page'>
  <header className='nutrition-header'><div><p className='eyebrow'>Phase 13</p><h1>Ernährung</h1><p className='muted'>Mahlzeiten, Wasser und Körperwerte an einem Ort.</p></div><Apple size={38}/></header>
  <input className='date-control' type='date' value={day} onChange={e=>setDay(e.target.value)}/>
  <div className='nutrition-kpis'>
   <Macro icon={<Flame/>} label='Kalorien' value={totals.kcal} target={settings.kcal} unit='kcal'/><Macro icon={<Beef/>} label='Protein' value={totals.protein} target={settings.protein} unit='g'/><Macro icon={<Wheat/>} label='Kohlenhydrate' value={totals.carbs} target={settings.carbs} unit='g'/><Macro icon={<Droplets/>} label='Wasser' value={waterToday} target={settings.water} unit='ml'/>
  </div>
  <div className='nutrition-grid'>
   <article className='panel-card'><h2>Mahlzeit eintragen</h2><div className='form-stack'><select value={meal} onChange={e=>setMeal(e.target.value as MealType)}>{['Frühstück','Mittagessen','Abendessen','Snack'].map(x=><option key={x}>{x}</option>)}</select><select value={foodId} onChange={e=>setFoodId(e.target.value)}>{foods.map(f=><option key={f.id} value={f.id}>{f.name}</option>)}</select><label>Menge in Gramm<input type='number' min='1' value={amount} onChange={e=>setAmount(Number(e.target.value))}/></label><button className='primary-button' onClick={addMeal}><Plus size={18}/>Hinzufügen</button></div></article>
   <article className='panel-card'><h2>Wasser</h2><div className='water-ring'><strong>{waterToday}</strong><span>von {settings.water} ml</span></div><div className='quick-buttons'>{[250,500,750,1000].map(v=><button key={v} onClick={()=>addWater(v)}>+{v} ml</button>)}</div></article>
  </div>
  <article className='panel-card meal-list'><h2>Heutige Mahlzeiten</h2>{current.length===0?<p className='muted'>Noch keine Mahlzeit eingetragen.</p>:current.map(e=><div className='meal-row' key={e.id}><div><strong>{e.foodName}</strong><span>{e.meal} · {e.amount} g · {Math.round(e.protein)} g Protein</span></div><b>{Math.round(e.kcal)} kcal</b><button onClick={()=>save(KEYS.meals,entries.filter(x=>x.id!==e.id),setEntries)}><Trash2 size={17}/></button></div>)}</article>
  <div className='nutrition-grid'>
   <article className='panel-card'><h2>Eigene Lebensmittel</h2><div className='compact-food-form'><input placeholder='Name' value={newFood.name} onChange={e=>setNewFood({...newFood,name:e.target.value})}/>{(['kcal','protein','carbs','fat','fiber'] as const).map(k=><label key={k}>{k==='kcal'?'kcal':k==='protein'?'Protein':k==='carbs'?'Kohlenhydrate':k==='fat'?'Fett':'Ballaststoffe'}<input type='number' value={newFood[k]} onChange={e=>setNewFood({...newFood,[k]:Number(e.target.value)})}/></label>)}<button className='secondary-data-button' onClick={addFood}>Lebensmittel speichern</button></div></article>
   <article className='panel-card'><h2>Körperanalyse</h2>{latest&&<div className='latest-body'><Scale/><div><strong>{latest.weight} kg</strong><span>Letzter Eintrag · {latest.date}</span></div><ChevronRight/></div>}<div className='compact-food-form'>{Object.entries({weight:'Gewicht kg',bodyFat:'Körperfett %',muscle:'Muskelmasse kg',waist:'Taille cm',visceral:'Viszeralfett'}).map(([k,l])=><label key={k}>{l}<input type='number' step='0.1' value={bodyForm[k as keyof typeof bodyForm]} onChange={e=>setBodyForm({...bodyForm,[k]:e.target.value})}/></label>)}<button className='primary-button' onClick={addBody}>Körperwerte speichern</button></div></article>
  </div>
  <article className='panel-card'><h2>Tagesziele</h2><div className='targets-grid'>{Object.entries({kcal:'Kalorien',protein:'Protein',carbs:'Kohlenhydrate',fat:'Fett',fiber:'Ballaststoffe',water:'Wasser'}).map(([k,l])=><label key={k}>{l}<input type='number' value={settings[k as keyof NutritionSettings]} onChange={e=>{const next={...settings,[k]:Number(e.target.value)};save(KEYS.nutritionSettings,next,setSettings)}}/></label>)}</div></article>
 </section>
}
function Macro({icon,label,value,target,unit}:{icon:React.ReactNode;label:string;value:number;target:number;unit:string}){const p=Math.min(100,Math.round(value/target*100));return <article className='macro-card'>{icon}<div><span>{label}</span><strong>{Math.round(value)} <small>{unit}</small></strong></div><i><b style={{width:`${p}%`}}/></i><em>{p}%</em></article>}
