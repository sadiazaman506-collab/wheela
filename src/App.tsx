
import React, { useState, useRef, useEffect } from 'react'

const COLORS = ['#f97316','#f59e0b','#22c55e','#06b6d4','#8b5cf6','#ec4899','#ef4444','#84cc16','#14b8a6','#f43f5e']
const PRESETS: Record<string,string[]> = {
  Main: ['Pizza','Burger','Pasta','Salad','Tacos','Sushi','Sandwich','Soup'],
  'Yes-No': ['Yes','No','Yes','No','Maybe','Try Again'],
  Dinner: ['Pizza','Biryani','Pasta','Grilled Chicken','Soup','Salad','Sandwich','Noodles'],
  Random: ['A','B','C','D','E','F','G','H'],
  Team: ['Team 1','Team 2','Team 3','Team 4','Team 5','Team 6'],
}
function playPop(){ try{ const C=new (window.AudioContext||(window as any).webkitAudioContext)(); const o=C.createOscillator(); const g=C.createGain(); o.type='sine'; o.frequency.value=880; g.gain.setValueAtTime(0.15,C.currentTime); g.gain.exponentialRampToValueAtTime(0.001,C.currentTime+0.25); o.connect(g); g.connect(C.destination); o.start(); o.stop(C.currentTime+0.3);}catch{} }
function playClap(){ try{ const C=new (window.AudioContext||(window as any).webkitAudioContext)(); [0,0.18,0.36].forEach((t,i)=>{ const s=C.createBufferSource(); const b=C.createBuffer(1,2205,C.sampleRate); const d=b.getChannelData(0); for(let j=0;j<d.length;j++) d[j]=(Math.random()*2-1)*Math.pow(1-j/d.length,2); s.buffer=b; const g=C.createGain(); g.gain.value=0.12; s.connect(g); g.connect(C.destination); s.start(C.currentTime+t); }); }catch{} }

