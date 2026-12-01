export const kinds = { libro: 'Libro', comic: 'Cómic', manga: 'Manga', anime: 'Anime', serie: 'Serie', pelicula: 'Película', videojuego: 'Videojuego', musica: 'Música', carta: 'Carta', lego: 'LEGO' } as const
export const states = { pendiente: 'Pendiente', en_curso: 'En curso', completado: 'Completado', pausado: 'Pausado', abandonado: 'Abandonado' } as const
export const formats = { fisico: 'Físico', digital: 'Digital', ambos: 'Físico y digital', streaming: 'Streaming' } as const
export type Kind = keyof typeof kinds
export type Status = keyof typeof states
export type Format = keyof typeof formats
export type Work = { id: string; titulo: string; tipo: Kind; autor: string; anio: number | null; cover: string; hero?: string; numero_set?: string | null }
export type Entry = {
  id: string; obra_id: string | null; titulo_manual: string | null; tipo_manual: Kind | null;
  numero_set_manual: string | null; creador_manual: string | null; portada_manual: string | null; plataforma: string | null;
  estado: Status; formato: Format | null; favorito: boolean; progreso: string | null;
  porcentaje: number | null; notas: string | null; version: number; creado_en: string
}
export type Visit = { id: string; biblioteca_id: string; minutos: number; detalle: string | null; fecha: string }
export type Card = Work & { entry?: Entry }
export type Filters = { q?: string; tipo?: string; estado?: string; formato?: string; plataforma?: string; favoritos?: string; orden?: string }
export const normalize = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es').trim()
export function filterCards(cards: Card[], f: Filters) {
  const q = normalize(f.q || '')
  const result = cards.filter(c => (!q || normalize([c.titulo, c.autor, c.numero_set].join(' ')).includes(q)) &&
    (!f.tipo || c.tipo === f.tipo) && (!f.estado || c.entry?.estado === f.estado) &&
    (!f.formato || c.entry?.formato === f.formato) && (!f.plataforma || c.entry?.plataforma === f.plataforma) &&
    (!f.favoritos || c.entry?.favorito))
  if (f.orden === 'titulo') result.sort((a,b) => a.titulo.localeCompare(b.titulo, 'es'))
  if (f.orden === 'anio') result.sort((a,b) => (b.anio || 0) - (a.anio || 0))
  if (f.orden === 'reciente') result.sort((a,b) => (b.entry?.creado_en ?? '').localeCompare(a.entry?.creado_en ?? ''))
  if (f.orden === 'avance') result.sort((a,b) => (b.entry?.porcentaje ?? -1) - (a.entry?.porcentaje ?? -1))
  return result
}
export function imageUrl(value: string | null | undefined) {
  if (!value) return undefined
  if (/^art\/[a-z\d][a-z\d._-]*$/i.test(value)) return './'+value
  try { const url = new URL(value); if (url.protocol === 'https:' && !url.username && !url.password) return url.href } catch { /* No es una URL de imagen válida. */ }
  return undefined
}
export function libraryCards(entries: Entry[], works: Work[]): Card[] {
  const catalog = new Map(works.map(w => [w.id, w]))
  return entries.map(entry => {
    const work = entry.obra_id ? catalog.get(entry.obra_id) : undefined
    return { id: work?.id ?? entry.id, titulo: work?.titulo ?? entry.titulo_manual ?? 'Sin título',
      tipo: work?.tipo ?? entry.tipo_manual ?? 'libro', autor: work?.autor ?? entry.creador_manual ?? '',
      cover: work?.cover ?? entry.portada_manual ?? '', anio: work?.anio ?? null, hero: work?.hero, numero_set: work?.numero_set ?? entry.numero_set_manual, entry }
  })
}
