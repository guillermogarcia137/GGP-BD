import test from 'node:test'
import assert from 'node:assert/strict'
import {parseTasks,importId} from '../src/imports.ts'
test('Takeout conserva estado y descarta borrados y duplicados',()=>{
 const rows=parseTasks({items:[{title:'Lista',items:[{id:'a',title:'Libro',status:'completed'},{id:'a',title:'Libro',status:'completed'},{id:'b',title:'Borrada',deleted:true}]}]})
 assert.equal(rows.length,1);assert.equal(rows[0].estado,'completado')
})
test('Importación repetible y aislada por cuenta',async()=>{
 const id=await importId('a','apple:123')
 assert.equal(id,await importId('a','apple:123'));assert.notEqual(id,await importId('b','apple:123'))
})

import {parseMovieCsv} from '../src/movieImports.ts'
test('Letterboxd admite BOM, comas, comillas y títulos iguales con URI distinta',()=>{
 const csv='\uFEFFDate,Name,Letterboxd URI\r\n2026,"Hola, ""Luna""",a\r\n2026,"Hola, ""Luna""",b'
 const result=parseMovieCsv(csv,'letterboxd',true)
 assert.equal(result.length,2)
 assert.equal(result[0].titulo,'Hola, "Luna"')
 assert.equal(result[0].estado,'pendiente')
})
test('Netflix reconoce cabeceras españolas y agrupa visionados repetidos',()=>{
 const result=parseMovieCsv('Título,Fecha\nUno,1\nUno,2\nSerie: Episodio 1,3','netflix')
 assert.deepEqual(result.map(x=>x.titulo),['Uno','Serie: Episodio 1'])
 assert.throws(()=>parseMovieCsv('title,date','letterboxd'))
 assert.throws(()=>parseMovieCsv('Title,Date\n"Uno,1','netflix'))
})
