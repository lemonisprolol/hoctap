import handler from "vinext/server/fetch-handler";
import { progress } from "./progress.js";
import html from "./study.html?raw";
import {owner,collect,admin} from "./usage.js";
import dashboard from "./admin.html?raw";
export default {
 async fetch(req:Request, env:any, ctx:any) {
   const path = new URL(req.url).pathname;
   if(path==="/admin"||path==="/admin/")return admin(req,env,dashboard)
   if(path==="/api/admin")return admin(req,env)
   if(path==="/api/usage")return collect(req,env.DB)
   if(path==="/api/progress")return progress(req,env.DB,owner(req,env))
   if(path==="/"||path==="/index.html")return new Response(html,{headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-cache"}})
   return (handler as any).fetch(req,env,ctx)
 }
}
