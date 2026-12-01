import { useEffect, useRef, useState } from 'react'
import type { User } from '@supabase/supabase-js'
import { Activity, ArrowUpRight, BookOpen, Bookmark, ChevronRight, CircleUserRound, CloudCheck, Compass, Ellipsis, Grid2X2, Heart, House, Layers, List, LoaderCircle, LogIn, LogOut, Menu, Plus, RefreshCw, Search, SlidersHorizontal, Sparkles, X } from 'lucide-react'
import { db, editorial } from './client'
import { filterCards, formats, imageUrl, kinds, libraryCards, states, type Card, type Filters, type Kind } from './model'
import { href, navigate, sections, useRoute, type Section } from './navigation'
import { Account } from './Account'
import { RecordDialog } from './RecordDialog'
import { KindIcon, Problem, Tiles, message } from './ui'
import { useLibrary } from './useLibrary'
import { downloadLibrary } from './exportLibrary'
const navIcons={inicio:House,explorar:Compass,biblioteca:BookOpen,favoritos:Heart,actividad:Activity}
const shortcuts:Kind[]=['libro','comic','manga','pelicula','videojuego','musica','lego']
const plural:Record<Kind,string>={libro:'Libros',comic:'Cómics',manga:'Manga',anime:'Anime',serie:'Series',pelicula:'Películas',videojuego:'Videojuegos',musica:'Música',carta:'Cartas',lego:'LEGO'}
const homeKinds:Kind[]=['libro','comic','pelicula','videojuego','musica','lego']
type Dialog={type:'record';card?:Card}|{type:'account'}|null

