const authButton=$('account'),api='/api/progress',guestKey='quydao1'
let user=null,base={},rev=0,mode7='loading',dirty=false,queueTimer,sending,at=0,err='',guestData,importPending=false
const fresh=()=>({stats:{},logs:[],run:null,notes:{},reps:{},saved:{},pdf:{answers:{},results:{},stars:{},last:{}}})
const copy7=o=>JSON.parse(JSON.stringify(o))
function cached(key){try{return JSON.parse(localStorage.getItem(key))}catch{return null}}
function pendingKey(){return 'quydao.pending.'+user.account}
function cache7(){
 try{
  if(!user)localStorage.setItem(guestKey,JSON.stringify(state))
  else if(dirty)localStorage.setItem(pendingKey(),JSON.stringify({base,data:state}))
  else localStorage.removeItem(pendingKey())
  local=true
 }catch{local=false}
}
function save(){
 if(mode7==='loading')return
 if(user){dirty=true;clearTimeout(queueTimer);queueTimer=setTimeout(()=>syncNow(),450)}
 cache7();paintAccount()
}
function status7(){return err||(dirty?'Đang chờ lưu':at?'Đã đồng bộ lúc '+new Date(at).toLocaleTimeString('vi-VN'):'Đã kết nối')}
function paintAccount(){
 const label=user?(err?'Thử lại':dirty?'Đang lưu…':'Tài khoản'):mode7==='error'?'Kết nối lại':'Đăng nhập'
 authButton.textContent=label
 authButton.title=user?status7():label
 authButton.className='chip '+(err?'bad':user?'':'primary')
 if($('cloudStatus'))$('cloudStatus').textContent=status7()
 if(!local&&!$('warn'))document.body.insertAdjacentHTML('afterbegin','<div id="warn" class="bad pad">Không thể lưu bản dự phòng trên trình duyệt này.</div>')
}
function setState7(data){
 state={...fresh(),...data}
 ds=state.pdf
 for(const k of ['answers','results','stars','last'])ds[k]??={}
}
function update7(data){
 setState7(data)
 if(!modal.open){if(screen===0)home();if(screen===3)stats()}
}
async function fetch7(opts={}){
 return fetch(api,{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(12000),...opts})
}
function checkUser(u){if(!u.account||u.account!==user?.account)throw Error('Phiên đăng nhập đã đổi. Hãy tải lại trang.')}
async function send7(){
 for(let pass=0;pass<5&&dirty;pass++){
  let sent=copy7(state),r=await fetch7({method:'POST',headers:{'content-type':'application/json','x-quydao':'sync'},body:JSON.stringify({account:user.account,revision:rev,data:sent})})
  if(r.status===401||r.status===403)throw Error('Phiên đăng nhập đã đổi. Hãy tải lại trang.')
  if(r.status===413)throw Error('Dữ liệu vượt giới hạn lưu. Bản mới vẫn trên máy.')
  if(!r.ok&&r.status!==409)throw Error('Chưa đồng bộ được. Hãy thử lại.')
  let u=await r.json()
  rev=u.revision
  if(r.status===409){const next=studyMerge(base,state,u.data);base=u.data;update7(next);cache7();continue}
  at=u.updated;base=sent;dirty=JSON.stringify(sent)!==JSON.stringify(state)
  if(importPending){
   try{if(JSON.stringify(cached(guestKey))===JSON.stringify(guestData))localStorage.removeItem(guestKey)}catch{}
   guestData=null;importPending=false
  }
  cache7()
 }
 if(dirty)throw Error('Còn thay đổi đang chờ lưu.')
}
async function syncNow(pull=false){
 if(!user)return false
 if(sending){await sending;if(!pull)return !dirty&&!err}
 sending=(async()=>{
  try{
   err=''
   await send7()
   if(pull){
    const r=await fetch7()
    if(!r.ok)throw Error(r.status===401?'Hãy tải lại để đăng nhập.':'Không thể tải tiến độ.')
    const u=await r.json();checkUser(u)
    if(u.revision>rev&&!dirty){
     if(screen===4||screen===11){err='Có cập nhật trên thiết bị khác. Về Tổng quan để nhận.';return}
     rev=u.revision;at=u.updated;base=u.data;update7(copy7(base))
    }
   }
  }catch(e){err=e.name==='Error'?e.message:'Chưa đồng bộ. Kiểm tra kết nối mạng.'}
  finally{paintAccount()}
 })()
 await sending;sending=null
 if(dirty&&!err)save()
 return !dirty&&!err
}
function hasStudy(g){return g&&(g.logs?.length||g.mix||g.run||[g.stats,g.notes,g.reps,g.saved,g.pdf?.results,g.pdf?.answers].some(m=>Object.keys(m||{}).length))}
function accountPanel(){
 if(mode7==='loading')return
 if(mode7==='error')return location.reload()
 if(!user)return popup('Đăng nhập Quỹ Đạo','<p>Dùng cùng tài khoản ChatGPT trên điện thoại và laptop để đồng bộ tiến độ, bài đang làm, ghi chú và lịch sử thi.</p>'+(hasStudy(state)?'<p>Bạn có thể chọn gộp bài đã làm trên máy này sau khi đăng nhập.</p>':'')+'<a class="btn primary enter7" target="_top" href="/signin-with-chatgpt?return_to=%2F">Đăng nhập bằng ChatGPT</a><p class="muted">Nếu tiếp tục làm khách, bài chỉ được lưu trong trình duyệt này.</p>')
 popup('Tài khoản',(user.admin?'<a class="btn primary" href="/admin">Thống kê quản trị</a>':'')+'<p><b id="who7"></b></p><p class="muted" id="cloudStatus"></p>'+(hasStudy(guestData)&&!importPending?'<section class="join7"><b>Có bài đã làm khi chưa đăng nhập</b><p>Gộp lịch sử, câu đã lưu và ghi chú. Nếu trùng câu, giữ kết quả và bài dở trên tài khoản. Sau khi đồng bộ, bản khách sẽ được chuyển vào tài khoản này.</p>'+btn('Gộp tiến độ trên máy','join7()','btn primary')+'</section>':'')+'<div class="frow">'+btn('Đồng bộ ngay','syncNow(true)')+btn('Đăng xuất','logout7()','chip')+'</div><p class="muted">Để chuyển máy, về Tổng quan và chờ báo đã đồng bộ. Tránh làm cùng một bài trên hai máy một lúc.</p>')
 $('who7').textContent=user.email||'Đã đăng nhập bằng ChatGPT'
 paintAccount()
}
async function join7(){
 if(!guestData||importPending)return
 importPending=true;setState7(studyMerge({},guestData,state,true));save();modal.close();home()
 await syncNow();accountPanel()
}
async function logout7(){
 if(!await syncNow())return
 try{localStorage.removeItem(pendingKey())}catch{}
 try{localStorage.setItem('quydao.logout',user.account+':'+Date.now())}catch{}
 window.top.location.href='/signout-with-chatgpt?return_to=%2F'
}
async function boot7(){
 guestData=cached(guestKey)
 try{
  const r=await fetch7()
  if(r.status===401){mode7='guest';setState7(guestData||fresh())}
  else{
   if(!r.ok)throw Error()
   const u=await r.json();if(!u.account)throw Error()
   user=u;rev=u.revision;at=u.updated;base=u.data||fresh()
   const pending=cached(pendingKey())
   setState7(pending?studyMerge(pending.base,pending.data,base):copy7(base))
   dirty=!!pending;mode7='user'
  }
 }catch{user=null;mode7='error';setState7(guestData||fresh());err='Không thể kết nối tài khoản'}
 loadItems()
 for(let i of wrong())if(!state.reps[i])record(i,false,false)
 home();tick();setInterval(tick,500);paintAccount()
 if(dirty)save()
 if(user&&hasStudy(guestData)&&!modal.open)accountPanel()
 if(mode7==='error')document.body.insertAdjacentHTML('afterbegin','<div class="bad pad">Không tải được tài khoản. Đang dùng chế độ khách tạm thời.</div>')
}
window.addEventListener('storage',e=>{
 if(e.key==='quydao.logout'&&user&&e.newValue?.startsWith(user.account+':')){
  document.body.replaceChildren();location.replace('/signout-with-chatgpt?return_to=%2F')
 }
})
window.addEventListener('online',()=>user?syncNow(true):null)
document.addEventListener('visibilitychange',()=>{if(user)syncNow(!document.hidden)})
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
window.addEventListener('pagehide',()=>{if(user&&dirty)cache7()})
setInterval(()=>{if(user&&!document.hidden&&(dirty||screen===0||screen===3))syncNow(!dirty)},30000)
boot7()
