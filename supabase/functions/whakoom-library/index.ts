import { createClient } from 'npm:@supabase/supabase-js@2.120.0'
import { collection, issues, profileHandle } from './whakoom.ts'

const headers = {
  'Access-Control-Allow-Origin': 'https://guillermogarcia137.github.io',
  'Access-Control-Allow-Headers': 'authorization, apikey, x-client-info, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Content-Type': 'application/json',
  'Cache-Control': 'no-store'
}
function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers })
}

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers })
  if (req.method !== 'POST') return json({ error: 'Método no permitido.' }, 405)
  const jwt = req.headers.get('authorization')?.match(/^Bearer (.+)$/i)?.[1]
  if (!jwt) return json({ error: 'Inicia sesión en GGP BD.' }, 401)

  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    { auth: { persistSession: false, autoRefreshToken: false } })
  const { data: { user }, error } = await db.auth.getUser(jwt)
  if (error || !user) return json({ error: 'Sesión no válida.' }, 401)
  const { data: member, error: memberError } = await db.from('miembros').select('activo').eq('usuario_id', user.id).maybeSingle()
  if (memberError) return json({ error: 'No se pudo comprobar el acceso.' }, 503)
  if (!member?.activo || !user.email_confirmed_at) return json({ error: 'Necesitas una cuenta aprobada en GGP BD.' }, 403)

  const body = await req.json().catch(() => null)
  const handle = profileHandle(body?.profile)
  if (!handle) return json({ error: 'Introduce el enlace HTTPS de tu perfil o Comicteca de Whakoom.' }, 400)
  const edition = body?.edition
  if (edition !== undefined && (typeof edition !== 'string' || !/^\d{1,12}$/.test(edition))) {
    return json({ error: 'Edición no válida.' }, 400)
  }
  try {
    return json(edition ? { items: await issues(handle, edition) } : await collection(handle))
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : 'No se pudo consultar Whakoom.' }, 502)
  }
})
