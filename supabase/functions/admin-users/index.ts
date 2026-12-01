import { createClient } from 'npm:@supabase/supabase-js@2.120.0'
const origin = 'https://guillermogarcia137.github.io'
const cors = {'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'authorization, apikey, x-client-info, content-type','Access-Control-Allow-Methods':'POST, OPTIONS','Content-Type':'application/json','Cache-Control':'no-store','Vary':'Origin'}
const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:cors})
Deno.serve(async(req)=>{
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors})
  if(req.method!=='POST')return json({error:'Método no permitido'},405)
  const token=req.headers.get('authorization')?.match(/^Bearer (.+)$/i)?.[1]
  if(!token)return json({error:'Inicia sesión'},401)
  const url=Deno.env.get('SUPABASE_URL'),secret=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if(!url||!secret)return json({error:'Configuración del servidor incompleta'},503)
  const server=createClient(url,secret,{auth:{persistSession:false,autoRefreshToken:false}})
  try{
    const {data:{user},error:authError}=await server.auth.getUser(token)
    if(authError||!user)return json({error:'Sesión no válida'},401)
    if(!user.email_confirmed_at||user.app_metadata?.ggp_admin!==true)return json({error:'Sin permisos de administración'},403)
    const {data:member,error:memberError}=await server.from('miembros').select('activo').eq('usuario_id',user.id).maybeSingle()
    if(memberError||!member?.activo)return json({error:'Sin acceso activo'},403)
    const body=await req.json()
    if(body.action==='list'){
      const page=Number(body.page??1)
      if(!Number.isSafeInteger(page)||page<1||page>10000)return json({error:'Página inválida'},400)
      const {data,error}=await server.auth.admin.listUsers({page,perPage:50})
      if(error)return json({error:'No se pudieron cargar usuarios'},502)
      const ids=data.users.map(u=>u.id)
      const {data:members,error:readError}=ids.length?await server.from('miembros').select('usuario_id,activo').in('usuario_id',ids):{data:[],error:null}
      if(readError)return json({error:'No se pudieron cargar permisos'},502)
      const status=new Map((members??[]).map(m=>[m.usuario_id,m.activo]))
      return json({users:data.users.map(u=>({id:u.id,email:u.email??'',confirmed:!!u.email_confirmed_at,active:status.get(u.id)===true,admin:u.app_metadata?.ggp_admin===true,created:u.created_at})),next:data.users.length===50})
    }
    if(body.action==='invite'){
      const email=typeof body.email==='string'?body.email.trim().toLowerCase():''
      if(email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return json({error:'Correo inválido'},400)
      const {data,error}=await server.auth.admin.inviteUserByEmail(email,{redirectTo:origin+'/ggp-bd/'})
      if(error||!data.user)return json({error:'No se pudo enviar la invitación. Comprueba el correo y la configuración SMTP.'},400)
      const {error:saveError}=await server.from('miembros').upsert({usuario_id:data.user.id,activo:true},{onConflict:'usuario_id'})
      if(saveError)return json({error:'Invitación enviada; falta activar el usuario desde el panel.'},502)
      return json({ok:true})
    }
    if(body.action==='access'){
      if(typeof body.id!=='string'||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(body.id)||typeof body.active!=='boolean')return json({error:'Datos inválidos'},400)
      const {data,error}=await server.auth.admin.getUserById(body.id)
      if(error||!data.user)return json({error:'Usuario no encontrado'},404)
      if(data.user.app_metadata?.ggp_admin===true||body.id===user.id)return json({error:'No se puede modificar un administrador desde aquí'},403)
      const {error:saveError}=await server.from('miembros').upsert({usuario_id:body.id,activo:body.active},{onConflict:'usuario_id'})
      if(saveError)return json({error:'No se pudo guardar el permiso'},502)
      return json({ok:true})
    }
    return json({error:'Acción desconocida'},400)
  }catch{return json({error:'No se pudo completar la operación'},400)}
})
