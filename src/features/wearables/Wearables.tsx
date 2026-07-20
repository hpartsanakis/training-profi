import {useMemo,useState} from 'react'
import {Activity,BatteryCharging,Bluetooth,CheckCircle2,CloudDownload,Link2,Plus,RefreshCw,ShieldCheck,Smartphone,Trash2,Watch,XCircle} from 'lucide-react'
import {KEYS,readLocal,writeLocal} from '@/shared/services/storage'

type Source='Apple Watch'|'Garmin'|'Polar'|'Fitbit'|'Coros'|'Suunto'|'Wahoo'|'Andere'
type Device={id:string;name:string;source:Source;connected:boolean;lastSync?:string;battery?:number;enabledData:string[]}
type SyncLog={id:string;deviceId:string;deviceName:string;startedAt:string;status:'success'|'error';records:number;durationMs:number;message:string}

const sources:Source[]=['Apple Watch','Garmin','Polar','Fitbit','Coros','Suunto','Wahoo','Andere']
const dataTypes=['Schritte','Herzfrequenz','Schlaf','Gewicht','Trainingseinheiten','Kalorien','Distanz']
const uid=()=>crypto.randomUUID?.()||`${Date.now()}-${Math.random()}`
const initialDevices:Device[]=[
 {id:'apple-watch',name:'Apple Watch',source:'Apple Watch',connected:false,enabledData:['Schritte','Herzfrequenz','Schlaf','Trainingseinheiten']},
]

