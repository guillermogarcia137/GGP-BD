import type {Kind,Status} from './model'
export type Candidate={id:string;titulo:string;autor:string;tipo:Kind;cover:string;estado:Status;url?:string}
export function parseTasks(json:unknown):Candidate[]{
 const result=new Map<string,Candidate>()
 function visit(node:unknown){if(Array.isArray(node)){node.forEach(visit);return}if(!node||typeof node!=='object')return
  const obj=node as Record<string,unknown>
  if(Array.isArray(obj.items)){visit(obj.items);return}
  if(typeof obj.title!=='string'||obj.deleted||!obj.title.trim())return
  const id='task:'+String(obj.id||obj.title)
  result.set(id,{id,titulo:obj.title.trim(),tipo:'libro',autor:'',cover:'',estado:obj.status==='completed'?'completado':'pendiente'})
 }
 visit(json);return [...result.values()]
}
export async function searchAlbums(term:string,signal:AbortSignal):Promise<Candidate[]>{
 const params=new URLSearchParams({term,country:'es',entity:'album',limit:'24'})
 const res=await fetch('https://itunes.apple.com/search?'+params,{signal})
 if(!res.ok)throw Error('Apple Music no ha respondido. Vuelve a intentarlo.')
 const {results}=await res.json()
 return results.filter((r:{collectionId?:number})=>r.collectionId).map((r:{collectionId:number;collectionName:string;artistName:string;artworkUrl100:string;collectionViewUrl:string})=>({id:'apple:'+r.collectionId,titulo:r.collectionName,autor:r.artistName,cover:r.artworkUrl100,tipo:'musica',estado:'pendiente',url:r.collectionViewUrl}))
}
export async function importId(owner:string,external:string){
 const bytes=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify([owner,external])))).slice(0,16)
 bytes[6]=(bytes[6]&15)|128
 bytes[8]=(bytes[8]&63)|128
 const hex=Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('')
 return [hex.slice(0,8),hex.slice(8,12),hex.slice(12,16),hex.slice(16,20),hex.slice(20)].join('-')
}
