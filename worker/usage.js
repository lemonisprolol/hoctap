const uid=r=>r.headers.get('oai-authenticated-user-id')
export function owner(r,env){
 const expected=env.QUYDAO_OWNER_EMAIL?.trim().toLowerCase()
 return !!(uid(r)&&expected&&r.headers.get('oai-authenticated-user-email')?.trim().toLowerCase()===expected)
}
const headers={'Cache-Control':'private, no-store','Cross-Origin-Resource-Policy':'same-origin','X-Frame-Options':'DENY','X-Content-Type-Options':'nosniff'}
const reply=(body,status=200)=>Response.json(body,{status,headers})
export async function collect(r,db){
 if(r.method!=='POST')return reply({},405)
 if((r.headers.get('sec-fetch-site')!=='same-origin'&&r.headers.get('origin')!==new URL(r.url).origin)||r.headers.get('x-quydao')!=='usage'||r.headers.get('content-type')!=='application/json')return reply({},403)
 if(+r.headers.get('content-length')>512)return reply({},413)
 const raw=await r.text()
 if(raw.length>512)return reply({},413)
 let m
 try{m=JSON.parse(raw)}catch{return reply({},400)}
 const {id,browser,views,seconds,questions,exams}=m||{}
 if(![id,browser].every(x=>typeof x==='string'&&/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(x))||
 ![views,seconds,questions,exams].every((x,i)=>Number.isInteger(x)&&x>=0&&x<=[1,60,200,1][i])||!(views+seconds+questions+exams))return reply({},400)
 await db.prepare('INSERT OR IGNORE INTO usage_events VALUES(?,?,?,?,?,?,?,?)').bind(id,Date.now(),browser,uid(r)||null,views,seconds,questions,exams).run()
 return new Response(null,{status:204,headers})
}
export async function admin(r,env,html){
 if(!owner(r,env)){
  if(!uid(r)&&html)return new Response('<meta charset="utf-8"><meta name="viewport" content="width=device-width"><p><a target="_top" href="/signin-with-chatgpt?return_to=%2Fadmin">Đăng nhập bằng tài khoản chủ trang Quỹ Đạo</a></p>',{status:200,headers:{...headers,'Content-Type':'text/html; charset=utf-8'}})
  return reply({error:'Chỉ chủ trang được xem thống kê.'},uid(r)?403:401)
 }
 if(r.method!=='GET')return reply({},405)
 if(html)return new Response(html,{headers:{...headers,'Content-Type':'text/html; charset=utf-8'}})
 const days=Number(new URL(r.url).searchParams.get('days'))
 if(![1,7,30].includes(days))return reply({},400)
 const now=Date.now(),day=86400000,from=Math.floor((now+7*3600000)/day)*day-7*3600000-(days-1)*day
 const step=days===1?3600000:day,db=env.DB
 const metrics='count(distinct browser) browsers,count(distinct account) users,sum(views) views,sum(seconds) seconds,sum(questions) questions,sum(exams) exams'
 const [totals,series,saved]=await Promise.all([
 db.prepare('SELECT account IS NOT NULL member,'+metrics+' FROM usage_events WHERE ts>=? GROUP BY 1 UNION ALL SELECT 2,'+metrics+' FROM usage_events WHERE ts>=?').bind(from,from).all(),
 db.prepare('SELECT CAST((ts-?)/? AS INTEGER) slot,account IS NOT NULL member,sum(views) views,sum(questions) questions,sum(seconds) seconds,sum(exams) exams FROM usage_events WHERE ts>=? GROUP BY 1,2').bind(from,step,from).all(),
 db.prepare('SELECT count(*) n FROM study_progress').first()
 ])
 return reply({now,from,step,totals:totals.results,series:series.results,saved:saved.n})
}
