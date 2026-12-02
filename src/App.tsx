import { useEffect, useRef, useState } from 'react'
import type { User } from '@supabase/supabase-js'
import { Activity, ArrowUpRight, BookOpen, Bookmark, ChevronRight, CloudCheck, Compass, Grid2X2, Heart, House, Layers, List, LoaderCircle, LogIn, LogOut, Menu, Plus, RefreshCw, Search, SlidersHorizontal, Settings2, ShieldCheck, KeyRound, X } from 'lucide-react'
import {Connections} from './Connections'
import {importId} from './imports'
import {Cable} from 'lucide-react'
import { db, editorial,saveEntry } from './client'
import { filterCards, formats, kinds, libraryCards, states, type Card, type Filters, type Kind } from './model'
import { href, navigate, sections, useRoute, type Section } from './navigation'
import { Account, SetPassword } from './Account'
import { AdminPanel } from './AdminPanel'
import { RecordDialog } from './RecordDialog'
import { KindIcon, Problem, Tiles, message } from './ui'
import { useLibrary } from './useLibrary'
import { downloadLibrary } from './exportLibrary'
import {applyPalette,paletteGroups,palettes3d} from './palettes'
const navIcons={inicio:House,explorar:Compass,biblioteca:BookOpen,favoritos:Heart,actividad:Activity,conexiones:Cable}
const plural:Record<Kind,string>={libro:'Libros',comic:'Cómics',manga:'Manga',anime:'Anime',serie:'Series',pelicula:'Películas',videojuego:'Videojuegos',musica:'Música',carta:'Cartas',lego:'LEGO'}
const homeKinds=Object.keys(kinds) as Kind[]
const themes={indigo:'Índigo',navy:'Azul noche',graphite:'Grafito',light:'Claro',oled:'OLED',violet:'Violeta',ocean:'Océano',forest:'Bosque',burgundy:'Burdeos',amber:'Ámbar',slate:'Pizarra',sand:'Arena',ice:'Hielo',lavender:'Lavanda',midnight:'Medianoche',mocha:'Moca',nord:'Nórdico',rose:'Rosa',paper:'Papel',mint:'Menta',system:'Sistema'} as const
type Theme=keyof typeof themes
function initialTheme(){
  const fallback='pv-navy-sans'
  try{const id=localStorage.getItem('ggp-bd-theme');return id&&(Object.hasOwn(themes,id)||palettes3d.has(id))?id:fallback}catch{return fallback}
}
type Density='compact'|'normal'|'large'
type CoverFit='contain'|'cover'
function preference<T extends string>(key:string,values:readonly T[],fallback:T):T{try{const value=localStorage.getItem(key);return values.includes(value as T)?value as T:fallback}catch{return fallback}}
function storePreference(key:string,value:string){try{localStorage.setItem(key,value)}catch{}}
type Dialog={type:'record';card?:Card}|{type:'account'}|{type:'admin'}|{type:'password'}|null

