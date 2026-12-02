import type {Candidate} from './imports'

function csvRows(text:string) {
  const rows:string[][] = []
  let row:string[] = [], field = '', quoted = false
  const source = text.replace(/^\uFEFF/, '')
  for (let i=0; i<source.length; i++) {
    const char = source[i]
    if (char === '"') {
      if (quoted && source[i+1] === '"') {field += '"'; i++}
      else quoted = !quoted
    } else if (!quoted && char === ',') {row.push(field); field = ''}
    else if (!quoted && (char === '\n' || char === '\r')) {
      if (char === '\r' && source[i+1] === '\n') i++
      row.push(field); rows.push(row); row = []; field = ''
    } else field += char
  }
  if (quoted) throw Error('Hay comillas sin cerrar en el CSV.')
  if (field || row.length) rows.push([...row,field])
  return rows
}

export function parseMovieCsv(text:string, source:'letterboxd'|'netflix', watchlist=false):Candidate[] {
  const [header=[], ...rows] = csvRows(text)
  const columns = header.map(value=>value.trim().toLowerCase())
  const letterboxd = source === 'letterboxd'
  const titleIndex = columns.findIndex(value=>letterboxd ? value==='name' : ['title','título','titulo'].includes(value))
  const uriIndex = columns.indexOf('letterboxd uri')
  if (titleIndex<0 || (letterboxd && uriIndex<0)) throw Error('Las columnas del CSV no corresponden a esta fuente.')
  const unique = new Map<string,Candidate>()
  for (const row of rows) {
    const title = row[titleIndex]?.trim()
    if (!title) continue
    const key = letterboxd ? row[uriIndex]?.trim() : title.normalize('NFC')
    if (!key) throw Error('Una película de Letterboxd no tiene identificador.')
    const id = source+':'+key
    unique.set(id,{id,titulo:title,tipo:'pelicula',estado:watchlist?'pendiente':'completado',autor:'',cover:''})
  }
  return [...unique.values()]
}
