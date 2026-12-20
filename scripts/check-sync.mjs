import { DatabaseSync } from 'node:sqlite'
import { progress } from '../worker/progress.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import vm from 'node:vm'
const sql=new DatabaseSync(':memory:')
sql.exec(fs.readFileSync('drizzle/0000_progress.sql','utf8'))
const db={prepare(query){const st=sql.prepare(query);return {bind(...args){return {first:()=>st.get(...args),run:()=>({meta:st.run(...args)})}}}}}
function call(uid,opts={},origin='https://test.example'){
 const headers={'origin':origin,...opts.headers}
 if(uid)headers['oai-authenticated-user-id']=uid
 return progress(new Request('https://test.example/api/progress',{...opts,headers}),db)
}
assert.equal((await call(null)).status,401)
assert.equal((await call('a',{method:'POST'},'https://foreign.example')).status,403)
async function device(uid,guest){
 const els={},storage=new Map()
 const element=id=>id==='lap'?null:els[id]??={innerHTML:'',open:false,close(){this.open=false},showModal(){this.open=true}}
 if(guest)storage.set('quydao1',JSON.stringify(guest))
 const ctx=vm.createContext({document:{getElementById:element,addEventListener(){},querySelector:element},window:{addEventListener(){},scrollTo(){}},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},fetch:(_,opts)=>call(uid,opts),crypto,AbortSignal,setInterval(){},setTimeout(){},clearTimeout(){},console})
 for(let name of ['bank','phy','app','catalog','original','topics','unified','variants','learn','merge','account'])await vm.runInContext(fs.readFileSync('public/'+name+'.js','utf8'),ctx,{filename:name})
 assert.match(els.app.innerHTML,/823/)
 return s=>vm.runInContext(s,ctx)
}
const guest=await device(null,{stats:{1:true},notes:{1:'old'},logs:[]})
assert(guest('state.stats[1]'))
const a=await device('a',guest('state'))
await a('join7()')
assert(a('state.stats[1]'))
const b=await device('a'),c=await device('c')
assert.equal(b('state.notes[1]'),'old');assert(!c('state.stats[1]'))
assert(await a("favorite(2);record('pdf1_1_3',false);save();syncNow()"))
assert(await b("record('A103',true);state.notes[7]='new';save();syncNow()"))
assert(b('state.saved[2] && ds.results["1_1_3"]===false'))
await a('syncNow(true)')
assert.equal(a('state.notes[7]'),'new')
assert(a("state.reps.A103.ok"))
await a("mixStart('Boyle',[0,1]);mixGo(1);syncNow()")
await b('syncNow(true)')
assert.equal(b("state.mix.pos"),1)
await b("start('test',[0],true);choose(0,0);finish();syncNow()")
const d=await device('a')
assert.equal(d('state.logs.length'),1)
assert.equal(d('state.stats[0]'),true)
assert.equal((await call('c')).status,200)
assert.equal((await (await call('c')).json()).data,null)
console.log('PASS guest, account isolation, import, concurrent clients, progress, notes, favorites, PDF, Phy, exam, resume')
