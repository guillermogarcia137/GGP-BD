import { createClient } from '@supabase/supabase-js'
import type { Entry, Visit, Work, Kind } from './model'
import {saveDevice,deleteDevice,visitDevice} from './device'
import selection from './selection.json'

// Configuración pública. La autorización se aplica en PostgreSQL.
export const endpoint = import.meta.env.VITE_SUPABASE_URL || 'https://cdxmsopztfdgpnltcjkb.supabase.co'
export const publicKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_CsyIWOo1IOaIJQjHeYcbaw_-x2iEkXo'
export const db = createClient(endpoint, publicKey)
type Editorial = { slug: string; titulo: string; tipo: string; autor: string; anio: number; cover: string; hero?: string; numero_set?: string }
export const editorial: Work[] = (selection as Editorial[]).map(w => ({ ...w, id: w.slug, tipo: w.tipo as Kind }))

async function pages<T>(read: (from: number, to: number) => PromiseLike<{data: T[] | null; error: {message: string} | null}>) {
  const all: T[] = []
  for (let from = 0; ; from += 200) {
    const { data, error } = await read(from, from + 199)
    if (error) throw error
    all.push(...(data || []))
    if (!data || data.length < 200) return all
  }
}
export async function fetchLibrary(uid: string) {
  const { data, error } = await db.from('miembros').select('activo').eq('usuario_id', uid).maybeSingle()
  if (error) throw error
  if (!data?.activo) return null
  const [raw, entries, visits] = await Promise.all([
    pages((a,b) => db.from('obras').select('id,titulo,tipo,anio,portada_url,numero_set,obra_creador(creadores(nombre))').order('id').range(a,b)),
    pages<Entry>((a,b) => db.from('biblioteca').select('*').eq('usuario_id',uid).order('creado_en',{ascending:false}).order('id').range(a,b)),
    pages<Visit>((a,b) => db.from('sesiones').select('id,biblioteca_id,fecha,minutos,detalle').eq('usuario_id',uid).order('fecha',{ascending:false}).order('id').range(a,b))
  ])
  const works: Work[] = raw.map(row => ({ id: row.id, titulo: row.titulo, tipo: row.tipo, anio: row.anio,
    numero_set: row.numero_set, cover: row.portada_url || '', autor: row.obra_creador.flatMap(link => [link.creadores].flat().map(c => c?.nombre).filter(Boolean)).join(', '),
    hero: editorial.find(w => w.cover === row.portada_url)?.hero }))
  return { works, entries, visits }
}
export type Snapshot = NonNullable<Awaited<ReturnType<typeof fetchLibrary>>>
export type EntryInput = Pick<Entry, 'estado'|'formato'|'favorito'|'porcentaje'|'notas'|'progreso'|'plataforma'> & Partial<Pick<Entry,'id'|'obra_id'|'titulo_manual'|'tipo_manual'|'numero_set_manual'|'portada_manual'|'creador_manual'>>
export async function saveEntry(values: EntryInput, previous?: Entry,device=false) {
  if(device)return saveDevice(values,previous)
  const query = previous ? db.from('biblioteca').update(values).eq('id',previous.id).eq('version',previous.version) : db.from('biblioteca').insert(values)
  const { data, error } = await query.select('id').maybeSingle()
  if (error?.code === '23505') throw new Error('Ya tienes esta obra en tu biblioteca.')
  if (error) throw error
  if (!data) throw new Error('La ficha ha cambiado en otro dispositivo. Cierra y vuelve a abrirla para revisar la última versión.')
}
export async function removeEntry(entry: Entry,device=false) {
  if(device)return deleteDevice(entry)
  const { data, error } = await db.from('biblioteca').delete().eq('id',entry.id).eq('version',entry.version).select('id').maybeSingle()
  if (error) throw error
  if (!data) throw new Error('La ficha ha cambiado. Cierra y vuelve a abrirla antes de eliminarla.')
}
export async function addVisit(id: string, entry: Entry, minutos: number, detalle: string,device=false) {
  if(device)return visitDevice(id,entry,minutos,detalle)
  const { error } = await db.from('sesiones').insert({id, biblioteca_id:entry.id,minutos,detalle:detalle.trim() || null})
  // Al reintentar después de una respuesta perdida, se usa el mismo UUID.
  if (error && error.code !== '23505') throw error
}
