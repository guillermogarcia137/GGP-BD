import { useState } from 'react'
import { db } from './client'
import { importId, type Candidate } from './imports'
import { Problem, message } from './ui'

type Edition = { id: string; title: string; count: number }
type Comic = Candidate & { url: string; entryId: string }
type Collection = { editions: Edition[]; total: number | null; partial: boolean }

async function lookup<T>(profile: string, edition?: string): Promise<T> {
  const { data, error, response } = await db.functions.invoke<T>('whakoom-library', {
    body: { profile, edition }
  })
  if (error || !data) {
    const details = await response?.json().catch(() => null)
    throw new Error(details?.error || 'No se pudo consultar Whakoom.')
  }
  return data
}

export function WhakoomConnection({ owner, approved, savedIds, refresh }: {
  owner: string; approved: boolean; savedIds: Set<string>; refresh: () => Promise<void>
}) {
  const [profile, setProfile] = useState('')
  const [collection, setCollection] = useState<Collection|null>(null)
  const [edition, setEdition] = useState('')
  const [comics, setComics] = useState<Comic[]>([])
  const [selected, setSelected] = useState(new Set<string>())
  const [saved, setSaved] = useState(new Set<string>())
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  const isSaved = (id: string) => saved.has(id) || savedIds.has(id)
  const available = comics.filter(comic => !isSaved(comic.entryId))
  const chosen = available.filter(comic => selected.has(comic.entryId))

  async function run(task: () => Promise<void>) {
    setBusy(true)
    setError('')
    setStatus('')
    try { await task() }
    catch (error) { setError(message(error)) }
    finally { setBusy(false) }
  }

  return <section className="source-box">
    <h2>Importar de Whakoom</h2>
    {!approved ? <p>Accede con una cuenta aprobada para importar tu Comicteca.</p> : <>
      <form onSubmit={event => {
        event.preventDefault()
        setCollection(null)
        setEdition('')
        setComics([])
        setSelected(new Set())
        void run(async () => setCollection(await lookup<Collection>(profile)))
      }}>
        <label>Enlace del perfil o Comicteca<input type="url" required value={profile} disabled={busy}
          placeholder="https://www.whakoom.com/usuario"
          onChange={event => { setProfile(event.target.value); setCollection(null); setEdition(''); setComics([]); setStatus(''); setError('') }}/></label>
        <button className="primary" disabled={busy}>Cargar Comicteca</button>
      </form>
      {collection && <>
        <p>{collection.editions.length} series{collection.total !== null && ' · ' + collection.total + ' cómics'}
          {collection.partial && ' · Vista parcial del perfil'}</p>
        <form onSubmit={event => {
          event.preventDefault()
          setComics([])
          setSelected(new Set())
          void run(async () => {
            const { items } = await lookup<{ items: Array<Candidate & { url: string }> }>(profile, edition)
            const rows = await Promise.all(items.map(async comic => ({ ...comic, entryId: await importId(owner, comic.id) })))
            setComics(rows)
            setSelected(new Set(rows.filter(row => !isSaved(row.entryId)).map(row => row.entryId)))
            const expected = collection.editions.find(row => row.id === edition)?.count
            setStatus(rows.length ? rows.length + ' ejemplares encontrados.' : 'No se encontraron ejemplares en esta edición.')
            if (expected !== undefined && rows.length < expected) {
              setError('Whakoom muestra más ejemplares en el perfil que los devueltos en la vista previa.')
            }
          })
        }}>
          <label>Serie o edición<select required value={edition} disabled={busy} onChange={event => {
            setEdition(event.target.value); setComics([]); setSelected(new Set()); setStatus(''); setError('')
          }}>
            <option value="">Elige una serie</option>
            {collection.editions.map(row => <option key={row.id} value={row.id}>{row.title} ({row.count})</option>)}
          </select></label>
          <button className="secondary" disabled={busy || !edition}>Ver ejemplares</button>
        </form>
      </>}
      {comics.length > 0 && <>
        <div className="actions">
          <button type="button" className="secondary" disabled={busy || !available.length}
            onClick={() => setSelected(chosen.length === available.length ? new Set() : new Set(available.map(comic => comic.entryId)))}>
            {available.length > 0 && chosen.length === available.length ? 'Quitar selección' : 'Seleccionar disponibles'}
          </button>
          <button type="button" className="primary" disabled={busy || !chosen.length} onClick={() => void run(async () => {
            const { data, error } = await db.from('biblioteca').upsert(chosen.map(comic => ({
              id: comic.entryId, titulo_manual: comic.titulo, tipo_manual: comic.tipo,
              portada_manual: comic.cover || null, estado: comic.estado, notas: comic.url
            })), { onConflict: 'id', ignoreDuplicates: true }).select('id')
            if (error) throw error
            setSaved(previous => new Set([...previous, ...chosen.map(comic => comic.entryId)]))
            setSelected(new Set())
            setStatus(data.length + ' ejemplares nuevos guardados.')
            await refresh()
          })}>Guardar selección ({chosen.length})</button>
        </div>
        <div className="import-list">{comics.map(comic => <article key={comic.entryId}>
          {comic.cover && <img alt="" src={comic.cover} loading="lazy"/>}
          <div><strong>{comic.titulo}</strong><a href={comic.url} target="_blank" rel="noreferrer">Ver en Whakoom</a></div>
          {isSaved(comic.entryId) ? <span>Guardado</span> : <input type="checkbox" aria-label={'Seleccionar ' + comic.titulo}
            disabled={busy} checked={selected.has(comic.entryId)} onChange={event => {
              const checked = event.target.checked
              setSelected(previous => {
                const next = new Set(previous)
                if (checked) next.add(comic.entryId)
                else next.delete(comic.entryId)
                return next
              })
            }}/>}
        </article>)}</div>
      </>}
    </>}
    <Problem text={error}/><p role="status">{busy ? 'Procesando…' : status}</p>
  </section>
}
