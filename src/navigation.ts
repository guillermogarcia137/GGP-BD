import { useSyncExternalStore } from 'react'
import type { Filters } from './model'
export const sections = { inicio: 'Inicio', explorar: 'Explorar', biblioteca: 'Mi biblioteca', favoritos: 'Favoritos', actividad: 'Actividad', conexiones:'Conexiones' } as const
export type Section = keyof typeof sections
export function href(page: Section, filters: Filters = {}) {
  const values = Object.entries(filters).filter(([,v]) => Boolean(v))
  const query = new URLSearchParams(values).toString()
  return '#/'+page+(query ? '?'+query : '')
}
const subscribe = (fn: () => void) => { window.addEventListener('hashchange', fn); return () => window.removeEventListener('hashchange', fn) }
export function useRoute() {
  const hash = useSyncExternalStore(subscribe, () => location.hash)
  const [path, params] = hash.replace(/^#\/?/, '').split('?')
  const page: Section = Object.hasOwn(sections,path) ? path as Section : new URLSearchParams(location.search).has('steam_state') ? 'conexiones' : 'inicio'
  return { page, filters: Object.fromEntries(new URLSearchParams(params)) as Filters }
}
export function navigate(page: Section, filters: Filters = {}, replace = false) {
  const target = href(page,filters)
  if (replace) { history.replaceState(null, '',target); window.dispatchEvent(new Event('hashchange')) }
  else location.hash = target
}
