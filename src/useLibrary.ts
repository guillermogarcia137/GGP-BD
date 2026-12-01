import { useCallback, useEffect, useRef, useState } from 'react'
import { fetchLibrary, type Snapshot } from './client'
import { message } from './ui'
export function useLibrary(uid?:string) {
  const [data,setData]=useState<Snapshot|null>(null),[status,setStatus]=useState<'guest'|'loading'|'ready'|'pending'|'error'>(uid?'loading':'guest')
  const [error,setError]=useState(''),[syncing,setSyncing]=useState(false),[last,setLast]=useState<Date|null>(null)
  const sequence=useRef(0)
  const refresh=useCallback(async()=>{
    if(!uid)return
    const seq=++sequence.current
    setSyncing(true)
    try{
      const latest=await fetchLibrary(uid)
      if(sequence.current!==seq)return
      setData(latest);setStatus(latest?'ready':'pending');setError('');setLast(new Date())
    }catch(e){if(sequence.current===seq){setError(message(e));setStatus(prev=>prev==='ready'?'ready':'error')}}
    finally{if(sequence.current===seq)setSyncing(false)}
  },[uid])
  useEffect(()=>{
    if(!uid)return
    void refresh()
    const reload=()=>{if(document.visibilityState==='visible' && navigator.onLine)void refresh()}
    const timer=window.setInterval(reload,30000)
    window.addEventListener('focus',reload);window.addEventListener('online',reload);document.addEventListener('visibilitychange',reload)
    return()=>{++sequence.current;clearInterval(timer);window.removeEventListener('focus',reload);window.removeEventListener('online',reload);document.removeEventListener('visibilitychange',reload)}
  },[uid,refresh])
  return {data,status,error,syncing,last,refresh}
}
