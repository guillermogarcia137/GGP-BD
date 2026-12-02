import {createClient} from 'npm:@supabase/supabase-js@2.120.0'
import {origin, signInUrl, steamGames, verifyAssertion} from './steam.ts'

const headers = {
  'Access-Control-Allow-Origin':origin, 'Access-Control-Allow-Headers':'authorization, apikey, x-client-info, content-type',
  'Access-Control-Allow-Methods':'POST, OPTIONS', 'Content-Type':'application/json', 'Cache-Control':'no-store', Vary:'Origin'
}
const json = (body:unknown,status=200) => new Response(JSON.stringify(body),{status,headers})

Deno.serve(async req=>{
  if (req.method==='OPTIONS') return new Response(null,{status:204,headers})
  if (req.method!=='POST') return json({error:'Método no permitido.'},405)
  const jwt = req.headers.get('authorization')?.match(/^Bearer (.+)$/i)?.[1]
  if (!jwt) return json({error:'Inicia sesión en GGP BD.'},401)
  const url = Deno.env.get('SUPABASE_URL'), key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if (!url || !key) return json({error:'El servidor no está configurado.'},503)
  const admin = createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}})
  const {data:{user},error:authError} = await admin.auth.getUser(jwt)
  if (authError || !user) return json({error:'Sesión no válida.'},401)
  const {data:member,error:memberError} = await admin.from('miembros').select('activo').eq('usuario_id',user.id).maybeSingle()
  if (memberError) return json({error:'No se pudo verificar el acceso.'},502)
  if (!member?.activo || !user.email_confirmed_at) return json({error:'Necesitas una cuenta aprobada en GGP BD.'},403)
  const body = await req.json().catch(()=>null)
  const steamKey = Deno.env.get('STEAM_WEB_API_KEY')
  const links = admin.from('conexiones_steam')
  const {data:link,error:readError} = await links.select('steam_id,estado_oauth,expira_en').eq('usuario_id',user.id).maybeSingle()
  if (readError) return json({error:'No se pudo consultar la conexión de Steam.'},502)
  if (body?.action==='status') return json({ready:Boolean(steamKey),linked:Boolean(link?.steam_id)})
  if (body?.action==='disconnect') {
    const {error} = await links.delete().eq('usuario_id',user.id)
    return error?json({error:'No se pudo desvincular Steam.'},502):json({linked:false,ready:Boolean(steamKey)})
  }
  if (!steamKey) return json({error:'Falta activar la clave de Steam en GGP BD.'},503)
  if (body?.action==='start') {
    const state = crypto.randomUUID()
    const {error} = await links.upsert({usuario_id:user.id,estado_oauth:state,expira_en:new Date(Date.now()+600_000).toISOString()})
    return error?json({error:'No se pudo preparar el acceso a Steam.'},502):json({url:signInUrl(state)})
  }
  if (body?.action==='finish') {
    if (!link?.estado_oauth || !link.expira_en || Date.parse(link.expira_en)<=Date.now() ||
        typeof body.query!=='string' || body.query.length>12000 ||
        new URLSearchParams(body.query).get('steam_state')!==link.estado_oauth) {
      return json({error:'La conexión ha caducado. Vuelve a conectar con Steam.'},400)
    }
    let id:string
    try {id=await verifyAssertion(body.query,link.estado_oauth)} catch {
      return json({error:'Steam no pudo verificar la conexión. Inicia el enlace de nuevo.'},400)
    }
    const {data,error} = await links.update({steam_id:id,estado_oauth:null,expira_en:null})
      .eq('usuario_id',user.id).eq('estado_oauth',link.estado_oauth).gt('expira_en',new Date().toISOString()).select('steam_id').maybeSingle()
    return error||!data?json({error:'El enlace ha caducado o ya se usó.'},409):json({linked:true,ready:true})
  }
  if (body?.action==='library' && link?.steam_id) {
    const params = new URLSearchParams({steamid:link.steam_id,include_appinfo:'1',include_played_free_games:'1'})
    try {
      const result = await fetch('https://api.steampowered.com/IPlayerService/GetOwnedGames/v1/?'+params,
        {headers:{'x-webapi-key':steamKey},redirect:'error',signal:AbortSignal.timeout(10000)})
      if (!result.ok) return json({error:'Steam no pudo devolver los juegos.'},502)
      const payload = await result.json()
      try{return json({games:steamGames(payload)})}catch(e){return json({error:(e as Error).message},422)}
    } catch {return json({error:'No se pudo conectar con Steam.'},502)}
  }
  return json({error:'Conecta primero tu cuenta de Steam.'},400)
})