export function Wearables(){
 const[devices,setDevices]=useState<Device[]>(()=>readLocal(KEYS.wearables,initialDevices))
 const[logs,setLogs]=useState<SyncLog[]>(()=>readLocal(KEYS.wearableSyncLogs,[]))
 const[form,setForm]=useState({name:'',source:'Garmin' as Source})
 const[syncing,setSyncing]=useState<string|null>(null)
 const saveDevices=(next:Device[])=>{setDevices(next);writeLocal(KEYS.wearables,next)}
 const saveLogs=(next:SyncLog[])=>{setLogs(next);writeLocal(KEYS.wearableSyncLogs,next)}
 const connected=devices.filter(d=>d.connected).length
 const lastSync=useMemo(()=>logs[0]?.startedAt, [logs])
 const addDevice=()=>{if(!form.name.trim())return;saveDevices([...devices,{id:uid(),name:form.name.trim(),source:form.source,connected:false,enabledData:['Schritte','Herzfrequenz']}]);setForm({name:'',source:'Garmin'})}
 const toggleConnection=(id:string)=>saveDevices(devices.map(d=>d.id===id?{...d,connected:!d.connected,lastSync:d.connected?d.lastSync:new Date().toISOString()}:d))
 const toggleData=(id:string,type:string)=>saveDevices(devices.map(d=>d.id===id?{...d,enabledData:d.enabledData.includes(type)?d.enabledData.filter(x=>x!==type):[...d.enabledData,type]}:d))
 const runSync=async(device:Device)=>{
  if(!device.connected)return
  setSyncing(device.id);const started=Date.now();await new Promise(r=>setTimeout(r,650))
  const records=Math.max(1,device.enabledData.length*3)
  const when=new Date().toISOString()
  saveDevices(devices.map(d=>d.id===device.id?{...d,lastSync:when}:d))
  const log:SyncLog={id:uid(),deviceId:device.id,deviceName:device.name,startedAt:when,status:'success',records,durationMs:Date.now()-started,message:'Test-Synchronisierung lokal abgeschlossen.'}
  saveLogs([log,...logs].slice(0,50))
  setSyncing(null)
 }
 return <section className='page wearables-page'>
  <header className='wearables-header'><div><p className='eyebrow'>Phase 14.1</p><h1>Wearables Hub</h1><p className='muted'>Geräte, Datenquellen und Synchronisationsprotokolle zentral verwalten.</p></div><Watch size={40}/></header>
  <div className='wearable-kpis'>
   <article><Bluetooth/><strong>{connected}</strong><span>verbunden</span></article>
   <article><Watch/><strong>{devices.length}</strong><span>Geräte</span></article>
   <article><CloudDownload/><strong>{logs.reduce((a,l)=>a+l.records,0)}</strong><span>Datensätze</span></article>
   <article><RefreshCw/><strong>{lastSync?new Date(lastSync).toLocaleDateString('de-DE'):'–'}</strong><span>letzter Sync</span></article>
  </div>
  <div className='wearables-layout'>
   <div>
    <h2 className='section-title'>Meine Geräte</h2>
    <div className='device-list'>{devices.map(device=><article className='device-card' key={device.id}>
     <div className='device-top'><div className='device-icon'>{device.source==='Apple Watch'?<Watch/>:<Activity/>}</div><div><strong>{device.name}</strong><span>{device.source}</span></div><span className={device.connected?'device-status connected':'device-status'}>{device.connected?<><CheckCircle2/>Verbunden</>:<><XCircle/>Getrennt</>}</span></div>
     <div className='device-meta'><span><BatteryCharging size={16}/>{device.battery!=null?`${device.battery}%`:'Akku nicht verfügbar'}</span><span><RefreshCw size={16}/>{device.lastSync?new Date(device.lastSync).toLocaleString('de-DE'):'Noch nicht synchronisiert'}</span></div>
     <div className='data-chips'>{dataTypes.map(type=><button key={type} className={device.enabledData.includes(type)?'active':''} onClick={()=>toggleData(device.id,type)}>{type}</button>)}</div>
     <div className='device-actions'><button className='secondary-data-button' onClick={()=>toggleConnection(device.id)}><Link2 size={17}/>{device.connected?'Trennen':'Testweise verbinden'}</button><button className='primary-button' disabled={!device.connected||syncing===device.id} onClick={()=>runSync(device)}><RefreshCw className={syncing===device.id?'spin':''} size={17}/>{syncing===device.id?'Synchronisiere …':'Test-Sync'}</button>{device.id!=='apple-watch'&&<button className='icon-danger' aria-label='Gerät löschen' onClick={()=>saveDevices(devices.filter(d=>d.id!==device.id))}><Trash2 size={18}/></button>}</div>
    </article>)}</div>
   </div>
   <aside>
    <article className='panel-card'><h2>Gerät hinzufügen</h2><div className='form-stack'><label>Hersteller<select value={form.source} onChange={e=>setForm({...form,source:e.target.value as Source})}>{sources.map(s=><option key={s}>{s}</option>)}</select></label><label>Gerätename<input placeholder='z. B. Garmin Venu' value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label><button className='primary-button' onClick={addDevice}><Plus size={18}/>Hinzufügen</button></div></article>
    <article className='wearable-info'><ShieldCheck/><div><strong>Datenschutz</strong><p>Phase 14.1 speichert die Geräteverwaltung und Test-Synchronisation lokal im Browser. Es werden noch keine Herstellerkonten verbunden.</p></div></article>
    <article className='wearable-info'><Smartphone/><div><strong>Apple Health</strong><p>Direkter HealthKit-Zugriff benötigt später eine native iPhone-App. Die Datenstruktur dafür ist vorbereitet.</p></div></article>
   </aside>
  </div>
  <article className='panel-card sync-log'><h2>Synchronisationsprotokoll</h2>{logs.length===0?<p className='muted'>Noch keine Synchronisierung durchgeführt.</p>:logs.map(log=><div className='sync-row' key={log.id}><span className={log.status==='success'?'sync-ok':'sync-error'}>{log.status==='success'?<CheckCircle2/>:<XCircle/>}</span><div><strong>{log.deviceName}</strong><small>{new Date(log.startedAt).toLocaleString('de-DE')} · {log.durationMs} ms</small><p>{log.message}</p></div><b>{log.records} Datensätze</b></div>)}</article>
 </section>
}