export default function App(){
  const [tab,setTab]=useState('Main')
  const [items,setItems]=useState<string[]>(PRESETS.Main)
  const [input,setInput]=useState(PRESETS.Main.join('\n'))
  const [rotation,setRotation]=useState(0)
  const [spinning,setSpinning]=useState(false)
  const [winner,setWinner]=useState<string|null>(null)
  const [show,setShow]=useState<'about'|'privacy'|'terms'|'disclaimer'|null>(null)
  const [customName,setCustomName]=useState('')
  const wheelRef=useRef<HTMLDivElement>(null)
  const applyTab=(t:string)=>{ setTab(t); setItems(PRESETS[t]); setInput(PRESETS[t].join('\n')); setWinner(null); }
  const applyInput=(v:string)=>{ setInput(v); const list=v.split('\n').map(s=>s.trim()).filter(Boolean).slice(0,100); if(list.length>=2) setItems(list); }
  const spin=()=>{
    if(spinning||items.length<2) return
    setWinner(null); setSpinning(true); playPop()
    const n=items.length; const seg=360/n
    const targetIdx=Math.floor(Math.random()*n)
    // never land on line: aim to centre of segment, pointer at top (270deg)
    const centre=targetIdx*seg+seg/2
    const current=rotation%360
    let need=(270-centre-current+360)%360
    const total=360*7+need // ~7-8 sec slow spin via CSS
    const next=rotation+total
    setRotation(next)
    setTimeout(()=>{ setSpinning(false); setWinner(items[targetIdx]); playClap(); }, 7500)
  }
  useEffect(()=>{ if(show){ document.getElementById('info')?.scrollIntoView({behavior:'smooth'}) } },[show])
  const addRandom=()=>{ if(items.length>=100) return; const v=customName.trim()||`Option ${items.length+1}`; const l=[...items,v]; setItems(l); setInput(l.join('\n')); setCustomName('') }
  return <div style={{maxWidth:980,margin:'0 auto',padding:'0 14px 40px'}}>
    <div style={{position:'sticky',top:0,zIndex:10,background:'#fff7ed',padding:'10px 0',display:'flex',gap:8,flexWrap:'wrap',justifyContent:'center',borderBottom:'1px solid #fed7aa'}}>
      {Object.keys(PRESETS).map(t=><button key={t} onClick={()=>applyTab(t)} style={{padding:'9px 16px',borderRadius:999,border:'1px solid #fdba74',background:tab===t?'#f97316':'#fff',color:tab===t?'#fff':'#111',fontWeight:700}}>{t}</button>)}
    </div>
    <h1 style={{textAlign:'center',fontSize:34,margin:'18px 0 4px'}}>🎡 Wheela</h1>
    <p style={{textAlign:'center',margin:'0 0 6px',color:'#6b7280'}}>Spin the wheel for fun, fair picks. For fun and fair choices only.</p>
    <p style={{textAlign:'center',fontSize:13,background:'#fef3c7',padding:'8px 12px',borderRadius:10}}>For serious life decisions, please do Istikhara and consult trusted people. This wheel is not for gambling, fortune-telling, or serious decisions.</p>
    <div style={{display:'flex',flexDirection:'column',alignItems:'center',gap:14,marginTop:14}}>
      <div onClick={spin} style={{position:'relative',width:320,height:320,maxWidth:'92vw',cursor:'pointer'}} title="Tap to spin">
        <div style={{position:'absolute',top:-6,left:'50%',transform:'translateX(-50%)',zIndex:3,width:0,height:0,borderLeft:'14px solid transparent',borderRight:'14px solid transparent',borderTop:'26px solid #111827'}} />
        <div ref={wheelRef} style={{width:'100%',height:'100%',borderRadius:'50%',border:'8px solid #111827',overflow:'hidden',transform:`rotate(${rotation}deg)`,transition:spinning?'transform 7.5s cubic-bezier(0.12,0.8,0.08,1)':'none',background:'#fff'}}>
          {items.map((it,i)=>{ const seg=360/items.length; return <div key={i} style={{position:'absolute',inset:0,transform:`rotate(${i*seg}deg)`,clipPath:'polygon(50% 50%, 100% 0, 100% 100%)',background:COLORS[i%COLORS.length]}}><span style={{position:'absolute',top:'50%',right:8,transform:'translateY(-50%) rotate(90deg)',transformOrigin:'center',color:'#fff',fontWeight:800,fontSize:13,width:110,textAlign:'center',overflow:'hidden',whiteSpace:'nowrap',textOverflow:'ellipsis'}}>{it}</span></div> })}
        </div>
        <div style={{position:'absolute',inset:0,display:'flex',alignItems:'center',justifyContent:'center',pointerEvents:'none'}}><div style={{width:84,height:84,borderRadius:'50%',background:'#fff',border:'4px solid #111827',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:900,fontSize:16,textAlign:'center',padding:8}}>TAP<br/>TO SPIN</div></div>
      </div>
      <button onClick={spin} disabled={spinning} style={{padding:'14px 28px',borderRadius:999,background:spinning?'#9ca3af':'#f97316',color:'#fff',border:'none',fontWeight:900,fontSize:18}}>{spinning?'Spinning... (7-8 sec)':'SPIN'}</button>
      <p style={{fontSize:13,color:'#6b7280',margin:0}}>Tap the wheel to spin. Winner never lands on a line.</p>
      <div style={{width:'100%',maxWidth:560}}>
        <label style={{fontWeight:700}}>Edit options (max 100, one per line)</label>
        <textarea value={input} onChange={e=>applyInput(e.target.value)} rows={6} style={{width:'100%',marginTop:6,padding:10,borderRadius:12,border:'1px solid #d1d5db'}} />
        <div style={{display:'flex',gap:8,marginTop:8}}><input value={customName} onChange={e=>setCustomName(e.target.value)} placeholder="Add one option" style={{flex:1,padding:10,borderRadius:10,border:'1px solid #d1d5db'}} /><button onClick={addRandom} style={{padding:'10px 16px',borderRadius:10,background:'#111827',color:'#fff',border:'none',fontWeight:700}}>Add</button></div>
        <div style={{display:'flex',gap:8,marginTop:8,flexWrap:'wrap'}}><button onClick={()=>{const l=[...items]; l.sort(()=>Math.random()-0.5); setItems(l); setInput(l.join('\n'))}} style={{padding:'10px 14px',borderRadius:10,border:'1px solid #d1d5db',background:'#fff'}}>Shuffle</button><button onClick={()=>{setItems(PRESETS[tab]); setInput(PRESETS[tab].join('\n'))}} style={{padding:'10px 14px',borderRadius:10,border:'1px solid #d1d5db',background:'#fff'}}>Reset</button></div>
      </div>
    </div>
    {winner&&<div style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.5)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:50,padding:16}}><div style={{background:'#fff',borderRadius:20,padding:24,width:'100%',maxWidth:380,textAlign:'center',position:'relative'}}>🎉🎉🎉<button onClick={()=>setWinner(null)} style={{position:'absolute',top:10,right:12,border:'none',background:'transparent',fontSize:22}}>✕</button><div style={{fontSize:13,color:'#6b7280'}}>WINNER</div><div style={{fontSize:30,fontWeight:900,margin:'8px 0'}}>{winner}</div><p style={{fontSize:13,color:'#6b7280'}}>Fun pick only — not a fate or fortune.</p><button onClick={()=>{setWinner(null); setTimeout(spin,80)}} style={{padding:'12px 22px',borderRadius:999,background:'#f97316',color:'#fff',border:'none',fontWeight:800}}>Spin Again</button></div></div>}
    <div id="info" style={{marginTop:36,borderTop:'1px solid #e5e7eb',paddingTop:18}}>
      <div style={{display:'flex',gap:10,justifyContent:'center',flexWrap:'wrap'}}>{(['about','privacy','terms','disclaimer'] as const).map(k=><button key={k} onClick={()=>setShow(show===k?null:k)} style={{textTransform:'capitalize',padding:'9px 14px',borderRadius:999,border:'1px solid #d1d5db',background:show===k?'#111827':'#fff',color:show===k?'#fff':'#111'}}>{k}</button>)}</div>
      {show==='about'&&<div><h2>About Wheela</h2><p>Wheela is a free, fun spin wheel picker. Use it for dinner ideas, team picks, classroom picks, and friendly games. It is designed for fair, random picks for fun.</p><p>Wheela does not offer gambling, fortune-telling, or life-decision advice. For serious decisions, do Istikhara and talk to trusted people.</p></div>}
      {show==='privacy'&&<div><h2>Privacy Policy</h2><p>Wheela runs in your browser. Your wheel options are not sent to a server by Wheela. No account is required. No name, email, or contact is collected on this page.</p></div>}
      {show==='terms'&&<div><h2>Terms</h2><p>Use Wheela for fun and fair choices. Do not use it for gambling, betting, fortune-telling, or to decide serious life matters. You are responsible for how you use the result.</p></div>}
      {show==='disclaimer'&&<div><h2>Disclaimer</h2><p>Results are random and for entertainment only. They are not advice, prediction, or a religious ruling. For important decisions, seek knowledge, advice, and Istikhara.</p></div>}
      <p style={{textAlign:'center',fontSize:13,color:'#6b7280',marginTop:24}}>© Wheela — Fun, fair picks only. No gambling. No fortune-telling. For serious decisions, do Istikhara.</p>
    </div>
  </div>
}
