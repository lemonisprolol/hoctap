;(()=>{
 try{
 const key='qd.usage.browser',browser=localStorage.getItem(key)||crypto.randomUUID()
 localStorage.setItem(key,browser)
 let views=0,seconds=0,questions=0,exams=0,seen=false,last=Date.now(),tick=last
 function flush(){
  if(!(views+seconds+questions+exams))return
  fetch('/api/usage',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json','X-Quydao':'usage'},body:JSON.stringify({browser,id:crypto.randomUUID(),views,seconds,questions,exams})}).catch(()=>{})
  views=seconds=questions=exams=0
 }
 function show(){
  tick=last=Date.now()
  if(!seen&&!document.hidden){seen=true;views=1;flush()}
 }
 for(const event of ['pointerdown','keydown','scroll','input'])addEventListener(event,()=>last=Date.now(),{passive:true,capture:true})
 window.qdTrack=kind=>{if(kind==='exam')exams++;else questions++;if(exams||questions>=100)flush()}
 document.addEventListener('visibilitychange',()=>document.hidden?flush():show())
 addEventListener('pagehide',flush)
 setInterval(()=>{
  const now=Date.now()
  if(!document.hidden&&[4,11].includes(screen)&&now-last<120000)seconds+=Math.min(5,Math.round((now-tick)/1000))
  tick=now
  if(seconds>=50)flush()
 },5000)
 setInterval(flush,30000)
 show()
 }catch{}
})()
