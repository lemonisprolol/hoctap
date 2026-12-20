import {getStore} from '@netlify/blobs'
import {getUser} from '@netlify/identity'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
export const config={path:['/api/progress','/api/usage','/admin','/admin/','/api/admin']}
const headers={'Cache-Control':'private, no-store','X-Frame-Options':'DENY','Cross-Origin-Resource-Policy':'same-origin','X-Content-Type-Options':'nosniff'}
const send=(body,status=200)=>Response.json(body,{status,headers})
const hash=s=>createHash('sha256').update(s).digest('hex')
const day=86400000,hour=3600000,offset=7*hour
const date=t=>new Date(t+offset).toISOString().slice(0,10)
const metrics=['views','seconds','questions','exams']
const empty=()=>({views:0,seconds:0,questions:0,exams:0})
const sum=(a,b)=>metrics.forEach(k=>a[k]+=b[k])
const read=(db,k)=>db.getWithMetadata(k,{type:'json'})
function valid(m){
 return [m?.browser,m?.id].every(x=>typeof x==='string'&&/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(x))&&metrics.every((k,i)=>Number.isInteger(m[k])&&m[k]>=0&&m[k]<=[1,60,200,1][i])&&metrics.some(k=>m[k])
}
async function collect(db,m,account){
 if(!valid(m))return send({},400)
 const t=Date.now(),slot=Math.floor(t/hour)*hour
 const key=['events',date(t),slot,m.browser,account||'guest'].join('/')
 for(let i=0;i<5;i++){
  const old=await read(db,key)
  const data=old?.data||{...empty(),ids:[]}
  if(data.ids.includes(m.id))return new Response(null,{status:204,headers})
  sum(data,m);data.ids.push(m.id)
  const {modified}=await db.setJSON(key,data,old?{onlyIfMatch:old.etag}:{onlyIfNew:true})
  if(modified)return new Response(null,{status:204,headers})
 }
 return send({},409)
}
async function report(db,days){
 if(![1,7,30].includes(days))return send({},400)
 const now=Date.now(),from=Math.floor((now+offset)/day)*day-offset-(days-1)*day,step=days===1?hour:day
 const totals=[0,1,2].map(member=>({...empty(),member,browsers:new Set(),users:new Set()})),series=new Map()
 const keys=[]
 for(let t=from;t<=now;t+=day){
  const list=await db.list({prefix:'events/'+date(t)+'/'})
  keys.push(...list.blobs.map(b=>b.key))
 }
 async function consume(){
  while(keys.length){
   const key=keys.pop(),[,,stamp,browser,uid]=key.split('/')
   const data=await db.get(key,{type:'json'})
   if(!data)continue
   const member=Number(uid!=='guest'),slot=Math.floor((Number(stamp)-from)/step)
   const id=slot+'-'+member
   if(!series.has(id))series.set(id,{slot,member,...empty()})
   sum(series.get(id),data)
   for(const a of [totals[member],totals[2]]){
    sum(a,data);a.browsers.add(browser);if(member)a.users.add(uid)
   }
  }
 }
 await Promise.all(Array.from({length:8},consume))
 for(const a of totals){a.browsers=a.browsers.size;a.users=a.users.size}
 return send({now,from,step,totals,series:[...series.values()],saved:(await db.list({prefix:'progress/'})).blobs.length})
}
export async function route(r,user,db,ownerId){
 const url=new URL(r.url),p=url.pathname
 const account=user?.id?hash(user.id):null
 const admin=Boolean(account&&ownerId&&user.id===ownerId)
 if(p==='/admin'||p==='/admin/'||p==='/api/admin'){
  if(!admin){
   if(!account&&p!=='/api/admin')return new Response(null,{status:302,headers:{...headers,Location:'/?login'}})
   return send({},account?403:401)
  }
  if(r.method!=='GET')return send({},405)
  if(p==='/api/admin')return report(db,Number(url.searchParams.get('days')))
  return new Response(readFileSync('worker/admin.html'),{headers:{...headers,'Content-Type':'text/html; charset=utf-8'}})
 }
 const usage=p==='/api/usage'
 if(!usage&&p!=='/api/progress')return send({},404)
 if(!usage&&!account)return send({},401)
 const key='progress/'+account
 if(!usage&&r.method==='GET'){
  const row=await db.get(key,{type:'json'})
  return send({account,admin,email:user.email||'',revision:0,updated:0,data:null,...row})
 }
 if(r.method!=='POST')return send({},405)
 if(r.headers.get('origin')!==url.origin||r.headers.get('x-quydao')!==(usage?'usage':'sync')||r.headers.get('content-type')!=='application/json')return send({},403)
 const cap=usage?512:1450000
 if(+r.headers.get('content-length')>cap)return send({},413)
 const raw=await r.arrayBuffer()
 if(raw.byteLength>cap)return send({},413)
 let msg
 try{msg=JSON.parse(new TextDecoder().decode(raw))}catch{return send({},400)}
 if(usage)return collect(db,msg,account)
 if(msg?.account!==account)return send({},403)
 const {revision,data}=msg
 if(!Number.isSafeInteger(revision)||revision<0||!Array.isArray(data?.logs)||data.logs.length>100||!data.stats||typeof data.stats!=='object')return send({},400)
 const row=await read(db,key)
 if(revision!==(row?.data.revision||0))return send(row?.data||{revision:0,data:null},409)
 const next={revision:revision+1,updated:Date.now()}
 const {modified}=await db.setJSON(key,{...next,data},row?{onlyIfMatch:row.etag}:{onlyIfNew:true})
 return modified?send(next):send(await db.get(key,{type:'json'}),409)
}
export default async r=>route(r,await getUser(),getStore({name:'quydao-v1',consistency:'strong'}),process.env.QUYDAO_OWNER_ID)
