import { DatabaseSync } from 'node:sqlite'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {admin,collect} from '../worker/usage.js'
const sql=new DatabaseSync(':memory:')
for(const f of ['0000_progress','0001_usage'])sql.exec(readFileSync('drizzle/'+f+'.sql','utf8'))
const env={QUYDAO_OWNER_EMAIL:'me@example.com',DB:{prepare(q){
 const s=sql.prepare(q)
 return {first:()=>s.get(),bind:(...args)=>({run:()=>s.run(...args),all:()=>({results:s.all(...args)})})}
}}}
const origin='https://test.example'
const req=(id,email,msg)=>new Request(origin+'/api/admin?days=7',{headers:{origin,'content-type':'application/json','x-quydao':'usage','oai-authenticated-user-id':id,'oai-authenticated-user-email':email},...msg&&{method:'POST',body:JSON.stringify(msg)}})
const me=req('1',env.QUYDAO_OWNER_EMAIL)
for(const r of [req('',''),req('2','someone@example.com'),req('',env.QUYDAO_OWNER_EMAIL),req('1','')]){
 assert.ok([401,403].includes((await admin(r,env)).status))
 assert.ok(!(await (await admin(r,env,'SECRET')).text()).includes('SECRET'))
}
assert.equal((await admin(me,{})).status,403)
assert.equal(await (await admin(me,env,'SECRET')).text(),'SECRET')
const m={browser:crypto.randomUUID(),id:crypto.randomUUID(),views:1,seconds:10,questions:2,exams:0,account:'fake'}
for(let i=0;i<2;i++)assert.equal((await collect(req('','',m),env.DB)).status,204)
await collect(req('2','x',{...m,id:crypto.randomUUID()}),env.DB)
const data=await (await admin(me,env)).json()
assert.equal(data.totals.length,3)
assert.deepEqual(data.totals.find(x=>x.member===2),{member:2,browsers:1,users:1,views:2,seconds:20,questions:4,exams:0})
assert.equal(data.series.length,2)
new Function(readFileSync('worker/admin.html','utf8').split('<script>')[1].split('</script>')[0])
console.log('PASS owner, guest, denied other, missing secret, deduplication, split, totals, script syntax')
