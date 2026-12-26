"use client";
import {useState} from "react";
export default function Notes(){const[notes,setNotes]=useState(null);async function charger(){const r=await fetch("/api/notes");setNotes(await r.json());}return(<main><h2>Niveau 1 — Les notes</h2><p>Tes notes privées, rien que pour toi. L'application ne demande jamais qui tu es.</p><button onClick={charger}>Voir mes notes</button>{notes&&<ul>{notes.map((n,i)=><li key={i}><strong>{n.auteur}</strong> : {n.texte}</li>)}</ul>}<p><a href="/">Tous les défis Next.js</a></p></main>);}
