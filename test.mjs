import test from 'node:test'
import assert from 'node:assert/strict'
import {items,keys,readNumber,label,next,route,lesson,testKey,audit,auditChoices} from './engine.mjs'
test("input units and bounds",()=>{
 for(const a of ['','e3','  ','1.2.3','100.12','-5','1e1','NaN',null]) assert.equal(readNumber(a),null)
 for(const a of ['0','26','26.0','0.26',' 50 ','100.000']) assert.equal(readNumber(a),Number(a))
 assert.throws(()=>keys([4,0,2,3,'P']))
})
test("surface and diagnostic answers",()=>{
 assert.deepEqual(Object.values(items).map(r=>{const {P,S}=keys(r);return [P,S]}),[[50,50],[26,50],[52,40],[68,60],[68,60]])
 assert.equal(label('E',50,'S'),'-')
 assert.equal(label('Q1',26,'P'),'P')
 assert.equal(label('Q1',50,'P'),'X')
 assert.equal(label('Q1',50,'S'),'S')
 assert.equal(label('Q1',null,'?'),'?')
 assert.equal(label('Q1',26,'R'),'X')
})
test("all terminal response paths",()=>{
 const tallies={fit:0,equal:0,pool:0,hold:0}
 const tags='PSX?'
 for(const a of tags) for(const b of tags)for(const c of next(a,b)?tags:[null])tallies[route(a,b,c)]++
 assert.deepEqual(tallies,{fit:1,equal:1,pool:1,hold:19})
 assert.equal(next('S','S'),'Q3P');assert.equal(next('P','P'),'Q3S')
 assert.equal(route('S','S','P'),'hold')
})
test("two stores and ten tickets",()=>{
 for(let k=0;k<=10;k++){
 const t=lesson(k)
 assert.equal(t.chance===50,k===5); assert.equal(t.a===t.b,k===1)
 assert.ok(Math.abs(8*t.a+18*t.b-t.chance/100)<1e-9)
 }
 for(const x of [-1,10.1,11])assert.throws(()=>lesson(x))
})
test("all triples, including zeros",()=>{
 let n=0,half=0,per=0
 for(let a=0;a<=12;a++)for(let b=0;b<=12-a;b++){
 let x=audit([a,b,12-a-b]); n++;half+=x.half;per+=x.fair
 }
 assert.deepEqual([n,half,per],[91,7,1])
 assert.deepEqual(auditChoices.map(x=>audit(x).fair),[false,true,false])
 assert.ok(auditChoices.every(x=>audit(x).half))
})
test("transfer items",()=>{
 const ids=['T1','T2','D1','D2']
 assert.deepEqual(ids.map(i=>testKey(i).value),[6,4,8,7])
 assert.deepEqual(ids.map(i=>testKey(i).method),['P','S','P','S'])
})