export default function App({user}:{user:User|null}){
  const {page,filters}=useRoute(),{data,status,error,syncing,last,refresh}=useLibrary(user?.id)
  const [dialog,setDialog]=useState<Dialog>(null),[menu,setMenu]=useState(false),[advanced,setAdvanced]=useState(false),[list,setList]=useState(false),[extra,setExtra]=useState(false),[heroIndex,setHeroIndex]=useState(0),[accountError,setAccountError]=useState('')
  const search=useRef<HTMLInputElement>(null)
  const approved=status==='ready',home=page==='inicio',privatePage=['biblioteca','favoritos','actividad'].includes(page)
  const entries=data?libraryCards(data.entries,data.works):[]
  const catalog=approved&&data?data.works.map(work=>entries.find(c=>c.id===work.id)??work):editorial
  const byCover=new Map(catalog.map(c=>[c.cover,c]))
  const ordered=[...editorial.map(w=>byCover.get(w.cover)).filter((w):w is Card=>Boolean(w)),...catalog.filter(c=>!editorial.some(w=>w.cover===c.cover))]
  const features=[ordered.find(c=>c.hero),ordered.find(c=>c.tipo==='lego'),ordered.find(c=>c.tipo==='pelicula')].filter((c):c is Card=>Boolean(c))
  const featured=features[heroIndex % (features.length||1)]
  const onOpen=(card:Card)=>setDialog({type:'record',card})
  const activeFilters=Object.entries(filters).some(([k,v])=>k!=='orden'&&Boolean(v))
  const activeCount=Object.entries(filters).filter(([k,v])=>!['orden','q','tipo'].includes(k)&&v).length
  const filtered=filterCards(privatePage?entries:ordered,{...filters,...(page==='favoritos'?{favoritos:'1'}:{})})
  const update=(patch:Filters,replace=false)=>navigate(home?'explorar':page,{...filters,...patch},replace)
  const kindPage=privatePage&&page!=='actividad'?page:'explorar'
  const publicAccess=()=>{setDialog(null);if(!user)setDialog({type:'account'});else navigate('biblioteca')}
  const close=()=>setDialog(null)
  useEffect(()=>{setMenu(false);setExtra(false);window.scrollTo(0,0)},[page])
  useEffect(()=>{const key=(e:KeyboardEvent)=>{if(e.key==='Escape')setMenu(false);if(e.key==='/'&&!dialog&&!['INPUT','TEXTAREA','SELECT'].includes((e.target as HTMLElement)?.tagName)){e.preventDefault();search.current?.focus()}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[dialog])
  useEffect(()=>{if(status==='pending')setDialog(null)},[status])
  const gotoKind=(kind:Kind)=>{setMenu(false);navigate(kindPage,{tipo:kind})}
  const add=()=>{if(approved)setDialog({type:'record'});else publicAccess()}
  const inCourse=entries.filter(c=>c.entry?.estado==='en_curso')
  return <div className="shell">
    {menu&&<button className="scrim" onClick={()=>setMenu(false)} aria-label="Cerrar navegación"/>}
    <aside className={menu?'sidebar open':'sidebar'}>
      <a className="brand" href={href('inicio')}><img src="./marca.svg" alt=""/><span>GGP <em>BD</em></span></a>
      <nav aria-label="Navegación principal"><p className="navlabel">Espacio de trabajo</p>{(Object.keys(sections) as Section[]).map(k=>{const Icon=navIcons[k];return <a key={k} href={href(k)} onClick={()=>setMenu(false)} aria-current={page===k?'page':undefined} className={'navitem '+(page===k?'selected':'')}><Icon size={18}/>{sections[k]}</a>})}
      <p className="navlabel second">Categorías</p>{shortcuts.map(k=><button key={k} className={'navitem category '+(filters.tipo===k?'chosen':'')} onClick={()=>gotoKind(k)}><KindIcon kind={k} size={17}/>{plural[k]}</button>)}
      <button className="navitem category" aria-expanded={extra} onClick={()=>setExtra(!extra)}><Ellipsis size={18}/>{extra?'Menos categorías':'Más categorías'}</button>
      {extra&&(['anime','serie','carta'] as Kind[]).map(k=><button className="navitem category" key={k} onClick={()=>gotoKind(k)}><KindIcon kind={k}/>{plural[k]}</button>)}</nav>
      <div className="profile"><CircleUserRound size={25}/><div><b>{user?'Mi cuenta':'Visitante'}</b><small>{user?(approved?'Biblioteca privada':'Cuenta por invitación'):'Vista pública'}</small></div>
        <button className="profile-action" aria-label={user?'Cerrar sesión':'Acceder a mi cuenta'} onClick={async()=>{if(user){const {error}=await db.auth.signOut({scope:'local'});if(error)setAccountError(message(error))}else setDialog({type:'account'})}}>{user?<LogOut size={17}/>:<LogIn size={17}/>}</button></div>
    </aside>
    <div className="workspace"><header className="top"><button className="iconbtn menubtn" aria-label="Abrir navegación" onClick={()=>setMenu(true)}><Menu size={21}/></button><div className="crumb"><span>Biblioteca multimedia</span><ChevronRight size={14}/><b>{sections[page]}</b></div>
      <label className="top-search"><Search size={16}/><input ref={search} type="search" aria-label="Buscar obras" placeholder="Buscar obras…" value={filters.q||''} onChange={e=>navigate(privatePage&&page!=='actividad'?page:'explorar',{...(page==='actividad'?{}:filters),q:e.target.value},true)}/><kbd>/</kbd></label>
      <button className="top-action" onClick={user?add:()=>setDialog({type:'account'})}>{user?<Plus size={16}/>:<LogIn size={16}/>}<span>{user?'Añadir obra':'Acceder'}</span></button></header>
    <main id="contenido"><Problem text={error||accountError}/>{error&&user&&<button className="secondary" onClick={refresh}>Reintentar sincronización</button>}
    {home&&<>
      <div className="page-title"><div><p className="eyebrow"><span className="line"/> Biblioteca multimedia</p><h1>Inicio</h1></div>{approved&&<button className="sync-label" onClick={refresh} title="Actualizar ahora"><CloudCheck size={16}/> {syncing?'Actualizando…':'Sincronizar'}</button>}</div>
      {featured&&<section aria-label="Obra destacada" className={'hero '+(featured.hero?'wide':'poster-hero')}>
        <div className="hero-art" style={{backgroundImage:'url("'+imageUrl(featured.hero||featured.cover)+'")'}}/><div className="hero-scrim"/>
        <div className="hero-content"><span className="feature-label"><Sparkles size={14}/> En portada</span>
        <h2>{featured.hero&&featured.titulo.startsWith('Veinte mil leguas')?<>Veinte mil leguas<br/><i>de viaje submarino</i></>:featured.titulo}</h2>
        <p><KindIcon kind={featured.tipo}/>{kinds[featured.tipo]}<i/> {featured.autor}<i/> {featured.anio}</p><button className="hero-button" onClick={()=>onOpen(featured)}><BookOpen size={16}/>Ver ficha</button></div>
        {features.length>1&&<div className="pagination">{features.map((item,i)=><button key={item.id} className={item===featured?'active':''} aria-label={'Destacar '+item.titulo} aria-pressed={item===featured} onClick={()=>setHeroIndex(i)}><i/></button>)}</div>}
      </section>}
      {inCourse.length>0&&<section><div className="section-head"><h2>Continuar donde lo dejaste</h2><a href={href('biblioteca',{estado:'en_curso'})}>Ver todo <ChevronRight size={15}/></a></div><Tiles cards={inCourse.slice(0,5)} onOpen={onOpen}/></section>}
      <section><div className="section-head"><h2>Explorar el catálogo</h2><a href={href('explorar')}>Ver catálogo <ChevronRight size={15}/></a></div>
        <div className="chips homechips"><a className="chip on" href={href('explorar')}><Layers size={15}/>Todas</a>{homeKinds.map(k=><a className="chip" href={href('explorar',{tipo:k})} key={k}><KindIcon kind={k}/>{plural[k]}</a>)}</div>
        <Tiles cards={ordered} onOpen={onOpen}/></section></>}
    {!home&&<><div className="page-title"><div><p className="eyebrow"><span className="line"/>{privatePage?'Espacio personal':'Catálogo multimedia'}</p><h1>{sections[page]}</h1></div>{approved&&privatePage&&<button className="secondary" onClick={refresh} disabled={syncing}><RefreshCw size={15}/>{syncing?'Actualizando…':'Actualizar'}</button>}</div>
    {approved&&data&&(page==='biblioteca'||page==='actividad')&&<div className="actions" role="group" aria-label="Exportar biblioteca" style={{marginBottom:16}}><button className="secondary" onClick={()=>{try{downloadLibrary(data,'json')}catch(e){setAccountError(message(e))}}}>Descargar copia JSON</button><button className="secondary" onClick={()=>{try{downloadLibrary(data,'csv')}catch(e){setAccountError(message(e))}}}>Exportar CSV</button><small>Solo tus obras; JSON incluye también las sesiones.</small></div>}
    {privatePage&&!approved?<div className="empty"><div className="empty-icon">{status==='loading'?<LoaderCircle/>:<Bookmark/>}</div><h2>{status==='loading'?'Cargando biblioteca…':status==='pending'?'Cuenta pendiente de aprobación':status==='error'?'No se pudo cargar tu biblioteca':'Tu colección empieza aquí'}</h2><p>{status==='pending'?'Tu cuenta ya está identificada. El administrador debe activar tu acceso.':user?'Puedes volver a comprobar el acceso.':'Accede con tu invitación para guardar obras, favoritos y sesiones.'}</p>{status!=='loading'&&<button className="primary" onClick={user?refresh:()=>setDialog({type:'account'})}>{user?'Comprobar acceso':'Acceder a mi cuenta'}</button>}</div>:
    page==='actividad'?<section><div className="stats"><div><strong>{entries.length}</strong><span>Obras guardadas</span></div><div><strong>{data?.visits.length||0}</strong><span>Sesiones</span></div><div><strong>{data?.visits.reduce((n,s)=>n+s.minutos,0)||0}</strong><span>Minutos registrados</span></div></div><div className="section-head"><h2>Sesiones recientes</h2></div>{!data?.visits.length?<p className="empty">Abre una ficha de tu biblioteca y pulsa «Registrar sesión».</p>:<div className="timeline">{data.visits.map(v=>{const item=entries.find(c=>c.entry?.id===v.biblioteca_id);return <button key={v.id} onClick={()=>item&&onOpen(item)}><Activity size={18}/><span><b>{item?.titulo||'Obra'}</b><small>{new Date(v.fecha).toLocaleString('es-ES')}{v.detalle&&' · '+v.detalle}</small></span><strong>{v.minutos} min</strong></button>})}</div>}</section>:
    <section><div className="chips shelfchips"><button className={'chip '+(!filters.tipo?'on':'')} onClick={()=>update({tipo:''})}><Layers size={15}/>Todas</button>{(Object.keys(kinds) as Kind[]).map(k=><button className={'chip '+(filters.tipo===k?'on':'')} aria-pressed={filters.tipo===k} key={k} onClick={()=>update({tipo:k})}><KindIcon kind={k}/>{plural[k]}</button>)}</div>
      <div className="tools"><span>{filtered.length} {filtered.length===1?'obra':'obras'}</span><div><button className={'secondary '+(advanced?'on':'')} aria-expanded={advanced} onClick={()=>setAdvanced(!advanced)}><SlidersHorizontal size={15}/>Filtros{activeCount>0&&' ('+activeCount+')'}</button><div className="view-switch"><button aria-label="Vista de cuadrícula" aria-pressed={!list} onClick={()=>setList(false)}><Grid2X2 size={16}/></button><button aria-label="Vista de lista" aria-pressed={list} onClick={()=>setList(true)}><List size={17}/></button></div></div></div>
      {advanced&&<div className="filterbox"><label>Orden<select value={filters.orden||''} onChange={e=>update({orden:e.target.value})}><option value="">Predeterminado</option><option value="titulo">Título A–Z</option><option value="anio">Año más reciente</option></select></label>
      {privatePage&&<><label>Estado<select value={filters.estado||''} onChange={e=>update({estado:e.target.value})}><option value="">Cualquier estado</option>{Object.entries(states).map(([v,n])=><option key={v} value={v}>{n}</option>)}</select></label>
      <label>Formato<select value={filters.formato||''} onChange={e=>update({formato:e.target.value})}><option value="">Cualquier formato</option>{Object.entries(formats).map(([v,n])=><option key={v} value={v}>{n}</option>)}</select></label>
      <label>Plataforma<select value={filters.plataforma||''} onChange={e=>update({plataforma:e.target.value})}><option value="">Todas</option>{Array.from(new Set(entries.map(c=>c.entry?.plataforma).filter(Boolean))).map(s=><option key={s}>{s}</option>)}</select></label>
      {page!=='favoritos'&&<label className="check"><input type="checkbox" checked={!!filters.favoritos} onChange={e=>update({favoritos:e.target.checked?'1':''})}/>Solo favoritos</label>}</>}
      <button className="textbtn" onClick={()=>navigate(page)}>Limpiar filtros</button></div>}
      {filtered.length?<Tiles cards={filtered} onOpen={onOpen} list={list}/>:<div className="empty"><div className="empty-icon"><Search/></div><h2>{activeFilters?'No hay coincidencias':page==='favoritos'?'Aún no tienes favoritos':'Sin obras en esta vista'}</h2><p>{activeFilters?'Prueba con otro título, número de set o categoría.':page==='favoritos'?'Marca una obra como favorita al editar su ficha.':'Añade tu primera obra desde el catálogo o crea una ficha manual.'}</p>{activeFilters?<button className="secondary" onClick={()=>navigate(page)}>Limpiar filtros</button>:<a className="secondary" href={href('explorar')}>Explorar catálogo</a>}</div>}
      {page==='biblioteca'&&<button className="secondary add-manual" onClick={add}><Plus size={16}/>Añadir obra manual</button>}</section>}</>}
      <footer><span>GGP BD <i/> Biblioteca multimedia</span><div>{approved&&last&&<span>Última lectura · {last.toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'})}</span>}<a href="https://github.com/guillermogarcia137/GGP-BD/blob/main/docs/creditos.md" target="_blank" rel="noreferrer">Créditos <ArrowUpRight size={13}/></a></div></footer>
    </main></div>
    {dialog?.type==='account'&&<Account close={close}/>}
    {dialog?.type==='record'&&<RecordDialog card={dialog.card} initialKind={Object.hasOwn(kinds,filters.tipo||'')?filters.tipo as Kind:undefined} visits={data?.visits??[]} approved={approved} close={close} login={publicAccess} changed={refresh}/>}
    {menu&&<button className="mobile-close iconbtn" aria-label="Cerrar menú" onClick={()=>setMenu(false)}><X/></button>}
  </div>
}
