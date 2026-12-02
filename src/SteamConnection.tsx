import {useEffect,useState} from 'react'
import {db,endpoint,publicKey} from './client'
import {importId} from './imports'
import {Problem,message} from './ui'

type Game = {id:string;titulo:string;minutos:number}
type Status = {ready:boolean;linked:boolean}
async function steam<T>(action:string, query?:string, signal?:AbortSignal):Promise<T> {
  const {data:{session}}=await db.auth.getSession()
  if(!session)throw Error('Inicia sesión en GGP BD.')
  const response=await fetch(endpoint+'/functions/v1/steam-library',{
    method:'POST',headers:{apikey:publicKey,Authorization:'Bearer '+session.access_token,'Content-Type':'application/json'},
    body:JSON.stringify({action,query}),signal
  })
  const data=await response.json()
  if(!response.ok)throw Error(data.error||'Steam todavía no está disponible.')
  return data
}

export function SteamConnection({owner,approved,refresh}:{owner:string;approved:boolean;refresh:()=>Promise<void>}) {
  const [status,setStatus]=useState<Status>(),[error,setError]=useState(''),[info,setInfo]=useState('')
  const [games,setGames]=useState<Game[]>(),[busy,setBusy]=useState(false)
  const [callback,setCallback]=useState(()=>new URLSearchParams(location.search).has('steam_state')?location.search:'')
  useEffect(()=>{
    if(!approved)return
    const controller=new AbortController()
    void steam<Status>('status',undefined,controller.signal).then(setStatus).catch(e=>{if(!controller.signal.aborted)setError(message(e))})
    return()=>controller.abort()
  },[approved])
  async function run(task:()=>Promise<void>) {
    setBusy(true);setError('');setInfo('')
    try{await task()}catch(e){setError(message(e))}finally{setBusy(false)}
  }
  async function review() {setGames((await steam<{games:Game[]}>('library')).games)}
  function clearCallback(){
    if(callback){history.replaceState(null,'',location.pathname+'#/conexiones');setCallback('')}
  }
  async function addGames(){
    if(!games?.length)return
    const entries=await Promise.all(games.map(async game=>({
      id:await importId(owner,game.id),titulo_manual:game.titulo,tipo_manual:'videojuego',
      estado:'pendiente',formato:'digital',plataforma:'Steam'
    })))
    let added=0
    try{
      for(let offset=0;offset<entries.length;offset+=100){
        const {data,error}=await db.from('biblioteca').upsert(entries.slice(offset,offset+100),
          {onConflict:'id',ignoreDuplicates:true,defaultToNull:false}).select('id')
        if(error)throw error
        added+=data.length
      }
    }finally{await refresh()}
    setInfo(added?added+' juegos nuevos añadidos.':'Tu biblioteca ya incluye estos juegos de Steam.')
  }
  return <div className="source-box">
    <h2>Tu biblioteca de Steam</h2>
    <p>Vincula tu cuenta para traer los juegos que Steam permite consultar. Repite la importación cuando quieras añadir nuevas compras.</p>
    {!approved?<p>Accede con una cuenta aprobada de GGP BD para vincular Steam.</p>:status&&!status.ready?
      <p>La conexión está pendiente de activación en GGP BD.</p>:status?.ready?
      <div className="actions">
        {callback&&<button className="primary" disabled={busy} onClick={()=>void run(async()=>{
          setStatus(await steam<Status>('finish',callback));clearCallback();await review()
        })}>Completar conexión</button>}
        {!status.linked&&!callback&&<button className="primary" disabled={busy} onClick={()=>void run(async()=>{
          const {url}=await steam<{url:string}>('start')
          const target=new URL(url)
          if(target.origin!=='https://steamcommunity.com'||target.pathname!=='/openid/login')throw Error('La dirección de Steam no es válida.')
          location.assign(target)
        })}>Conectar con Steam</button>}
        {callback&&<button className="secondary" disabled={busy} onClick={clearCallback}>Volver</button>}
        {status.linked&&!callback&&<><button className="primary" disabled={busy} onClick={()=>void run(review)}>Consultar mis juegos</button>
        <button className="secondary" disabled={busy} onClick={()=>void run(async()=>{setStatus(await steam<Status>('disconnect'));setGames(undefined)})}>Desvincular Steam</button></>}
      </div>:error?null:<p role="status">Comprobando la conexión…</p>}
    <Problem text={error}/>{(busy||info)&&<p role="status">{busy?'Conectando con Steam…':info}</p>}
    {games&&(games.length?<><p>{games.length} juegos encontrados. Las horas se muestran en la vista previa.</p>
      <button className="secondary" disabled={busy} onClick={()=>void run(addGames)}>Añadir juegos a mi biblioteca</button>
      <div className="import-list">{games.map(game=><article key={game.id}><div><strong>{game.titulo}</strong><small>{game.minutos} min jugados</small></div></article>)}</div></>:<p>Steam no devolvió juegos.</p>)}
  </div>
}
