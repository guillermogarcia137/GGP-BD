import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import type { User } from '@supabase/supabase-js'
import { db } from './client'
import App from './App'
import './style.css'

function Root(){
  const [user,setUser]=useState<User|null|undefined>(undefined)
  useEffect(()=>{const {data}=db.auth.onAuthStateChange((_event,session)=>setUser(session?.user??null));return()=>data.subscription.unsubscribe()},[])
  if(user===undefined)return <main className="boot">Abriendo GGP BD…</main>
  return <App key={user?.id??'public'} user={user}/>
}
createRoot(document.getElementById('root')!).render(<React.StrictMode><Root/></React.StrictMode>)
