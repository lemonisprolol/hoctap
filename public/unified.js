// Stable source IDs keep previous notes, history and review dates usable.
function sourceName(i){
 if(cityItems[i]){let q=cityItems[i];return 'Phỏng theo '+q.school+' · '+q.year+' · '+q.ref}
 if(localId(i))return 'Quỹ Đạo'
 if(isDoc(i)){const q=docQ(i);return docTitles[q.doc]+' · '+qn(q)}
 const f=info(i);return 'Phy-Lý · '+f.school+' · '+f.number
}
function formatText(str){
 return String(str||'').split(/(\$\$[\s\S]+?\$\$|\$[^$]+?\$)/g).map((v,n)=>{
 if(n%2){let d=v.startsWith('$$'),k=d?2:1
 try{return katex.renderToString(v.slice(k,-k),{throwOnError:true,strict:'ignore',displayMode:d,trust:false})}catch{return escapePDF(v.slice(k,-k))}}
 return escapePDF(v).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\n/g,'<br>')
 }).join('')
}
function loadItems(){
 for(let i of allKeys){
  if(localId(i))continue
  const q=isDoc(i)?docQ(i):cityItems[i]||fromPhy[i],k=q.s-1,key=String(q.key)
  const a=k===0?q.options:k===1?q.options.map((s,j)=>[s,key[j]==='1']):numeric(key.replace(/\s/g,'').replace(/kPa|m\/s|cm/g,''))
  bank[i]={id:i,t:topicOf(i),k,a,q:q.text,e:q.why||'',table:q.table,fig:q.fig,alt:q.alt||[],right:k===0?[...key].filter(x=>'ABCD'.includes(x)).map(x=>'ABCD'.indexOf(x)):[]}
 }
 for(let id of Object.keys(ds.stars))if(ds.stars[id])state.saved['pdf'+id]=true
 ds.stars={}
 if(!state.native5){
  for(let q of originals){let i='pdf'+q.id,v=ds.answers[q.id],r=state.mix
   if(v==null)continue
   let x=q.s===1?'ABCD'.indexOf(v):q.s===2?Object.fromEntries(Object.entries(v).map(([k,z])=>[k,!!z])):v
   if(r?.list.includes(i)&&!r.finished){r.answers[i]=x;if(r.seen[i]!=null){r.checked[i]=true;r.seen[i]=correct(i,r)}}
   if(ds.results[q.id]!=null&&answered(i,{answers:{[i]:x}}))ds.results[q.id]=correct(i,{answers:{[i]:x}})
  }
  state.native5=true;save()
 }
}
function orderFor(i){return localId(i)?shuffle([0,1,2,3]):[0,1,2,3]}
function itemBody(r,i,j,mix){
 const b=bank[i],v=r.answers[i],reveal=r.finished||r.checked[i],ok=correct(i,r),native=localId(i)
 const right=b.right||[0],fmt=native?x=>x:formatText,a=!b.k&&native?b.a.split('|'):b.a
 const pick=(mix?'mixChoose':'choose')+'('+arg(i)+','
 let body=badge6(i)+'<div class="q">'+fmt(b.q)+'</div>'
 if(b.table)body+='<div class="numbers"><table>'+b.table.map((row,n)=>'<tr>'+row.map(x=>n?'<td>'+fmt(x)+'</td>':'<th>'+fmt(x)+'</th>').join('')+'</tr>').join('')+'</table></div>'
 body+=graph(b.g)+(b.fig||[]).map(f=>'<img class="diagram redraw" alt="Minh họa câu hỏi" src="'+f+'">').join('')+extras(i,r,reveal)
 if(!b.k)body+=r.orders[j].map((x,l)=>btn('<span class="letter">'+'ABCD'[l]+'</span><span>'+fmt(a[x])+'</span>',reveal?'':pick+x+')','opt '+(reveal?(right.includes(x)?'ok':x===v?'bad':''):v===x?'pick':''))).join('')
 else if(b.k===1)body+=a.map(([s,val],k)=>'<div class="space statement">'+ 'abcd'[k]+') '+fmt(s)+'<div class="row" style="margin-top:8px">'+[true,false].map(x=>btn((v?.[k]===x?'✓ ':'')+(x?'Đúng':'Sai'),reveal?'':pick+x+','+k+')','chip '+(reveal?(x===val?'ok':v?.[k]===x?'bad':''):v?.[k]===x?'selected':''))).join('')+'</div></div>').join('')
 else body+='<input class="num" aria-label="Đáp án" maxlength="30" placeholder="Nhập số, không kèm đơn vị" oninput="'+(mix?'mixInput':'input')+'('+arg(i)+',this.value)" '+(reveal?'readonly':'')+'><small>Dùng dấu phẩy hoặc dấu chấm thập phân.</small>'
 if(reveal){
  let answer=b.k===1?a.map(([s,v],j)=>'abcd'[j]+') '+(v?'Đúng':'Sai')).join(' · '):b.k===0?right.map(x=>'ABCD'[r.orders[j].indexOf(x)]+'. '+fmt(a[x])).join(' hoặc '):String(a).replace('.',',')
  let explain=Array.isArray(b.e)?b.e.map((s,k)=>'<p>'+'abcd'[k]+') '+s+'</p>').join(''):fmt(b.e)
  body+='<div class="note '+(ok?'ok':'bad')+'"><b>'+(b.k===1?'Đúng '+marks(i,r)+'/4 ý':ok?'Chính xác':answered(i,r)?'Chưa đúng':'Chưa trả lời')+'</b><p><b>Đáp án · '+answer+'</b></p></div>'+(explain?'<div class="solution">'+explain+'</div>':'')+ratings(i)
 }
 return body
}
