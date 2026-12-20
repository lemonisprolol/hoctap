import {cpSync,readFileSync,writeFileSync,rmSync} from 'node:fs'
import {build} from 'esbuild'
rmSync('site',{recursive:true,force:true})
cpSync('public','site',{recursive:true})
const read=p=>readFileSync(p,'utf8')
writeFileSync('site/index.html',read('worker/study.html').replace('<script src="account.js">','<script src="auth.js"></script><script src="account.js">'))
writeFileSync('site/account.js',read('public/account.js')
 .replace(/^ if\(!user\)return popup\('Đăng nhập Quỹ Đạo'.*$/m,' if(!user)return qdAuth.open()')
 .replace("window.top.location.href='/signout-with-chatgpt?return_to=%2F'","await qdAuth.exit()")
 .replace("location.replace('/signout-with-chatgpt?return_to=%2F')","location.replace('/')")
 .replaceAll('bằng ChatGPT','bằng email'))
await build({entryPoints:['standalone/auth.js'],bundle:true,platform:'browser',outfile:'site/auth.js'})
