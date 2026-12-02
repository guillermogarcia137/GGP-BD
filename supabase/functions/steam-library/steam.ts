const ns = 'http://specs.openid.net/auth/2.0'
const selectIdentifier = ns + '/identifier_select'
const endpoint = 'https://steamcommunity.com/openid/login'
export const app = 'https://guillermogarcia137.github.io/ggp-bd/'
export const origin = new URL(app).origin
const callback = (state:string) => app + '?steam_state=' + encodeURIComponent(state)

export function signInUrl(state:string) {
  const request = new URLSearchParams({
    'openid.ns':ns, 'openid.mode':'checkid_setup', 'openid.realm':origin,
    'openid.return_to':callback(state), 'openid.identity':selectIdentifier,
    'openid.claimed_id':selectIdentifier
  })
  return endpoint + '?' + request
}

export function readAssertion(query:string, state:string, now=Date.now()) {
  const received = new URLSearchParams(query)
  const fields = new URLSearchParams()
  for (const [name,value] of received) {
    if (!name.startsWith('openid.')) continue
    if (fields.has(name)) throw Error('Respuesta duplicada de Steam.')
    fields.set(name,value)
  }
  const claimed = fields.get('openid.claimed_id')
  const id = /^https?:\/\/steamcommunity\.com\/openid\/id\/([0-9]{17})$/.exec(claimed ?? '')?.[1]
  const signed = fields.get('openid.signed')?.split(',') ?? []
  const nonce = fields.get('openid.response_nonce') ?? ''
  const timestamp = Date.parse(nonce.slice(0,20))
  if (!id || fields.get('openid.identity') !== claimed ||
      fields.get('openid.ns') !== ns || fields.get('openid.mode') !== 'id_res' ||
      fields.get('openid.op_endpoint') !== endpoint ||
      fields.get('openid.return_to') !== callback(state) ||
      !['op_endpoint','claimed_id','identity','return_to','response_nonce','assoc_handle'].every(key=>signed.includes(key)) ||
      !Number.isFinite(timestamp) || now-timestamp > 600_000 || timestamp-now > 60_000) {
    throw Error('La respuesta de Steam no es válida o ha caducado.')
  }
  fields.set('openid.mode','check_authentication')
  return {id,fields}
}

export async function verifyAssertion(query:string, state:string) {
  const {id,fields} = readAssertion(query,state)
  const response = await fetch(endpoint,{method:'POST',body:fields,redirect:'error',signal:AbortSignal.timeout(8000)})
  if (!response.ok || !(await response.text()).split(/\r?\n/).includes('is_valid:true')) {
    throw Error('Steam no pudo confirmar el inicio de sesión.')
  }
  return id
}

export function steamGames(payload:unknown) {
  const data = (payload as {response?:{games?:unknown[];game_count?:number}})?.response
  if (data?.game_count===0) return []
  if (!Array.isArray(data?.games)) throw Error('Steam no devuelve la biblioteca. Revisa la visibilidad de los detalles de tus juegos.')
  return data.games.flatMap(value=>{
    const game = value as {appid:number;name?:string;playtime_forever?:number} | null
    if (!game || !Number.isSafeInteger(game.appid) || game.appid<1) return []
    return [{id:'steam:'+game.appid,titulo:Array.from(typeof game.name==='string'?game.name.trim():'').slice(0,250).join('') || 'Steam '+game.appid,
      minutos:Number.isSafeInteger(game.playtime_forever) && game.playtime_forever!>0 ? game.playtime_forever! : 0}]
  })
}
