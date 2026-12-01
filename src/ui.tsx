import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Blocks, BookOpen, Clapperboard, Disc3, GalleryVerticalEnd, Gamepad2, Layers, LibraryBig, MonitorPlay, PanelsTopLeft, ScanFace, X } from 'lucide-react'
import { imageUrl, kinds, states, type Card, type Kind } from './model'
export const icons = { libro: BookOpen, comic: PanelsTopLeft, manga: GalleryVerticalEnd, anime: ScanFace, serie: MonitorPlay, pelicula: Clapperboard, videojuego: Gamepad2, musica: Disc3, carta: Layers, lego: Blocks }
export function KindIcon({kind,size=16}:{kind:Kind;size?:number}) { const Icon = icons[kind] || LibraryBig; return <Icon size={size} aria-hidden/> }
export function Cover({card}:{card:Card}) {
  const src = imageUrl(card.cover)
  const [failed,setFailed] = useState('')
  return src && failed !== src ? <img src={src} loading="lazy" decoding="async" alt="" referrerPolicy="no-referrer" onError={()=>setFailed(src)}/> :
    <div className={'fallback tone-'+card.tipo}><KindIcon kind={card.tipo} size={38}/><strong>{card.titulo}</strong></div>
}
export function Tiles({cards,onOpen,list=false}:{cards:Card[];onOpen:(c:Card)=>void;list?:boolean}) {
  return <div className={list?'cards list':'cards'}>{cards.map(card=><button type="button" className="card" key={card.id} onClick={()=>onOpen(card)}>
    <div className="jacket"><Cover card={card}/>{card.entry?.favorito&&<span className="liked" aria-label="Favorito">♥</span>}</div>
    <div className="card-copy"><span className={'kind k-'+card.tipo}><i/>{kinds[card.tipo]}</span><h3>{card.titulo}</h3>
    <small>{card.numero_set ? 'Set '+card.numero_set : card.autor}</small>{card.entry&&<span className="card-status">{states[card.entry.estado]}{card.entry.porcentaje != null && ' · '+card.entry.porcentaje+' %'}</span>}</div>
  </button>)}</div>
}
export function Modal({title,onClose,children}:{title:string;onClose:()=>void;children:ReactNode}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(()=>{const el=ref.current!;el.showModal();const overflow=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{el.close();document.body.style.overflow=overflow}},[])
  return <dialog ref={ref} aria-label={title} onCancel={e=>{e.preventDefault();onClose()}} onClick={e=>{if(e.target===ref.current) { const b=ref.current!.getBoundingClientRect(); if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)onClose() }}}>
    <div className="dialog-head"><h2>{title}</h2><button className="iconbtn" aria-label="Cerrar" onClick={onClose}><X size={20}/></button></div>{children}</dialog>
}
export function Problem({text}:{text:string}) {return text?<p className="problem" role="alert">{text}</p>:null}
export function message(e:unknown) { return e instanceof Error ? e.message : (e && typeof e==='object' && 'message' in e) ? String(e.message) : 'Ha fallado la conexión. Inténtalo otra vez.' }
