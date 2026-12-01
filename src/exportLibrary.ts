import type { Entry, Visit, Work } from './model'

type Snapshot = { entries: Entry[]; works: Work[]; visits: Visit[] }

// Lista explícita de campos: no exportar usuario_id, tokens ni catálogo ajeno.
export function makeExport(snapshot: Snapshot, date = new Date()) {
  const works = new Map(snapshot.works.map(w => [w.id, w]))
  const ids = new Set(snapshot.entries.map(e => e.id))
  const biblioteca = snapshot.entries.map(e => {
    const w = e.obra_id ? works.get(e.obra_id) : undefined
    return {
      id: e.id, obra_id: e.obra_id, titulo: w?.titulo ?? e.titulo_manual ?? '',
      tipo: w?.tipo ?? e.tipo_manual, autor: w?.autor ?? e.creador_manual,
      anio: w?.anio ?? null, portada: w?.cover ?? e.portada_manual,
      numero_set: w?.numero_set ?? e.numero_set_manual, plataforma: e.plataforma,
      estado: e.estado, formato: e.formato, favorito: e.favorito, progreso: e.progreso,
      porcentaje: e.porcentaje, notas: e.notas, creado_en: e.creado_en,
    }
  })
  const sesiones = snapshot.visits.filter(v => ids.has(v.biblioteca_id)).map(v => ({
    id: v.id, biblioteca_id: v.biblioteca_id, fecha: v.fecha, minutos: v.minutos, detalle: v.detalle,
  }))
  return { formato: 'ggp-bd', version: 1, exportado_en: date.toISOString(), biblioteca, sesiones }
}

type Backup = ReturnType<typeof makeExport>
const columns = ['id','obra_id','titulo','tipo','autor','anio','portada','numero_set','plataforma','estado','formato','favorito','progreso','porcentaje','notas','creado_en'] as const
function csvCell(value: unknown) {
  let s = value == null ? '' : String(value)
  // Evitar que contenido introducido por usuarios se ejecute como fórmula en hojas de cálculo.
  if (/^[\s\u0000-\u001f]*[=+@-]|^[\t\r\n]/u.test(s)) s = "'" + s
  return '"' + s.replace(/"/g, '""') + '"'
}
export function libraryCsv(backup: Backup) {
  return '\uFEFF' + [columns.join(','), ...backup.biblioteca.map(row => columns.map(k => csvCell(row[k])).join(','))].join('\r\n') + '\r\n'
}
export function downloadLibrary(snapshot: Snapshot, format: 'json' | 'csv') {
  const backup = makeExport(snapshot)
  const contents = format === 'json' ? JSON.stringify(backup, null, 2) : libraryCsv(backup)
  const blob = new Blob([contents], { type: format === 'json' ? 'application/json' : 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'ggp-bd-' + backup.exportado_en.slice(0,10) + '.' + format
  document.body.append(link)
  try { link.click() } finally { link.remove(); window.setTimeout(() => URL.revokeObjectURL(url), 1000) }
}