export default function App({user}:{user:User|null}){
  const {page,filters}=useRoute(),{data,status,error,syncing,last,refresh}=useLibrary(user?.id)
  const [dialog,setDialog]=useState<Dialog>(null),[menu,setMenu]=useState(false),[advanced,setAdvanced]=useState(false),[list,setList]=useState(()=>preference('ggp-bd-view',['grid','list'],'grid')==='list'),[density,setDensity]=useState<Density>(()=>preference('ggp-bd-density',['compact','normal','large'],'normal')),[coverFit,setCoverFit]=useState<CoverFit>(()=>preference('ggp-bd-cover-fit',['contain','cover'],'contain')),[theme,setTheme]=useState(initialTheme),[themeOpen,setThemeOpen]=useState(false),[accountError,setAccountError]=useState('')
  const search=useRef<HTMLInputElement>(null)
  const approved=status==='ready',home=page==='inicio',privatePage=['biblioteca','favoritos','actividad'].includes(page)
  const entries=data?libraryCards(data.entries,data.works):[]
  const catalog=approved&&data?data.works.map(work=>entries.find(c=>c.id===work.id)??work):editorial
  const byCover=new Map(catalog.map(c=>[c.cover,c]))
  const ordered=[...editorial.map(w=>byCover.get(w.cover)).filter((w):w is Card=>Boolean(w)),...catalog.filter(c=>!editorial.some(w=>w.cover===c.cover))]
  const onOpen=(card:Card)=>setDialog({type:'record',card})
  const activeFilters=Object.entries(filters).some(([k,v])=>k!=='orden'&&Boolean(v))
  const activeCount=Object.entries(filters).filter(([k,v])=>!['orden','q','tipo'].includes(k)&&v).length
  const filtered=filterCards(privatePage?entries:ordered,{...filters,...(page==='favoritos'?{favoritos:'1'}:{})})
  const update=(patch:Filters,replace=false)=>navigate(home?'explorar':page,{...filters,...patch},replace)
  const publicAccess=()=>{setDialog(null);if(!user)setDialog({type:'account'});else navigate('biblioteca')}
  const close=()=>setDialog(null)
  useEffect(()=>{setMenu(false);setThemeOpen(false);window.scrollTo(0,0)},[page])
  useEffect(()=>{const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){setMenu(false);setThemeOpen(false)}if(e.key==='/'&&!dialog&&!['INPUT','TEXTAREA','SELECT'].includes((e.target as HTMLElement)?.tagName)){e.preventDefault();search.current?.focus()}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[dialog])
  useEffect(()=>{if(status==='pending')setDialog(null)},[status])
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const root = document.documentElement
    const favicon = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
    const themeColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
    const emblem = new Image()

    const updateFavicon = () => {
      if (!favicon || !emblem.naturalWidth) return
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = 64
      const context = canvas.getContext('2d')
      if (!context) return
      context.drawImage(emblem, 0, 0, 64, 64)
      context.globalCompositeOperation = 'source-in'
      context.fillStyle = getComputedStyle(root).getPropertyValue('--accent').trim()
      context.fillRect(0, 0, 64, 64)
      favicon.href = canvas.toDataURL('image/png')
    }
    const apply = () => {
      const resolved = theme === 'system' ? (media.matches ? 'graphite' : 'light') : theme
      applyPalette(root, resolved)
      if (themeColor) themeColor.content = getComputedStyle(root).getPropertyValue('--bg').trim()
      updateFavicon()
    }
    emblem.onload = updateFavicon
    emblem.src = './icons8-rebel-480.png'
    apply()
    media.addEventListener('change', apply)
    storePreference('ggp-bd-theme', theme)
    return () => {
      emblem.onload = null
      media.removeEventListener('change', apply)
    }
  }, [theme])
  useEffect(()=>{storePreference('ggp-bd-view',list?'list':'grid');storePreference('ggp-bd-density',density);storePreference('ggp-bd-cover-fit',coverFit)},[list,density,coverFit])
  const add=()=>{if(approved)setDialog({type:'record'});else publicAccess()}
  const inCourse=entries.filter(c=>c.entry?.estado==='en_curso')
  return <div className="shell" data-density={density} data-cover-fit={coverFit}>
    <header className="masthead">
      <div className="mast-inner">
        {/* Icono de Icons8 copiado de https://guillermogarcia137.github.io/img/icons8-rebel-480.png */}
        <a className="brand" href={href('inicio')}><span className="brand-icon" aria-hidden="true"/><span>GGP <em>BD</em></span></a>
        <nav className={menu?'main-nav expanded':'main-nav'} aria-label="Navegación principal">{(Object.keys(sections) as Section[]).map(k=>{const Icon=navIcons[k];return <a key={k} href={href(k)} onClick={()=>setMenu(false)} aria-current={page===k?'page':undefined} className={'navitem '+(page===k?'selected':'')}><Icon size={16}/><span>{sections[k]}</span></a>})}</nav>
        <div className="mast-actions">
          <div className="theme-control"><button className="iconbtn theme-trigger" aria-label="Elegir tema" aria-expanded={themeOpen} onClick={()=>setThemeOpen(v=>!v)}><Settings2 size={19}/></button>{themeOpen&&<div className="theme-menu"><div className="appearance-head"><strong>Apariencia</strong><button className="iconbtn" aria-label="Cerrar apariencia" onClick={()=>setThemeOpen(false)}><X size={17}/></button></div><div className="appearance-settings"><label>Tema<select value={theme} onChange={e=>setTheme(e.target.value)}>
            <option value="system">Sistema</option>
            {[...paletteGroups].map(([group,palettes])=><optgroup key={group} label={group}>{palettes.map(palette=><option key={palette.id} value={palette.id}>{palette.label}</option>)}</optgroup>)}
            <optgroup label="GGP BD">{(Object.keys(themes) as Theme[]).filter(t=>t!=='system').map(t=><option key={t} value={t}>{themes[t]}</option>)}</optgroup>
          </select></label><label>Tamaño de portadas<select value={density} onChange={e=>setDensity(e.target.value as Density)}><option value="compact">Pequeño</option><option value="normal">Mediano</option><option value="large">Grande</option></select></label><label>Imagen<select value={coverFit} onChange={e=>setCoverFit(e.target.value as CoverFit)}><option value="contain">Completa</option><option value="cover">Rellenar</option></select></label><label>Vista<select value={list?'list':'grid'} onChange={e=>setList(e.target.value==='list')}><option value="grid">Cuadrícula</option><option value="list">Lista</option></select></label></div></div>}</div>
          {user&&<button className="iconbtn" aria-label="Cerrar sesión" onClick={async()=>{const {error}=await db.auth.signOut({scope:'local'});if(error)setAccountError(message(error))}}><LogOut size={18}/></button>}
          <button className="top-action" onClick={user?add:()=>setDialog({type:'account'})}>{user?<Plus size={16}/>:<LogIn size={16}/>}<span>{user?'Añadir':'Acceder'}</span></button>
          <button className="iconbtn menubtn" aria-label={menu?'Cerrar navegación':'Abrir navegación'} aria-expanded={menu} onClick={()=>setMenu(v=>!v)}>{menu?<X size={21}/>:<Menu size={21}/>}</button>
        </div>
      </div>
    </header>
    <div className="workspace">
      <div className="collection-bar"><label className="top-search"><Search size={17}/><input ref={search} type="search" aria-label="Buscar obras" placeholder="Buscar por título, autor o set…" value={filters.q||''} onChange={e=>navigate(privatePage&&page!=='actividad'?page:'explorar',{...(page==='actividad'?{}:filters),q:e.target.value},true)}/><kbd>/</kbd></label></div>
    <main id="contenido"><Problem text={error||accountError}/>{error&&user&&<button className="secondary" onClick={refresh}>Reintentar sincronización</button>}
    {home&&<>
      <div className="page-title"><div><h1>Inicio</h1></div>{approved&&user&&<button className="sync-label" onClick={refresh} title="Actualizar ahora"><CloudCheck size={16}/> {syncing?'Actualizando…':'Sincronizar'}</button>}</div>
      {inCourse.length>0&&<section><div className="section-head"><h2>En curso</h2><a href={href('biblioteca',{estado:'en_curso'})}>Ver todo <ChevronRight size={15}/></a></div><Tiles cards={inCourse.slice(0,5)} onOpen={onOpen} list={list}/></section>}
      <section><div className="section-head"><h2>Catálogo</h2><a href={href('explorar')}>Ver todo <ChevronRight size={15}/></a></div>
        <div className="chips homechips"><a className="chip on" href={href('explorar')}><Layers size={15}/>Todas</a>{homeKinds.map(k=><a className="chip" href={href('explorar',{tipo:k})} key={k}><KindIcon kind={k}/>{plural[k]}</a>)}</div>
        <Tiles cards={ordered} onOpen={onOpen} list={list}/></section></>}
     {page==='conexiones'&&<Connections approved={approved&&!!user} refresh={refresh} owner={user?.id??'device'} savedIds={new Set(entries.map(c=>c.entry!.id))} save={async c=>{
       if(!approved)throw Error('Tu biblioteca aún no está disponible.')
       await saveEntry({id:await importId(user?.id??'device',c.id),titulo_manual:c.titulo,tipo_manual:c.tipo,creador_manual:c.autor||null,portada_manual:c.cover||null,estado:c.estado,formato:null,favorito:false,porcentaje:null,notas:null,progreso:null,plataforma:null},undefined,!user)
       await refresh()
     }}/>}
    {!home&&page!=='conexiones'&&<><div className="page-title"><div><h1>{sections[page]}</h1></div>{approved&&privatePage&&<button className="secondary" onClick={refresh} disabled={syncing}><RefreshCw size={15}/>{syncing?'Actualizando…':'Actualizar'}</button>}</div>
    {approved&&data&&(page==='biblioteca'||page==='actividad')&&<div className="actions" role="group" aria-label="Exportar biblioteca" style={{marginBottom:16}}><button className="secondary" onClick={()=>{try{downloadLibrary(data,'json')}catch(e){setAccountError(message(e))}}}>Descargar copia JSON</button><button className="secondary" onClick={()=>{try{downloadLibrary(data,'csv')}catch(e){setAccountError(message(e))}}}>Exportar CSV</button></div>}
    {privatePage&&!approved?<div className="empty"><div className="empty-icon">{status==='loading'?<LoaderCircle/>:<Bookmark/>}</div><h2>{status==='loading'?'Cargando biblioteca…':status==='pending'?'Cuenta pendiente de aprobación':status==='error'?'No se pudo cargar tu biblioteca':'Inicia sesión'}</h2>{status==='pending'&&<p>Falta la aprobación del administrador.</p>}{status!=='loading'&&<button className="primary" onClick={user?refresh:()=>setDialog({type:'account'})}>{user?'Comprobar acceso':'Acceder a mi cuenta'}</button>}</div>:
    page==='actividad'?<section><div className="stats"><div><strong>{entries.length}</strong><span>Obras guardadas</span></div><div><strong>{data?.visits.length||0}</strong><span>Sesiones</span></div><div><strong>{data?.visits.reduce((n,s)=>n+s.minutos,0)||0}</strong><span>Minutos registrados</span></div></div><div className="section-head"><h2>Sesiones recientes</h2></div>{!data?.visits.length?<p className="empty">Abre una ficha de tu biblioteca y pulsa «Registrar sesión».</p>:<div className="timeline">{data.visits.map(v=>{const item=entries.find(c=>c.entry?.id===v.biblioteca_id);return <button key={v.id} onClick={()=>item&&onOpen(item)}><Activity size={18}/><span><b>{item?.titulo||'Obra'}</b><small>{new Date(v.fecha).toLocaleString('es-ES')}{v.detalle&&' · '+v.detalle}</small></span><strong>{v.minutos} min</strong></button>})}</div>}</section>:
    <section><div className="chips shelfchips"><button className={'chip '+(!filters.tipo?'on':'')} onClick={()=>update({tipo:''})}><Layers size={15}/>Todas</button>{(Object.keys(kinds) as Kind[]).map(k=><button className={'chip '+(filters.tipo===k?'on':'')} aria-pressed={filters.tipo===k} key={k} onClick={()=>update({tipo:k})}><KindIcon kind={k}/>{plural[k]}</button>)}</div>
      <div className="tools"><span>{filtered.length} {filtered.length===1?'obra':'obras'}</span><div><button className={'secondary '+(advanced?'on':'')} aria-expanded={advanced} onClick={()=>setAdvanced(!advanced)}><SlidersHorizontal size={15}/>Filtros{activeCount>0&&' ('+activeCount+')'}</button><div className="view-switch"><button aria-label="Vista de cuadrícula" aria-pressed={!list} onClick={()=>setList(false)}><Grid2X2 size={16}/></button><button aria-label="Vista de lista" aria-pressed={list} onClick={()=>setList(true)}><List size={17}/></button></div></div></div>
      {advanced&&<div className="filterbox"><label>Orden<select value={filters.orden||''} onChange={e=>update({orden:e.target.value})}><option value="">Predeterminado</option><option value="titulo">Título A–Z</option><option value="anio">Año más reciente</option>{privatePage&&<><option value="reciente">Añadidos recientemente</option><option value="avance">Mayor progreso</option></>}</select></label>
      {privatePage&&<><label>Estado<select value={filters.estado||''} onChange={e=>update({estado:e.target.value})}><option value="">Cualquier estado</option>{Object.entries(states).map(([v,n])=><option key={v} value={v}>{n}</option>)}</select></label>
      <label>Formato<select value={filters.formato||''} onChange={e=>update({formato:e.target.value})}><option value="">Cualquier formato</option>{Object.entries(formats).map(([v,n])=><option key={v} value={v}>{n}</option>)}</select></label>
      <label>Plataforma<select value={filters.plataforma||''} onChange={e=>update({plataforma:e.target.value})}><option value="">Todas</option>{Array.from(new Set(entries.map(c=>c.entry?.plataforma).filter(Boolean))).map(s=><option key={s}>{s}</option>)}</select></label>
      {page!=='favoritos'&&<label className="check"><input type="checkbox" checked={!!filters.favoritos} onChange={e=>update({favoritos:e.target.checked?'1':''})}/>Solo favoritos</label>}</>}
      <button className="textbtn" onClick={()=>navigate(page)}>Limpiar filtros</button></div>}
      {filtered.length?<Tiles cards={filtered} onOpen={onOpen} list={list}/>:<div className="empty"><div className="empty-icon"><Search/></div><h2>{activeFilters?'No hay coincidencias':page==='favoritos'?'Aún no tienes favoritos':'Sin obras en esta vista'}</h2>{activeFilters?<button className="secondary" onClick={()=>navigate(page)}>Limpiar filtros</button>:<a className="secondary" href={href('explorar')}>Explorar catálogo</a>}</div>}
      {page==='biblioteca'&&<button className="secondary add-manual" onClick={add}><Plus size={16}/>Añadir obra manual</button>}</section>}</>}
      <footer className="site-footer"><div className="footer-brand"><strong>GGP BD</strong>{!user&&<small>Guardado en este dispositivo</small>}{approved&&user&&last&&<small>Sincronizado · {last.toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'})}</small>}</div><div className="footer-links" aria-label="Enlaces y cuenta">
        {approved&&user?.app_metadata?.ggp_admin===true&&<button onClick={()=>setDialog({type:'admin'})}><ShieldCheck size={14}/>Administración</button>}
        {user&&<button onClick={()=>setDialog({type:'password'})}><KeyRound size={14}/>Cambiar contraseña</button>}
        <a href="https://app.notion.com/p/42995e370a7981fc8a5ac63846360fa9" target="_blank" rel="noreferrer">Documentación <ArrowUpRight size={13}/></a>
        <a href="https://guillermogarcia137.github.io/" target="_blank" rel="noreferrer">Mi web <ArrowUpRight size={13}/></a>
        <a href="https://github.com/guillermogarcia137/GGP-BD" target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={13}/></a>
        <a href="https://github.com/guillermogarcia137/GGP-BD/blob/main/docs/creditos.md" target="_blank" rel="noreferrer">Créditos</a>
      </div></footer>
    </main></div>
    {dialog?.type==='account'&&<Account close={close}/>}
    {dialog?.type==='password'&&user&&<SetPassword close={close}/>}
    {dialog?.type==='admin'&&approved&&user?.app_metadata?.ggp_admin===true&&<AdminPanel close={close}/>}
    {dialog?.type==='record'&&<RecordDialog device={!user} card={dialog.card} initialKind={Object.hasOwn(kinds,filters.tipo||'')?filters.tipo as Kind:undefined} visits={data?.visits??[]} approved={approved} close={close} login={publicAccess} changed={refresh}/>}
  </div>
}
