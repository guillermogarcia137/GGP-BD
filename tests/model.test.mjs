import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {filterCards,libraryCards,imageUrl} from '../src/model.ts'
const works=JSON.parse(readFileSync(new URL('../src/selection.json',import.meta.url)))
test('LEGO por categoría y número de set',()=>assert.equal(filterCards(works,{tipo:'lego',q:'21309'})[0].titulo,'NASA Apolo Saturno V'))
test('Búsqueda sin tildes',()=>assert.equal(filterCards(works,{q:'dracula'}).length,1))
test('Toda la selección tiene imagen',()=>{for(const w of works)assert.ok(existsSync('public/'+w.cover))})
test('Alta LEGO privada y filtros combinados',()=>{const cards=libraryCards([{id:'a',tipo_manual:'lego',titulo_manual:'Set',numero_set_manual:'123-1',favorito:true,estado:'en_curso',formato:'fisico'}],[]);assert.equal(filterCards(cards,{q:'123-1',favoritos:'1',formato:'fisico',estado:'en_curso'}).length,1);assert.equal(filterCards(cards,{formato:'digital'}).length,0)})
test('Portadas locales y HTTPS',()=>{assert.equal(imageUrl('javascript:test'),undefined);assert.equal(imageUrl('art/libro.webp'),'./art/libro.webp')})
