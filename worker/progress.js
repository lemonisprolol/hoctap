const reply=(value,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin'}})
export async function progress(req,db,admin=false){
 const uid=req.headers.get('oai-authenticated-user-id')
 if(!uid)return reply({signedIn:false},401)
 const account=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(uid))),b=>b.toString(16).padStart(2,'0')).join('')
 const read=()=>db.prepare('SELECT revision,payload,updated_at FROM study_progress WHERE owner_id=?').bind(uid).first()
 if(req.method==='GET'){
  const row=await read()
  return reply({account,admin,email:req.headers.get('oai-authenticated-user-email')||'',revision:row?.revision||0,updated:row?.updated_at||0,data:row?JSON.parse(row.payload):null})
 }
 if(req.method!=='POST')return reply({},405)
 if((req.headers.get('origin')!==new URL(req.url).origin&&req.headers.get('sec-fetch-site')!=='same-origin')||req.headers.get('x-quydao')!=='sync'||req.headers.get('content-type')!=='application/json')return reply({},403)
 const max=1450000
 if(Number(req.headers.get('content-length'))>max)return reply({},413)
 const bytes=await req.arrayBuffer()
 if(bytes.byteLength>max)return reply({},413)
 let msg
 try{msg=JSON.parse(new TextDecoder().decode(bytes))}catch{return reply({},400)}
 if(msg?.account!==account)return reply({},403)
 const {revision,data}=msg
 if(!Number.isSafeInteger(revision)||revision<0||!Array.isArray(data?.logs)||data.logs.length>100||typeof data.stats!=='object')return reply({},400)
 const payload=JSON.stringify(data),now=Date.now()
 const out=revision===0?
 await db.prepare('INSERT INTO study_progress(owner_id,revision,payload,updated_at) VALUES(?,1,?,?) ON CONFLICT(owner_id) DO NOTHING').bind(uid,payload,now).run():
 await db.prepare('UPDATE study_progress SET revision=revision+1,payload=?,updated_at=? WHERE owner_id=? AND revision=?').bind(payload,now,uid,revision).run()
 if(!out.meta.changes){const row=await read();return reply({revision:row.revision,data:JSON.parse(row.payload)},409)}
 return reply({revision:revision+1,updated:now})
}
