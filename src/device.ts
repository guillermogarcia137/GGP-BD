import type { Entry,Visit } from './model'
import type { EntryInput } from './client'
const key='ggp-bd.device.v1'
type Collection={entries:Entry[];visits:Visit[]}
export function readDevice():Collection {
 const raw=localStorage.getItem(key)
 return raw?JSON.parse(raw):{entries:[],visits:[]}
}
async function change(action:(data:Collection)=>void){
 const write=()=>{const data=readDevice();action(data);localStorage.setItem(key,JSON.stringify(data))}
 if(navigator.locks)await navigator.locks.request(key,write);else write()
}
function check(data:Collection,entry:Entry){
 const current=data.entries.find(x=>x.id===entry.id)
 if(!current||current.version!==entry.version)throw Error('La ficha ha cambiado. Ábrela de nuevo.')
 return current
}
export function saveDevice(input:EntryInput,entry?:Entry){
 return change(data=>{
  if(entry){const current=check(data,entry);Object.assign(current,input,{version:current.version+1});return}
  if(input.id&&data.entries.some(x=>x.id===input.id))throw Error("Ya has importado esta ficha.")
  if(input.obra_id&&data.entries.some(x=>x.obra_id===input.obra_id))throw Error('Ya tienes esta obra.')
  data.entries.unshift({obra_id:null,titulo_manual:null,tipo_manual:null,numero_set_manual:null,portada_manual:null,creador_manual:null,...input,id:input.id??crypto.randomUUID(),version:1,creado_en:new Date().toISOString()})
 })
}
export function deleteDevice(entry:Entry){return change(data=>{check(data,entry);data.entries=data.entries.filter(x=>x.id!==entry.id);data.visits=data.visits.filter(x=>x.biblioteca_id!==entry.id)})}
export function visitDevice(id:string,entry:Entry,minutos:number,detalle:string){return change(data=>{check(data,entry);if(!data.visits.some(x=>x.id===id))data.visits.unshift({id,biblioteca_id:entry.id,minutos,detalle,fecha:new Date().toISOString()})})}
