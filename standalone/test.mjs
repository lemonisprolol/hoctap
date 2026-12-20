import {route} from '../netlify/functions/quydao.mjs'
import assert from 'node:assert/strict'
const store=new Map()
const db={
 get:key=>structuredClone(store.get(key)?.data??null),
 getWithMetadata:key=>structuredClone(store.get(key)),
 setJSON(key,data,opt){
  const old=store.get(key)
  if(old?old.etag!==opt.onlyIfMatch:!opt.onlyIfNew)return {modified:false}
  store.set(key,{data,etag:crypto.randomUUID()});return {modified:true}
 },
 list:({prefix})=>({blobs:[...store.keys()].filter(k=>k.startsWith(prefix)).map(key=>({key}))})
}
const origin='https://demo.netlify.app'
const request=(id,path,msg)=>route(new Request(origin+path,{headers:{origin,'oai-authenticated-user-id':'owner','content-type':'application/json','x-quydao':path==='/api/usage'?'usage':'sync'},...msg&&{method:'POST',body:JSON.stringify(msg)}}),id?{id}:null,db,'owner')
for(const id of [null,'member','owner']){
 assert.equal((await request(id,'/api/admin?days=1')).status,id==='owner'?200:id?403:401)
 assert.equal((await request(id,'/admin')).status,id==='owner'?200:id?403:302)
}
const p='/api/progress'
const {account}=await (await request('member',p)).json()
const msg={account,revision:0,data:{logs:[],stats:{}}}
assert.equal((await request('owner',p,msg)).status,403)
assert.equal((await request('member',p,msg)).status,200)
assert.equal((await request('member',p,msg)).status,409)
assert.equal((await request('member',p,{...msg,revision:1})).status,200)
const event={id:crypto.randomUUID(),browser:crypto.randomUUID(),views:1,questions:3,seconds:30,exams:0}
for(const id of [null,null,'member'])assert.equal((await request(id,'/api/usage',event)).status,204)
const r=await (await request('owner','/api/admin?days=7')).json()
assert.deepEqual(r.totals[2],{member:2,views:2,questions:6,exams:0,seconds:60,browsers:1,users:1})
assert.equal(r.saved,1)
console.log('PASS standalone routes, access, sync conflicts and dashboard')
