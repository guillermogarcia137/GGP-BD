import { useEffect, useState } from 'react'
import { LockKeyhole, Mail } from 'lucide-react'
import { db, endpoint, publicKey } from './client'
import { Modal, Problem } from './ui'
export function Account({close}:{close:()=>void}) {
  const [google,setGoogle]=useState(false),[error,setError]=useState(''),[busy,setBusy]=useState(false)
  useEffect(()=>{const controller=new AbortController();fetch(endpoint+'/auth/v1/settings',{headers:{apikey:publicKey},signal:controller.signal})
    .then(r=>r.ok?r.json():null).then(s=>setGoogle(Boolean(s?.external?.google))).catch(()=>{});return()=>controller.abort()},[])
  return <Modal title="Acceder a GGP BD" onClose={()=>{if(!busy)close()}}><div className="invite"><LockKeyhole size={19}/><p>Acceso por invitación. Entra con la cuenta que te ha facilitado el administrador.</p></div>
  <form onSubmit={async e=>{e.preventDefault();const f=new FormData(e.currentTarget);setError('');setBusy(true)
    try {const {error}=await db.auth.signInWithPassword({email:String(f.get('email')).trim(),password:String(f.get('password'))});if(error)setError(error.code==='invalid_credentials'?'Revisa el correo y la contraseña.':'No se ha podido iniciar sesión. Inténtalo de nuevo.');else close()}catch{setError('No se pudo conectar con Supabase.')}finally{setBusy(false)}}}>
    <label>Correo electrónico<input name="email" type="email" autoComplete="username" required/></label>
    <label>Contraseña<input name="password" type="password" autoComplete="current-password" required/></label>
    <Problem text={error}/><button className="primary full" disabled={busy}><Mail size={17}/>{busy?'Entrando…':'Iniciar sesión'}</button>
  </form>{google&&<button className="secondary full" onClick={async()=>{const {error}=await db.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname}});if(error)setError('No se ha podido acceder con Google.')}}>Continuar con Google</button>}</Modal>
}

export function SetPassword({close}:{close:()=>void}){
  const [busy,setBusy]=useState(false),[error,setError]=useState(''),[saved,setSaved]=useState(false)
  return <Modal title="Contraseña" onClose={()=>{if(!busy)close()}}>{saved?<p role="status">Contraseña guardada.</p>:<form onSubmit={async e=>{e.preventDefault();const f=new FormData(e.currentTarget);const password=String(f.get('password'));if(password!==String(f.get('confirm'))){setError('Las contraseñas no coinciden.');return}setBusy(true);setError('');try{const {error}=await db.auth.updateUser({password});if(error)setError(error.message);else setSaved(true)}catch{setError('No se pudo guardar la contraseña.')}finally{setBusy(false)}}}>
    <label>Nueva contraseña<input type="password" name="password" autoComplete="new-password" minLength={12} required/></label>
    <label>Repetir contraseña<input type="password" name="confirm" autoComplete="new-password" minLength={12} required/></label>
    <Problem text={error}/><button className="primary full" disabled={busy}>{busy?'Guardando…':'Guardar contraseña'}</button>
  </form>}</Modal>
}
