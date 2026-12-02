import { useState, type FormEvent } from 'react'
import { BookmarkPlus, Check, Clock3, Heart, Pencil, Trash2 } from 'lucide-react'
import { addVisit, removeEntry, saveEntry, type EntryInput } from './client'
import { formats, imageUrl, kinds, states, type Card, type Format, type Kind, type Status, type Visit } from './model'
import { Cover, KindIcon, Modal, Problem, message } from './ui'
type Props = { device:boolean; card?: Card; visits: Visit[]; approved: boolean; initialKind?: Kind; close:()=>void; login:()=>void; changed:()=>Promise<void> }
export function RecordDialog({device,card,visits,approved,initialKind,close,login,changed}:Props) {
  const entry=card?.entry, manual=!card || (!!entry && !entry.obra_id)
  const [mode,setMode]=useState<'view'|'edit'|'delete'|'visit'>(card?'view':'edit')
  const [kind,setKind]=useState<Kind>(card?.tipo ?? initialKind ?? 'libro')
  const [busy,setBusy]=useState(false),[error,setError]=useState('')
  const [visitId]=useState(()=>crypto.randomUUID())
  const recent=visits.filter(v=>v.biblioteca_id===entry?.id)
  const run=async(action:()=>Promise<void>)=>{if(busy)return;setBusy(true);setError('');try{await action();await changed();close()}catch(e){setError(message(e))}finally{setBusy(false)}}
  const submit=(e:FormEvent<HTMLFormElement>)=>{
    e.preventDefault();const f=new FormData(e.currentTarget)
    const val=(name:string)=>String(f.get(name)??'').trim() || null
    if(manual && !val('titulo')){setError('Escribe un título.');return}
    if(manual && val('cover') && !imageUrl(val('cover'))){setError('Usa un enlace HTTPS válido para la portada.');return}
    const input:EntryInput={estado:val('estado') as Status,formato:val('formato') as Format|null,favorito:f.has('favorito'),
      progreso:val('progreso'),porcentaje:val('porcentaje')===null?null:Number(val('porcentaje')),notas:val('notas'),plataforma:val('plataforma')}
    if(manual)Object.assign(input,{titulo_manual:val('titulo'),tipo_manual:kind,creador_manual:val('autor'),portada_manual:val('cover'),numero_set_manual:kind==='lego'?val('numero'):null})
    else input.obra_id=card!.id
    void run(()=>saveEntry(input,entry,device))
  }
  const title=mode==='delete'?'Eliminar de mi biblioteca':mode==='visit'?'Registrar sesión':mode==='edit'?(entry?'Editar ficha':manual?'Añadir obra manual':'Añadir a mi biblioteca'):'Ficha de la obra'
  return <Modal title={title} onClose={()=>{if(!busy)close()}}>
    {card&&<div className="record-summary"><div className="record-image"><Cover card={card}/></div><div><span className={'kind k-'+card.tipo}><KindIcon kind={card.tipo}/>{kinds[card.tipo]}</span><h2>{card.titulo}</h2><p>{[card.autor,card.anio].filter(Boolean).join(' · ')}</p>{card.numero_set&&<p>Set {card.numero_set}</p>}</div></div>}
    {mode==='view'&&<>{entry&&<div className="sheet-data"><dl><div><dt>Estado</dt><dd>{states[entry.estado]}</dd></div>{entry.formato&&<div><dt>Formato</dt><dd>{formats[entry.formato]}</dd></div>}{entry.plataforma&&<div><dt>Plataforma</dt><dd>{entry.plataforma}</dd></div>}{entry.favorito&&<div><dt>Favorito</dt><dd><Heart size={16}/> Sí</dd></div>}</dl>
      {(entry.progreso||entry.porcentaje!=null)&&<p><b>{card?.tipo==='lego'?'Montaje':'Progreso'}</b> · {[entry.progreso,entry.porcentaje==null?null:entry.porcentaje+' %'].filter(Boolean).join(' · ')}</p>}
      {entry.porcentaje!=null&&<progress value={entry.porcentaje} max="100" aria-label="Progreso"/>}{entry.notas&&<p className="notes">{entry.notas}</p>}
      {recent.length>0&&<p><Clock3 size={15}/> {recent.length} sesiones · {recent.reduce((n,s)=>n+s.minutos,0)} min</p>}</div>}
      <div className="actions"><button className="primary" onClick={()=>approved?setMode('edit'):login()}>{entry?<Pencil size={16}/>:<BookmarkPlus size={17}/>}
        {entry?'Editar ficha':approved?'Añadir a mi biblioteca':'Acceder para guardar'}</button>{entry&&<><button className="secondary" onClick={()=>setMode('visit')}><Clock3 size={16}/>Registrar sesión</button><button className="iconbtn danger" aria-label="Eliminar de mi biblioteca" onClick={()=>setMode('delete')}><Trash2 size={17}/></button></>}</div></>}
    {mode==='edit'&&<form onSubmit={submit}>
      {manual&&<><label>Título<input name="titulo" required maxLength={250} defaultValue={card?.titulo}/></label>
        <div className="formrow"><label>Categoría<select value={kind} onChange={e=>setKind(e.target.value as Kind)}>{Object.entries(kinds).map(([v,n])=><option key={v} value={v}>{n}</option>)}</select></label>
        {kind==='lego'?<label>Número de set<input name="numero" placeholder="21309" pattern="[0-9]{1,10}(-[0-9]{1,3})?" defaultValue={card?.numero_set??''}/></label>:null}</div>
        <label>{kind==='lego'?'Diseñador o fabricante':'Autor o creador'}<input name="autor" maxLength={200} defaultValue={card?.autor}/></label>
        <label>Enlace a la portada<input name="cover" type="url" maxLength={2048} placeholder="https://…" defaultValue={card?.cover}/></label></>}
      <div className="formrow"><label>Estado<select name="estado" defaultValue={entry?.estado??'pendiente'}>{Object.entries(states).map(([v,n])=><option value={v} key={v}>{n}</option>)}</select></label>
        <label>Formato<select name="formato" defaultValue={entry?.formato??(kind==='lego'?'fisico':'')}><option value="">Sin especificar</option>{Object.entries(formats).map(([v,n])=><option value={v} key={v}>{n}</option>)}</select></label></div>
      <label>Plataforma<input name="plataforma" maxLength={100} defaultValue={entry?.plataforma??''}/></label>
      <div className="formrow"><label>{kind==='lego'?'Paso del montaje':'Punto de progreso'}<input name="progreso" placeholder={kind==='lego'?'Bolsa 3, paso 42':'Capítulo, episodio…'} defaultValue={entry?.progreso??''}/></label>
        <label>{kind==='lego'?'Montado (%)':'Avance (%)'}<input type="number" min="0" max="100" step="1" name="porcentaje" defaultValue={entry?.porcentaje??''}/></label></div>
      <label>Notas privadas<textarea name="notas" rows={2} defaultValue={entry?.notas??''}/></label>
      <label className="check"><input type="checkbox" name="favorito" defaultChecked={entry?.favorito}/> Marcar como favorito</label>
      <Problem text={error}/><button className="primary full" disabled={busy}><Check size={17}/>{busy?'Guardando…':'Guardar en mi biblioteca'}</button></form>}
    {mode==='delete'&&<><p>Se eliminarán esta ficha privada y sus {recent.length} sesiones. Esta acción es permanente.</p><Problem text={error}/><div className="actions"><button className="secondary" disabled={busy} onClick={()=>setMode('view')}>Cancelar</button><button className="destructive" disabled={busy} onClick={()=>run(()=>removeEntry(entry!,device))}>Eliminar ficha</button></div></>}
    {mode==='visit'&&<form onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);void run(()=>addVisit(visitId,entry!,Number(f.get('minutos')),String(f.get('detalle')??''),device))}}>
      <label>Duración en minutos<input name="minutos" type="number" min="1" max="1440" step="1" required/></label><label>Detalle de la sesión<textarea name="detalle" rows={2}/></label>
      <Problem text={error}/><button className="primary" disabled={busy}><Check size={17}/>Guardar sesión</button></form>}
  </Modal>
}
