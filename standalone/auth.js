import {login,signup,logout,handleAuthCallback,requestPasswordRecovery,updateUser,getUser} from '@netlify/identity'
function open(mode='login'){
 const title={login:'Đăng nhập',signup:'Tạo tài khoản',forgot:'Quên mật khẩu',reset:'Đặt mật khẩu mới'}[mode]
 popup(title,'<form id="authForm">'+(mode==='reset'?'':'<label>Email<input style="display:block;width:100%;padding:10px" required type="email" autocomplete="email" name="email"></label>')+(mode==='forgot'?'':'<label>Mật khẩu<input style="display:block;width:100%;padding:10px" type="password" autocomplete="'+(mode==='login'?'current-password':'new-password')+'" name="password" required minlength="8"></label>')+'<p role="status" id="authInfo"></p><button class="btn primary">'+title+'</button></form><p>'+(mode==='login'?'<button class="chip" onclick="qdAuth.open(\'signup\')">Tạo tài khoản</button> <button class="chip" onclick="qdAuth.open(\'forgot\')">Quên mật khẩu</button>':'<button class="chip" onclick="qdAuth.open()">Đăng nhập</button>')+'</p>')
 const form=document.getElementById('authForm'),info=document.getElementById('authInfo')
 form.onsubmit=async e=>{
 e.preventDefault()
 const {email,password}=Object.fromEntries(new FormData(form))
 const button=form.querySelector('button')
 button.disabled=true
 try{
 if(mode==='forgot'){await requestPasswordRecovery(email);info.textContent='Kiểm tra email để đặt lại mật khẩu.';return}
 if(mode==='signup'){await signup(email,password);info.textContent='Kiểm tra email để xác nhận tài khoản rồi đăng nhập.';return}
 if(mode==='reset')await updateUser({password})
 else await login(email,password)
 location.replace('/')
 }catch{info.textContent='Chưa thực hiện được. Hãy kiểm tra email, mật khẩu và trạng thái xác nhận tài khoản.'}
 finally{button.disabled=false}
 }
}
window.qdAuth={open,exit:async()=>{try{await logout()}finally{location.replace('/')}}}
addEventListener('load',async()=>{
 if(location.hash.includes('_token=')){
 try{const result=await handleAuthCallback()
 if(result?.type==='recovery')return open('reset')
 if(result)return location.replace('/')
 }catch{popup('Không thể xác nhận','Liên kết không hợp lệ hoặc đã hết hạn.')}
 }else if(location.search==='?login')open()
 else getUser().catch(()=>{})
})
