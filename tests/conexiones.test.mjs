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
