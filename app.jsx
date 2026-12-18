import React,{useState,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {items,transfer,readNumber,keys,label,next,route,lesson,testKey,audit,auditChoices} from './engine.mjs'

const params=new URLSearchParams(location.search)
const code=params.get('code')||''
const arm=params.get('arm')||'A'
const follow=params.get('visit')==='2'
const pilot=/^[A-Z0-9]{6}$/.test(code)&&['A','B'].includes(arm)
const invalid=(!pilot&&(params.has('arm')||params.has('code')||params.has('visit')))
const sessionKey=['who-counts-v1',pilot?code:'practice',arm,follow?'D':'T'].join('.')
const shuffle=a=>Math.random()<0.5?a:[...a].reverse()
const fresh=()=>({version:'1.0',mode:pilot?'pilot':'practice',code:pilot?code:null,arm,visit:follow?2:1,
 page:pilot?'Consent':'E',start:pilot?null:Date.now(),order:follow?shuffle(['D1','D2']):shuffle(['T1','T2']),
 choices:shuffle(['P','S']),answers:{},tries:[],diagnosis:null,end:null})
function load(){
 try {return JSON.parse(localStorage.getItem(sessionKey))||fresh()}catch{return fresh()}
}
const guide={
 fit:['You switched between the two rules.','Can the same records support both answers? Try changing the draw.'],
 equal:['You averaged store rates in both questions about people.','Count the people first. Eight plus eighteen makes 26 out of 100.'],
 pool:['You counted people in both questions about stores.','Try giving each store half the tickets, regardless of its size.'],
 hold:['There is no clear pattern yet.','Start at Store A. Eight of ten people used a coupon, so its rate is 80%. Now compare the two draws.']
}
function Mark(){return <svg width="35" height="35" viewBox="0 0 40 40" aria-hidden="true"><rect x="1" y="1" width="38" height="38" rx="12" fill="#113d39"/><path d="M9 11h22v6a3 3 0 0 0 0 6v6H9v-6a3 3 0 0 0 0-6z" fill="#d6f57f"/><path d="M23 12v16" stroke="#113d39" strokeWidth="2" strokeDasharray="2 2"/></svg>}
function Stores({id='Q1'}){
 const [u,n,v,m]=items[id]
 return <div className="stores">{[[u,n,'A'],[v,m,'B']].map(([x,y,letter],i)=>
 <div key={i} className="store"><div className={'tag c'+i}>{letter}</div>
 <div><b>Store {letter}</b><small>{x} of {y} redeemed</small></div><strong>{100*x/y}%</strong>
 <div className="track"><div className={'c'+i} style={{width:(100*x/y)+'%'}}></div></div>
 </div>)}</div>
}
function Choices({values,value,set,title}){
 return <fieldset><legend>{title}</legend><div className="choices">{values.map(([k,t])=>
 <button type="button" key={k} className={'option '+(value===k?'chosen':'')} aria-pressed={value===k} onClick={()=>set(k)}>{t}</button>)}</div></fieldset>
}
function Question({s,commit,update}){
 const id=s.page, t=transfer[id], entry=id==='E'
 const [raw,setRaw]=useState(''),n=s.lock?.id===id?s.lock.value:null,[method,set]=useState('')
 const valid=readNumber(raw)!==null
 const q=t?t[8]:items[id][4]==='P'?'What percent of all recipients used their coupon?':'Give each store equal weight. What is the mean of the two store rates?'
 const unit=t?t[7]:'%'
 const options=t?{P:t[3]+' : '+t[5],S:'1 : 1',R:t[5]+' : '+t[3]}:{P:'I pooled all the people.',S:'I averaged the two rates.',R:'I used another method.'}
 const seq=s.order.indexOf(id)
 const save=(x,m)=>commit(id,{value:x,method:m})
 return <div>
 <div className="eyebrow">{entry?'WARM-UP  /  COUPON CAMPAIGN':t?(follow?'RETURN VISIT':'NEW CONTEXT')+'  /  '+(seq+1)+' OF 2':'CHECK YOUR RULE  /  '+id.slice(1,2)}</div>
 <h1>{q}</h1>
 {!t?<><p>Each person received one coupon at one store. {entry?'This example uses fictional records.':'Here is a new campaign.'}</p><Stores id={id}/></>:
 <div className="stores">{[0,1].map(i=><div className="store" key={i}><div className={'tag c'+i}>{i?'B':'A'}</div><div><b>{t[i+1]}</b>
 <small>{t[3+2*i]} {({T1:'students',T2:'deliveries',D1:'files',D2:'members'})[id]}</small></div><strong>{t[4+2*i]} {unit}</strong></div>)}</div>}
 {n===null?<form onSubmit={e=>{e.preventDefault();if(!valid)return; if(entry)save(readNumber(raw),'-');else update({lock:{id,value:readNumber(raw),at:Date.now()}})}}>
 <label htmlFor="number">Your answer {t?'':'in percent'}</label>
 <div className="inputline"><div className="number"><input id="number" inputMode="decimal" autoComplete="off" value={raw} placeholder={t?'0':'e.g. 35'} onChange={e=>setRaw(e.target.value)}/><b>{unit}</b></div>
 <button className="primary" disabled={!valid}>{entry?'Start the check':'Lock answer'} <span>→</span></button></div>
 {raw&&!valid&&<p className="warning">Enter a number from 0 to 100, with up to three decimal places.</p>}
 {!t&&raw&&valid&&readNumber(raw)<1&&readNumber(raw)>0&&<p className="warning">This means {raw}%, or {100*readNumber(raw)}% if you meant to enter a fraction. Check before locking.</p>}
 <button type="button" className="plain" onClick={()=>save(null,'?')}>I’m not sure</button>
 </form>:<>
 <p className="locked">Your answer <b>{n} {unit}</b></p>
 <Choices title={t?'What weights did you use for A and B?':'How did you calculate it?'} values={[...s.choices,'R','?'].map(k=>[k,k==='?'?'I’m not sure':options[k]])} value={method} set={set}/>
 <div className="actions"><button className="primary" disabled={!method} onClick={()=>save(n,method)}>Continue <span>→</span></button></div>
 </>}
 <p className="quiet">{t?'Feedback comes after the last check.':'Your first answer is saved before feedback.'}</p>
 </div>
}
function TicketStrip({k}){
 return <div className="tickets" role="img" aria-label={k+' tickets for Store A and '+(10-k)+' tickets for Store B'}>{Array.from({length:10},(_,i)=><div key={i} className={'ticket c'+(i<k?0:1)}>{i<k?'A':'B'}</div>)}</div>
}
function ResultBar({k}){
 const {chance,a,b}=lesson(k)
 const pct=x=>(Math.abs(10000*x-Math.round(10000*x))>1e-7?'≈':'')+Number((x*100).toFixed(2))+'%'
 return <div className="odds" aria-live="polite">
 <div><small>Chance of picking a coupon user</small><strong>{chance}%</strong></div>
 <div><small>One person in A</small><strong>{pct(a)}</strong></div>
 <div><small>One person in B</small><strong>{pct(b)}</strong></div></div>
}
function Lab({s,update}){
 const sameStore=s.page==='Store', active=s.arm==='A',target=sameStore?5:1
 const [k,select]=useState(active?(sameStore?3:5):target)
 const last=s.tries.at(-1)
 const shown=!active||last?.page===s.page&&last.k===k
 const solved=shown&&k===target
 const adjust=x=>select(Math.min(10,Math.max(0,x)))
 const advice=guide[s.diagnosis]
 function submit(){
 if(solved)update({page:sameStore?'Person':s.order[0],...(sameStore?{}:{testStart:Date.now()})})
 else update({tries:[...s.tries,{page:s.page,k,at:Date.now()}]})
 }
 return <>
 <div className="eyebrow">THE SAME 100 PEOPLE  /  {sameStore?'01':'02'} OF 02</div>
 <h1>{sameStore?'Make 50% right.':'Give every person the same chance.'}</h1>
 <p>Draw one ticket at random, then pick one person at random from that store.</p>
 <Stores/>
 {sameStore&&<div className="note"><b>{advice[0]}</b> {advice[1]}</div>}
 <div className="work">
 <div className="row"><b>{sameStore?'Give both stores equal chances.':'How many tickets go to Store A?'}</b><span className="fraction">A {k} &nbsp; / &nbsp; B {10-k}</span></div>
 <TicketStrip k={k}/>
 {active&&!solved&&<div className="controls"><button aria-label="Remove an A ticket" onClick={()=>adjust(k-1)} disabled={k===0}>−</button>
 <input type="range" aria-label="Tickets for A" min="0" max="10" step="1" value={k} onChange={e=>adjust(+e.target.value)}/>
 <button aria-label="Add an A ticket" onClick={()=>adjust(k+1)} disabled={k===10}>+</button></div>}
 {shown&&<ResultBar k={k}/>}
 {solved?<p className="explain">{sameStore?<><b>One person in A is 9 times as likely to be picked.</b> Half the chance is shared by just 10 people. The other half is shared by 90. The chance of picking a coupon user is 0.5 × 80% + 0.5 × 20% = 50%.</>:<><b>Now everyone has a 1% chance.</b> A gets one ticket for 10 people. B gets nine for 90. The chance of picking a coupon user is 0.1 × 80% + 0.9 × 20% = 26%.</>}</p>:
 shown&&<p className="explain" role="status">{sameStore?'Try an even split of the ten tickets.':'Try one ticket for every ten people.'}</p>}
 </div>
 <div className="actions"><button className="primary" onClick={submit}>{solved?(sameStore?'Change the rule':'Try new contexts'):'Check this draw'} <span>→</span></button></div>
 </>
}
function Audit({s,commit,update}){
 const [pick,pickOne]=useState(''),[why,setWhy]=useState('')
 const lock=s.lock?.id==='Audit'?s.lock.value:null
 return <><div className="eyebrow">FINAL CHECK  /  THREE STORES</div>
 <h1>Every draw gives 50%. Which one gives everyone equal odds?</h1>
 <p>Draw a ticket, then a person from that store, both uniformly at random. Every option gives a 50% chance of picking a coupon user.</p>
 <div className="triple">{[['A',8,10],['B',20,40],['C',2,10]].map(([l,u,n],i)=><div className="data" key={l}><b>Store {l}</b><strong>{n} people</strong><small>{u} redeemed · {100*u/n}%</small></div>)}</div>
 {lock===null?<><Choices title="Split 12 tickets between A, B and C" values={[['0','4 / 4 / 4'],['1','2 / 8 / 2'],['2','5 / 2 / 5'],['?','Not sure']]} value={pick} set={pickOne}/>
 <div className="actions"><button className="primary" disabled={!pick} onClick={()=>update({lock:{id:"Audit",value:pick,at:Date.now()}})}>Lock this split <span>→</span></button></div></>:<>
 <p className="locked">Your split &nbsp; <b>{auditChoices[lock]?.join(" / ")||"Not sure"}</b></p>
 <Choices title="Why?" values={[[ 'same','Each store gets the same number of tickets.'],['rate','The overall chance stays at 50%.'],['per','Tickets per person are equal across stores.'],['?','I’m not sure.']]} value={why} set={setWhy}/>
 <div className="actions"><button disabled={!why} className="primary" onClick={()=>commit('Audit',{value:lock,method:why})}>Check my choices <span>→</span></button></div></>}</>
}
function exportData(s){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(s,null,2)],{type:'application/json'}))
 a.download='wc-'+(s.code||'practice')+'-v'+s.visit+'.json';a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
