'use strict'
const assert=require('node:assert/strict')
const fs=require('node:fs')
const D=require('../data/questions.js'),E=require('../engine.js')
const words=Object.keys(D.wishes)
assert.equal(words.length,10)
for(let word of words){
 assert.match(word,/^[A-Z]{8}$/)
 assert.equal(E.encode(word).map(n=>String.fromCharCode(n+64)).join(''),word)
}
assert.equal(D.exam.length,25)
assert.equal(D.games.length,8)
assert.equal(D.elves.length,12)
assert.equal(new Set(D.elves.map(e=>[e.hat,e.hair,e.specs].join())).size,12)
const lines=E.deck()
assert.equal(lines.length,13)
for(let a of lines){
 assert.equal(new Set(a).size,4)
 for(let b of lines)if(a!==b)assert.equal(a.filter(n=>b.includes(n)).length,1)
}
assert(E.evaluate({answerKey:'isn’t'}," Isn't. "))
assert(!E.evaluate({answerKey:'isn’t'},'is'))
let seen=new Set()
for(let run=0;run<500;run++){
 let s=E.start()
 seen.add(s.word)
 for(let g of D.games){
  const list=s.items
  assert.equal(list.length,12)
  assert.equal(s.phase,'intro')
  s.phase='play'
  const ids=new Set()
  for(let q of list){
   assert(E.evaluate(q,Array.isArray(q.answerKey)&&q.kind!=="tree"?q.answerKey[0]:q.answerKey))
   assert(!E.evaluate(q,'wrong!'))
   if(q.options){
    assert.equal(new Set(q.options).size,q.options.length)
    assert.equal(q.options.filter(x=>E.evaluate(q,x)).length,1)
   }
   if(q.kind==='order')assert.deepEqual([...q.tokens].sort(),q.answerKey.replace(/[.?]/g,'').split(' ').sort())
   if(g.id==='flash'){
    let n=q.answerKey
    assert.equal(q.cells[n],q.item)
    assert.equal(q.cells.filter(i=>i===q.item).length,2)
    assert.equal(q.cells.filter((v,i)=>v===q.item&&Math.floor(i/4)===Math.floor(n/4)).length,1)
    ids.add(q.item)
   }
   if(g.id==='match'){assert.deepEqual(q.a.filter(i=>q.b.includes(i)),[q.answerKey]);ids.add(q.answerKey)}
   if(g.id==='tree'){
    let [i,n]=q.answerKey;ids.add(n);assert(q.tray.includes(i));assert.equal(new Set(q.tray).size,4)
    assert(!E.evaluate(q,[i,0]));assert(!E.evaluate(q,[(i+1)%12,n]))
   }
   if(g.id==='elf'){assert.equal(new Set(q.grid).size,12);ids.add(q.name)}
   if(g.id==='exam')ids.add(q.index)
   if(g.id==='vault')assert(q.digit>=0&&q.digit<=9)
  }
  if(ids.size)assert.equal(ids.size,12)
  if(g.id==='exam'){
   for(let i=0;i<6;i++)assert.equal(list.filter(q=>q.group===i).length,2)
   assert.equal(new Set(list.map(q=>q.kind)).size,3)
  }
  if(g.id==='pan'){
   assert.equal(new Set(list.map(q=>q.zone)).size,6)
   for(let i=0;i<12;i+=2)assert.equal(list[i].zone,list[i+1].zone)
  }
  E.fail(s);E.fail(s)
  assert.equal(s.missed.length,1)
  for(let j=0;j<12;j++){
   E.advance(s)
   if(s.phase==='lock'){
    let code=s.items.slice(s.round-4,s.round).map(q=>q.digit)
    s.wheels=code.slice();s.wheels[0]=(s.wheels[0]+1)%10
    assert(!E.unlock(s))
    s.wheels=code;assert(E.unlock(s))
   }
  }
  assert.equal(s.phase,'result')
  s.phase='code'
  assert(!E.enter(s,0))
  assert(E.enter(s,E.encode(s.word)[s.i]))
  s=JSON.parse(JSON.stringify(s))
 }
 assert.equal(s.phase,'decode');assert.deepEqual(s.codes,E.encode(s.word))
 assert.equal(s.results.reduce((a,b)=>a+b),88)
}
assert.equal(seen.size,10)
for(let q of [...D.vault,...D.exam,...D.bake,...D.pan.flatMap(z=>z.questions)]){
 assert(q.hint&&q.prompt)
 for(let a of [q.answerKey].flat())assert(E.evaluate(q,a))
 for(let a of q.other)assert(!E.evaluate(q,a))
}
for(let i=0;i<6;i++)assert(fs.statSync(__dirname+'/../assets/message'+i+'.wav').size>10000)
console.log('PASS: 500 complete paths, 48,000 rounds, 1,500 locks, 78 card pairs, 10 wishes.')
