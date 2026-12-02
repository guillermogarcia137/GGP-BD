import { parseHTML } from 'npm:linkedom@0.18.12'

const origin = 'https://www.whakoom.com'

export function profileHandle(value: unknown) {
  if (typeof value !== 'string' || value.length > 300) return null
  try {
    const url = new URL(value.trim())
    if (url.protocol !== 'https:' || !['www.whakoom.com', 'whakoom.com'].includes(url.host) ||
        url.username || url.password) return null
    return url.pathname.match(/^\/([a-z0-9_.-]{1,60})(?:\/collection)?\/?$/i)?.[1] ?? null
  } catch {
    return null
  }
}

function cover(src: string | null | undefined) {
  if (!src) return ''
  try {
    const url = new URL(src, origin)
    return url.protocol === 'https:' && /^i\d+\.whakoom\.com$/.test(url.host) ? url.href : ''
  } catch {
    return ''
  }
}

export function parseSeries(html: string, fragment = false) {
  const { document } = parseHTML(fragment ? '<ul class="ct-edition-list">' + html + '</ul>' : html)
  const list = document.querySelector('.ct-edition-list')
  if (!list) throw new Error('Whakoom no devolvió una Comicteca pública reconocible.')
  return Array.from(list.querySelectorAll('li')).flatMap(row => {
    const link = row.querySelector('.title a[href^="/ediciones/"]')
    const id = link?.getAttribute('href')?.match(/^\/ediciones\/(\d+)\//)?.[1]
    const title = link?.textContent?.trim()
    if (!id || !title) return []
    const count = row.querySelector('a[href*="?e="]')?.textContent?.match(/\d+/)?.[0]
    return [{ id, title, count: Number(count ?? 1), cover: cover(row.querySelector('img')?.getAttribute('src')) }]
  })
}

export function parseIssues(html: string, edition: string) {
  const { document } = parseHTML(html)
  const list = document.querySelector('.same-edition[data-item-mode="2"]')
  if (!list || list.getAttribute('data-item-edition') !== edition) {
    throw new Error('Whakoom no devolvió los ejemplares de esta edición.')
  }
  return Array.from(list.querySelectorAll('li.get-it a.title[href^="/comics/"]')).flatMap(link => {
    const href = link.getAttribute('href') ?? ''
    const id = href.match(/^\/comics\/([a-z0-9]+)\/[a-z0-9_%-]+(?:\/[a-z0-9_.%-]+)?\/?$/i)?.[1]
    const title = link.getAttribute('title')?.trim() || link.textContent?.trim()
    if (!id || !title) return []
    return [{ id: 'whakoom:' + id, titulo: title, tipo: 'comic', autor: '',
      cover: cover(link.querySelector('img')?.getAttribute('src')), estado: 'pendiente', url: origin + href }]
  })
}

async function request(path: string, options?: RequestInit) {
  const response = await fetch(origin + path, { ...options, redirect: 'error', signal: AbortSignal.timeout(9000) })
  if (!response.ok) throw new Error('Whakoom no pudo devolver los datos de este perfil.')
  return response
}

export async function collection(handle: string) {
  const path = '/' + handle
  const response = await request(path)
  const html = await response.text()
  const { document } = parseHTML(html)
  const profile = document.querySelector('#public-profile-h')
  if (profile?.querySelector('.username')?.textContent?.trim().toLowerCase() !== '@' + handle.toLowerCase()) {
    throw new Error('No se encontró ese perfil público de Whakoom.')
  }

  const total = Number(profile.querySelector('.comic-count strong')?.textContent?.replace(/\D/g, ''))
  const editions = new Map(parseSeries(html).map(edition => [edition.id, edition]))
  const draft = document.querySelector('#hdNextPage')?.getAttribute('value')
  let page = Number(draft || 0)
  const cookie = response.headers.getSetCookie().map(value => value.split(';', 1)[0]).join('; ')
  for (let loaded = 0; page && loaded < 20; loaded++) {
    if (!cookie || !Number.isSafeInteger(page) || page < 2) throw new Error('No se pudo continuar la Comicteca.')
    const result = await request('/pwkws.asmx/PProfilePage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'X-Requested-With': 'XMLHttpRequest',
        Cookie: cookie, Referer: origin + path },
      body: JSON.stringify({ m: 0, p: page })
    })
    const payload = await result.json()
    if (typeof payload.Html !== 'string') throw new Error('No se pudo leer la siguiente página.')
    if (payload.Html) {
      for (const edition of parseSeries(payload.Html, true)) editions.set(edition.id, edition)
    }
    const next = Number(payload.ExtraInfo || 0)
    if (next && next <= page) throw new Error('La paginación de Whakoom devolvió una página repetida.')
    page = next
  }

  return { editions: [...editions.values()], total, partial: Boolean(page) }
}

export async function issues(handle: string, edition: string) {
  const result = await request('/' + handle + '?e=' + edition)
  return parseIssues(await result.text(), edition)
}