function End({s,restart}){
 const log=s.answers
 const scores=s.order.map(k=>log[k].value===testKey(k).value&&log[k].method===testKey(k).method)
 const a=log.Audit
 const auditOK=a&&auditChoices[a.value]&&audit(auditChoices[a.value]).fair&&a.method==='per'
 return <><div className="eyebrow">YOUR FIRST ATTEMPT  /  {follow?'RETURN VISIT':'RESULTS'}</div>
 <h1>{scores.filter(Boolean).length} of 2 new contexts passed.</h1>
 <p>A pass needs both the number and the weights. This is one run of a short lesson.</p>
 {s.order.map((id,i)=>{const t=transfer[id],ans=log[id],w={P:t[3]+' : '+t[5],S:'1 : 1',R:t[5]+' : '+t[3],'?':'unsure'}
 return <div className="review" key={id}><b>{scores[i]?'Pass':'Review'} &nbsp;·&nbsp; {t[0]}</b>
 <p>You chose {ans.value??'—'} {t[7]} and {w[ans.method]}. The target is <b>{testKey(id).value} {t[7]}</b> with weights <b>{w[t[9]]}</b>.</p><small>{t[9]==='P'?'Count every observation equally.':'Give each group equal weight.'}</small></div>})}
 {a&&<div className="review audit"><b>{auditOK?'Pass':'Review'} &nbsp;·&nbsp; Three-store check</b>
 <p>With <b>2 / 8 / 2</b>, each store gets one ticket per five people. Each person has a 1 in 60 chance. All three draws give 50%, so the percentage alone cannot settle it.</p></div>}
 {!follow&&<details><summary>Review the first questions</summary>{Object.entries(log).filter(([id])=>items[id]).map(([id,r])=><p key={id}>{id} &nbsp; You entered {r.value??'—'}%. The target is {keys(items[id])[items[id][4]]}%. {id==='E'?'Both rules worked.':items[id][4]==='P'?'Pool people.':'Average the two rates.'}</p>)}<p>{guide[s.diagnosis][0]}</p></details>}
 <div className="actions">{!pilot&&<button className="plain" onClick={restart}>Try again</button>}<button className="primary" onClick={()=>exportData(s)}>Save my results ↓</button></div>
 <p className="quiet">{pilot?'Save this file to share voluntarily with the facilitator. Nothing is sent automatically.':'Practice data stays in this browser unless you download and share it.'}</p>
 </>
}
function App(){
 const [s,setS]=useState(load)
 const [volatile,warn]=useState(false)
 useEffect(()=>{try{if(!invalid)localStorage.setItem(sessionKey,JSON.stringify(s))}catch{warn(true)}},[s])
 useEffect(()=>{window.scrollTo(0,0);document.querySelector('h1')?.setAttribute('tabindex','-1');document.querySelector('h1')?.focus({preventScroll:true})},[s.page])
 const update=patch=>setS({...s,...patch})
 function commit(id,row){
 if(s.answers[id])return
 const answers={...s.answers,[id]:{...row,lockedAt:s.lock?.at??null,at:Date.now()}}
 const tag=id=>label(id,answers[id].value,answers[id].method)
 let page='End',patch={}
 if(id==='E')page='Q1'
 if(id==='Q1')page='Q2'
 if(['Q2','Q3P','Q3S'].includes(id)){
 const a=tag('Q1'),b=tag('Q2')
 page=id==='Q2'&&next(a,b)||'Store'
 if(page==='Store'){patch.diagnosis=route(a,b,id==='Q2'?null:tag(id));patch.labStart=Date.now()}
 }
 if(s.order[0]===id)page=s.order[1]
 if(s.order[1]===id&&!follow)page='Audit'
 if(page==='End')patch.end=Date.now()
 update({page,answers,lock:null,...patch})
 }
 function restart(){if(window.confirm('Clear this practice run and start again?'))setS(fresh())}
 const stage=['E','Q1','Q2','Q3P','Q3S'].includes(s.page)?1:['Store','Person'].includes(s.page)?2:s.page==='End'?4:s.page==='Consent'?0:3
 return <><header><div className="brand"><Mark/>Who Counts?</div>
 <div className="mode">{pilot?'Study · Visit '+s.visit:'Practice'}{!pilot&&<button onClick={restart}>Restart</button>}</div></header>
 <main><nav aria-label="Lesson progress">{(follow?['New contexts','Results']:['Diagnose','Build a draw','New contexts','Results']).map((name,i)=>
 <div key={name} className={i+(follow?3:1)<=stage?'done':''}><span>{'0'+(i+1)} &nbsp;</span>{name}</div>)}</nav>
 <section key={s.page}>{invalid?<h1>Check your study link.</h1>:s.page==='Consent'?<>
 <div className="eyebrow">OPTIONAL STUDY  /  VISIT {s.visit}</div><h1>Before you begin</h1>
 <p>This short lesson records your study code, version, group, choices and timestamps in this browser. It does not ask for your name or contact details. You can stop at any time. Closing the page may leave a local copy. Clear it using the button below.</p>
 <p>Only share your downloaded file if you choose to participate and have read the facilitator’s study information. Use a code provided by the facilitator. Adults only.</p>
 <button className="primary" onClick={()=>update({start:Date.now(),page:follow?s.order[0]:'E'})}>I agree and want to begin →</button></>:
 s.page==='End'?<End s={s} restart={restart}/>:s.page==='Audit'?<Audit s={s} commit={commit} update={update}/>:['Store','Person'].includes(s.page)?<Lab s={s} update={update}/>:<Question s={s} commit={commit} update={update}/>}
 </section>
 {volatile&&<p role="alert">Browser storage is unavailable. Keep this page open until you save your results.</p>}
 <footer><span>Who Counts? &nbsp; / &nbsp; Weighted means</span>{pilot?<button className="plain" onClick={()=>{if(confirm('Erase this visit from this browser?')){try{localStorage.removeItem(sessionKey)}catch{}setS(fresh())}}}>Clear this visit</button>:<span>Works offline</span>}</footer>
 </main></>
}
createRoot(document.getElementById('root')).render(<App/>)
