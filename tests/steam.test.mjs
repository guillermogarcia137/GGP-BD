import test from 'node:test'
import assert from 'node:assert/strict'
import {readAssertion,signInUrl,steamGames} from '../supabase/functions/steam-library/steam.ts'

const now = Date.parse('2026-12-02T16:00:00Z')
function assertion(){
  const url = new URL(signInUrl('state'))
  const identity = 'https://steamcommunity.com/openid/id/76561198012345678'
  return new URLSearchParams({
    'openid.ns':url.searchParams.get('openid.ns'),
    'openid.mode':'id_res',
    'openid.op_endpoint':url.origin+url.pathname,
    'openid.claimed_id':identity,
    'openid.identity':identity,
    'openid.return_to':url.searchParams.get('openid.return_to'),
    'openid.response_nonce':'2026-12-02T16:00:00Zabcdef',
    'openid.signed':'signed,op_endpoint,claimed_id,identity,return_to,response_nonce,assoc_handle',
    'openid.sig':'fixture'
  })
}

test('Steam OpenID queda vinculado al estado, al proveedor y a campos firmados',()=>{
  const response = assertion()
  const accepted = readAssertion(response.toString(),'state',now)
  assert.equal(accepted.id,'76561198012345678')
  assert.equal(accepted.fields.get('openid.mode'),'check_authentication')
  assert.throws(()=>readAssertion(response.toString(),'otro',now))
  assert.throws(()=>readAssertion(response.toString(),'state',now+601_000))
  response.delete('openid.signed')
  assert.throws(()=>readAssertion(response.toString(),'state',now))
})
test('Steam OpenID rechaza campos duplicados',()=>{
  const response = assertion()
  response.append('openid.return_to','https://example.com')
  assert.throws(()=>readAssertion(response.toString(),'state',now))
})
test('Steam distingue juegos visibles, biblioteca vacía y datos ocultos',()=>{
  assert.deepEqual(steamGames({response:{games:[{appid:42,name:'Partida',playtime_forever:75}]}}),
    [{id:'steam:42',titulo:'Partida',minutos:75}])
  assert.deepEqual(steamGames({response:{game_count:0}}),[])
  assert.throws(()=>steamGames({response:{}}),/visibilidad/)
})
