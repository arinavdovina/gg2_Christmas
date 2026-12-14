'use strict';
const Engine=(()=>{
const D=typeof module!=='undefined'?require('./data/questions.js'):QuestData;
const seq=n=>Array.from({length:n},(_,i)=>i);
function shuffle(arr){
 let a=arr.slice();
 for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
const pick=a=>a[Math.floor(Math.random()*a.length)]
const encode=w=>Array.from(w,c=>c.charCodeAt(0)-64)
const norm=x=>String(x).trim().toLowerCase().replace(/[’‘]/g,"'").replace(/[.!?]+$/,'').trim().replace(/\s+/g,' ')
function evaluate(q,x){
 if(q.kind==='tree')return Array.isArray(x)&&x.length===2&&x.every((v,i)=>v===q.answerKey[i])
 return [q.answerKey].flat().some(v=>norm(v)===norm(x))
}
// Points of the projective plane of order 3, plus the line at infinity.
function deck(){
 let lines=[]
 for(let m=0;m<3;m++)for(let b=0;b<3;b++)lines.push([...seq(3).map(x=>3*x+(m*x+b)%3),9+m])
 for(let x=0;x<3;x++)lines.push([3*x,3*x+1,3*x+2,12])
 return [...lines,[9,10,11,12]]
}
const prep=q=>{
 let out={...q}
 if(q.kind==='choice')out.options=shuffle([q.answerKey,...q.other])
 if(q.kind==='order'){
  let words=q.answerKey.replace(/[.?]/g,'').split(' ')
  out.tokens=shuffle(words)
  if(out.tokens.join(' ')===words.join(' '))out.tokens.push(out.tokens.shift())
 }
 return out
}
function balance(list){
 const bags={}
 for(const q of list){
  if(!q.options)continue
  const n=q.options.length
  if(!bags[n]?.length)bags[n]=shuffle(seq(n))
  q.options.splice(q.options.indexOf(q.answerKey),1)
  q.options.splice(bags[n].pop(),0,q.answerKey)
 }
 return list
}
function make(id){
 const t=D.tech
 if(id==='flash')return shuffle(seq(12)).map(i=>{
  let pool=shuffle(seq(12).filter(n=>n!==i)).slice(0,10)
  let a=pick(seq(12)),b=pick(seq(12).filter(n=>Math.floor(n/4)!==Math.floor(a/4)))
  let cells=seq(12).map(n=>n===a||n===b?i:pool.pop())
  return {cells,item:i,answerKey:a,prompt:t[i].clue+' Find it on the '+['top','middle','bottom'][Math.floor(a/4)]+' shelf.',hint:'Check the device AND the shelf. Count the shelves from the top.'}
 })
 if(id==='match'){
  let lines=deck(),symbols=shuffle(seq(13))
  return balance(shuffle(seq(13)).slice(0,12).map(i=>{
   let [a,b]=shuffle(lines.filter(line=>line.includes(i))).slice(0,2).map(l=>shuffle(l.map(n=>symbols[n])))
   let n=symbols[i],other=shuffle([...a,...b].filter(x=>x!==n)).slice(0,2)
   return {a,b,answerKey:n,options:shuffle([n,...other]),hint:'Look at one picture at a time. Can you see it on the other card?'}
  }))
 }
 if(id==='elf')return shuffle(D.elves).map(e=>({...e,clues:shuffle(e.clues),grid:shuffle(seq(12)),hint:'Check the hat, hair and glasses. Keep the elf that matches all three clues.'}))
 if(id==='tree')return shuffle(D.tree).map(q=>({...q,kind:'tree',tray:shuffle([q.answerKey[0],...shuffle(seq(12).filter(i=>i!==q.answerKey[0])).slice(0,3)])}))
 if(id==='bake')return balance(D.bake.map(prep))
 if(id==='pan')return balance(shuffle(seq(6)).flatMap(zone=>D.pan[zone].questions.map(q=>({...prep(q),zone}))))
 if(id==='vault'){
  const digits=shuffle(seq(10)).concat(shuffle(seq(10)).slice(0,2))
  return balance(shuffle(D.vault).map((q,n)=>({...prep(q),digit:digits[n]})))
 }
 if(id==='exam'){
  let groups=[[0,1,2,3],[4,5,6,7],[8,9,10,11],[12,13,14,15],[16,17,18,19],[20,21,22,23,24]]
  let list=shuffle(groups.flatMap((a,group)=>shuffle(a).slice(0,2).map(i=>({...prep(D.exam[i]),group,index:i}))))
  // Force at least one production task and one word-order task.
  if(!list.some(q=>q.kind==='order'))list[list.findIndex(q=>q.group===3)]={...prep(D.exam[12]),group:3,index:12}
  if(!list.some(q=>q.kind==='type'))list[list.findIndex(q=>q.group===0)]={...prep(D.exam[2]),group:0,index:2}
  return balance(list)
 }
 throw Error('Unknown activity')
}
function start(i=0,solo=false){
 let word=pick(Object.keys(D.wishes))
 return {i,solo,word,codes:[],results:[],...stage(i)}
}
function stage(i){
 return {i,round:0,items:make(D.games[i].id),phase:'intro',missed:[],elapsed:0,part:{},wheels:[0,0,0],locks:0}
}
function fail(s){
 if(!s.missed.includes(s.round)){
  s.missed.push(s.round)
  if(D.games[s.i].id==='exam'){
   const i=s.items.findIndex((x,n)=>n>s.round&&x.group===s.items[s.round].group)
   if(i>s.round+1)s.items.splice(s.round+1,0,s.items.splice(i,1)[0])
  }
 }
}
function advance(s){
 s.round++;s.part={}
 let id=D.games[s.i].id
 if(id==='vault'&&s.round%4===0){s.phase='lock';s.wheels=[0,0,0,0]}
 else if(s.round===12)s.phase='result'
 else s.phase='play'
}
function unlock(s){
 if(s.phase!=='lock'||s.round!==(s.locks+1)*4||s.items.slice(s.round-4,s.round).some((q,i)=>q.digit!==s.wheels[i]))return false
 s.locks++;s.phase=s.locks===3?'result':'play';return true
}
function enter(s,n){
 if(s.phase!=='code'||s.codes.length!==s.i||Number(n)!==encode(s.word)[s.i])return false
 s.codes.push(Number(n));s.results.push(12-s.missed.length)
 if(s.i===7)s.phase='decode';else Object.assign(s,stage(s.i+1))
 return true
}
return {seq,shuffle,encode,norm,evaluate,deck,make,start,stage,advance,fail,unlock,enter}
})()
if(typeof module!=='undefined')module.exports=Engine;
