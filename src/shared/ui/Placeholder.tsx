import type {ReactNode} from 'react'
export function Placeholder({eyebrow,title,text,icon}:{eyebrow:string;title:string;text:string;icon:ReactNode}){return <section className='page'><header><p className='eyebrow'>{eyebrow}</p><h1>{title}</h1></header><article className='placeholder-card'><div className='app-mark'>{icon}</div><h2>In Phase 2</h2><p>{text}</p></article></section>}
