import test from 'node:test'
import assert from 'node:assert/strict'
import {makeExport,libraryCsv} from '../src/exportLibrary.ts'

const entry={id:'entry-1',obra_id:null,titulo_manual:'Set, "NASA"',tipo_manual:'lego',numero_set_manual:'21309-1',creador_manual:'LEGO',portada_manual:null,plataforma:null,estado:'en_curso',formato:'fisico',favorito:true,progreso:'Bolsa 3',porcentaje:40,notas:'=1+1',creado_en:'2026-12-01T10:00:00Z',usuario_id:'no-exportar'}
const snapshot={entries:[entry],works:[{id:'other',titulo:'Ajena'}],visits:[{id:'v1',biblioteca_id:'entry-1',fecha:'2026-12-01T12:00:00Z',minutos:30,detalle:'Montaje'},{id:'v2',biblioteca_id:'other',minutos:5}]}
test('JSON conserva progreso y sesiones propias, sin IDs de usuario ni catálogo ajeno',()=>{
 const backup=makeExport(snapshot,new Date('2026-12-01T13:00:00Z'))
 assert.equal(backup.version,1)
 assert.equal(backup.biblioteca[0].numero_set,'21309-1')
 assert.equal(backup.biblioteca[0].porcentaje,40)
 assert.deepEqual(backup.sesiones.map(s=>s.id),['v1'])
 assert.doesNotMatch(JSON.stringify(backup),/no-exportar|Ajena/)
})
test('CSV escapa comas, comillas y fórmulas',()=>{
 const csv=libraryCsv(makeExport(snapshot))
 assert.ok(csv.startsWith('\uFEFF'))
 assert.ok(csv.includes('"Set, ""NASA"""'))
 assert.ok(csv.includes('"\'=1+1"'))
})
test('Exportación vacía válida',()=>{
 const backup=makeExport({entries:[],works:[],visits:[]})
 assert.deepEqual(backup.biblioteca,[])
 assert.deepEqual(backup.sesiones,[])
 assert.equal(libraryCsv(backup).trim().split('\r\n').length,1)
})
test('Resuelve metadatos de una obra compartida sin exportar otras obras',()=>{
 const backup=makeExport({entries:[{...entry,obra_id:'w1'}],works:[{id:'w1',titulo:'Obra real',tipo:'libro',autor:'Autor',anio:2025,cover:'art/libro.webp'}],visits:[]})
 assert.equal(backup.biblioteca[0].titulo,'Obra real')
 assert.equal(backup.biblioteca[0].tipo,'libro')
})
