import { useEffect, useState } from 'react'
import { RefreshCw, UserPlus } from 'lucide-react'
import { db } from './client'
import { Modal, Problem } from './ui'
type Member={id:string;email:string;confirmed:boolean;active:boolean;admin:boolean;created:string}
type Reply={users?:Member[];next?:boolean;ok?:boolean;error?:string}
async function request(body:Record<string,unknown>):Promise<Reply>{
  const {data,error}=await db.functions.invoke('admin-users',{body})
  if(error){
    const response=(error as {context?:Response}).context
    if(response){const detail=await response.json().catch(()=>null);if(detail?.error)throw Error(detail.error)}
    throw Error('No se pudo acceder al servidor de administración.')
  }
  if(data?.error)throw Error(data.error)
  return data as Reply
}
export function AdminPanel({close}:{close:()=>void}){
  const [users,setUsers]=useState<Member[]>([]),[page,setPage]=useState(1),[next,setNext]=useState(false),[query,setQuery]=useState(''),[email,setEmail]=useState(''),[busy,setBusy]=useState(true),[error,setError]=useState(''),[notice,setNotice]=useState('')
  const load=async(p:number)=>{const data=await request({action:'list',page:p});setUsers(data.users??[]);setNext(!!data.next);setPage(p)}
  const run=async(action:()=>Promise<void>)=>{setBusy(true);setError('');setNotice('');try{await action()}catch(e){setError(e instanceof Error?e.message:'Error de conexión')}finally{setBusy(false)}}
  useEffect(()=>{void run(()=>load(1))},[])
  return <Modal title="Administración · Usuarios" onClose={close}>
    <form className="admin-invite" onSubmit={e=>{e.preventDefault();void run(async()=>{await request({action:'invite',email});setEmail('');await load(1);setNotice('Invitación enviada')})}}>
      <label>Nuevo usuario<input type="email" placeholder="correo@ejemplo.com" value={email} onChange={e=>setEmail(e.target.value)} required maxLength={254}/></label>
      <button className="primary" disabled={busy}><UserPlus size={16}/>Invitar</button>
    </form>
    <div className="admin-toolbar"><input aria-label="Buscar en esta página" type="search" placeholder="Buscar correo" value={query} onChange={e=>setQuery(e.target.value)}/><button className="iconbtn" aria-label="Actualizar usuarios" disabled={busy} onClick={()=>void run(()=>load(page))}><RefreshCw size={17}/></button></div>
    <Problem text={error}/>{notice&&<p role="status">{notice}</p>}
    <div className="admin-users" aria-busy={busy}>{users.filter(u=>u.email.toLowerCase().includes(query.toLowerCase())).map(u=><div className="admin-user" key={u.id}><div><strong>{u.email||u.id}</strong><small>{u.admin?'Administrador':u.active?'Activo':'Sin acceso'} · {u.confirmed?'Verificado':'Pendiente de verificar'}</small></div>{!u.admin&&<button className="secondary" disabled={busy} onClick={()=>void run(async()=>{await request({action:'access',id:u.id,active:!u.active});await load(page)})}>{u.active?'Desactivar':'Activar'}</button>}</div>)}</div>
    <div className="admin-toolbar"><button className="secondary" disabled={busy||page===1} onClick={()=>void run(()=>load(page-1))}>Anterior</button><small>Página {page}</small><button className="secondary" disabled={busy||!next} onClick={()=>void run(()=>load(page+1))}>Siguiente</button></div>
  </Modal>
}
