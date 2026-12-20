// One primary topic per source question, in original section and question order.
const docTopic={2:8,3:9,5:7,6:6,7:5,8:3,9:2,10:4,11:4,12:0}
const examTopics={
 1:['76686667877788999898','678878678','8899998866'],
 4:['000000111222333343','122144','413334'],
 13:['034048668902244977','5674','326869'],
 14:['12448567882380467189','7296','542882']
}
const otherPhy={C107:6,C201:8,C203:8,C304:8,C306:6,B103:8,B107:8,B114:8,B116:6,B204:8,B303:8,B304:7,A203:8,A204:6,A305:8}
const isDoc=i=>typeof i==='string'&&i.startsWith('pdf')
const docQ=i=>pdfById[i.slice(3)]
const sourceType=i=>typeof i==='number'?0:isDoc(i)?1:cityItems[i]?3:2
function topicOf(i){
 if(cityItems[i])return cityItems[i].t
 if(typeof i==='number')return bank[i].t
 if(isDoc(i)){let q=docQ(i);return docTopic[q.doc]??Number(examTopics[q.doc][q.s-1][q.n-1])}
 return otherPhy[i]??[0,0,2,1,3,4,5,6,7,8,9,2][info(i).t]
}
function kindOf(i){return bank[i].k}
function outcome(i){return typeof i==='number'?state.stats[i]:isDoc(i)?ds.results[docQ(i).id]:state.reps[i]?.ok}
function starred(i){return state.saved[i]}
const combined=(t,k=3)=>allKeys.filter(i=>(t===12||t===topicOf(i)||t===10+Math.floor(topicOf(i)/5))&&(k===3||k===kindOf(i)))
const scoreCount=a=>a.filter(i=>outcome(i)===true).length
const mistakes=()=>allKeys.filter(i=>outcome(i)===false)
const practiceName=(t,k)=>t<10?topics[t]:t===12?types[k]||'Tất cả câu hỏi':chap[t-10]
function practice(t,k=3){
 const a=combined(t,k)
 popup(practiceName(t,k),'<p><b>'+a.length+' câu</b> · '+scoreCount(a)+' đúng · '+a.filter(i=>outcome(i)===false).length+' sai</p><label class="subselect">Dạng bài<select id="variant" onchange="practiceOptions('+t+','+k+')">'+variantOptions(a)+'</select></label><div class="frow"><select aria-label="Lọc câu luyện" id="mixFilter" onchange="practiceOptions('+t+','+k+')"><option value="all">Tất cả câu</option><option value="new">Chưa làm</option><option value="miss">Làm sai</option><option value="star">Đã lưu</option></select></div><div id="mixSize"></div><p class="muted">Ưu tiên câu chưa làm và câu sai.</p>'+btn('Xem danh sách','modal.close();browseTopic('+t+','+k+')','chip'))
 practiceOptions(t,k)
}
function eligible(t,k){let v=$('mixFilter').value;return combined(t,k).filter(i=>(!$('variant').value||variants[i]===$('variant').value)&&({all:true,new:outcome(i)==null,miss:outcome(i)===false,star:starred(i)})[v])}
function practiceOptions(t,k){let a=eligible(t,k);$('mixSize').innerHTML=a.length?'<div class="row wrap">'+[...new Set([5,10,20].filter(n=>n<a.length).concat(a.length))].map(n=>btn((n===a.length?'Tất cả · ':'')+n+' câu','launch('+t+','+k+','+n+')','btn primary')).join('')+'</div>':'<p>Chưa có câu phù hợp.</p>'}
function interleave(a){let bins=[0,1,2,3].map(k=>shuffle(a.filter(i=>sourceType(i)===k)).sort((a,b)=>Number(outcome(b)===true)-Number(outcome(a)===true))),list=[]
 while(bins.some(b=>b.length)){for(let b of shuffle(bins.slice()))if(b.length)list.push(b.pop())}
 return list.sort((a,b)=>Number(outcome(a)===true)-Number(outcome(b)===true))
}
function launch(t,k,n){let a=interleave(eligible(t,k)).slice(0,n);let name=$('variant').value||practiceName(t,k);modal.close();mixStart(name,a)}
function mixStart(name,list,pos=0){
 if(!list.length)return
 const startNow=()=>{state.mix={session:crypto.randomUUID(),name,list,pos:0,seen:{},answers:{},orders:{},checked:{},times:{}};save();mixGo(pos)}
 if(state.mix&&!state.mix.finished&&state.mix.list.length>1){
 window.replaceMix=()=>{modal.close();startNow()}
 popup('Đang có buổi luyện dở','<p>'+escapePDF(state.mix.name)+' · câu '+(state.mix.pos+1)+'/'+state.mix.list.length+'. Bắt đầu buổi mới sẽ giữ lại các kết quả đã chấm.</p>'+btn('Tiếp tục','modal.close();mixGo(state.mix.pos)')+' '+btn('Luyện bài mới','replaceMix()','btn primary'));return}
 startNow()
}
function mixResume(){let r=state.mix;return r&&!r.finished?'<div class="bar card pad space"><div><b>'+escapePDF(r.name)+'</b><p class="muted">Đang luyện · câu '+(r.pos+1)+'/'+r.list.length+'</p></div>'+btn('Tiếp tục','mixGo(state.mix.pos)','btn primary')+'</div>':''}
function mixGo(j,stay=false){
 let r=state.mix;if(!r||j<0||j>=r.list.length)return
 let scroll=window.scrollY
 if(!stay&&r.since)stamp(r)
 r.pos=j;let i=r.list[j],t=topicOf(i),l=true
 if(isDoc(i)){let q=docQ(i);ds.last[q.doc]=qsOf(q.doc).indexOf(q)}
 r.orders[j]??=orderFor(i)
 if(!r.checked[i]&&!r.since)r.since=Date.now()
 let top='<div class="pdfhead">'+btn('Chuyên đề','home()','chip')+'<b>'+r.name+'</b>'+btn('Kết quả','mixEnd()','chip')+'</div><div class="bar wrap space"><b>Câu '+(j+1)+' / '+r.list.length+' · '+types[kindOf(i)]+'</b><small>'+sourceName(i)+'</small></div>'
 let body='<div class="card pad space">'+itemBody(r,i,j,true)+(r.checked[i]?'':'<button id="check" class="btn primary space" onclick="mixCheck('+arg(i)+')" '+(answered(i,r)?'':'disabled')+'>Kiểm tra</button>')+'</div>'
 save()
 page(11,'<div class="quiz">'+top+body+'<div class="bar space">'+(j?btn('Câu trước','mixGo('+(j-1)+')'):'<span></span>')+(j+1<r.list.length?btn('Câu tiếp','mixGo('+(j+1)+')','btn primary'):btn('Xem kết quả','mixEnd()','btn primary'))+'</div><div id="mixNav"></div></div>')
 if(bank[i].k===2)document.querySelector('.num').value=r.answers[i]??''
 mixMap();if(stay)window.scrollTo(0,scroll);else if(state.paper&&l)$('clockBar')?.scrollIntoView()
}
function mixMap(){if(!$('mixNav'))return;let r=state.mix
 $('mixNav').innerHTML='<div class="qlinks">'+r.list.map((x,j)=>btn(j+1,'mixGo('+j+')',(r.seen[x]===true?'passed':r.seen[x]===false?'missed':(answered(x,r))?'marked':'')+(r.pos===j?' activeq':''))).join('')+'</div>'}
function mixEnd(){
 const r=state.mix
 for(let i of r.list)if(answered(i,r)&&!r.checked[i]){r.checked[i]=true;r.seen[i]=correct(i,r);record(i,r.seen[i])}
 if(r.since)stamp(r)
 let good=r.list.filter(i=>r.seen[i]===true),bad=r.list.filter(i=>r.seen[i]===false),left=r.list.filter(i=>r.seen[i]==null)
 r.finished=!left.length;save()
 page(12,'<div class="quiz card pad"><h2>'+r.name+'</h2><p class="score">'+good.length+' / '+r.list.length+' đúng</p><p>'+bad.length+' sai · '+left.length+' chưa chấm</p><div class="frow">'+(left.length?btn('Làm tiếp','mixGo('+r.list.indexOf(left[0])+')','btn primary'):'')+(bad.length?btn('Luyện lại câu sai','mixAgain()','btn'):'')+btn('Trang chủ','home()')+'</div><div id="mixNav"></div></div>');mixMap()
}
function mixAgain(){let r=state.mix;mixStart('Ôn câu sai',r.list.filter(i=>r.seen[i]===false))}
function browseTopic(t,k){let v=$('variant').value,f=$('mixFilter').value;library(f==='star'?'saved':f);$('subject').value=t===12?'':t;$('form').value=k===3?'':k;updateVariants(v);showItems()}
function mixChoose(i,x,j){let r=state.mix;if(r.checked[i])return;if(j==null)r.answers[i]=x;else(r.answers[i]??={})[j]=x;mixGo(r.pos,true)}
function mixInput(i,v){state.mix.answers[i]=v;save();$('check').disabled=!answered(i,state.mix);mixMap()}
function mixCheck(i){let r=state.mix;if(!answered(i,r))return;stamp(r);r.checked[i]=true;record(i,correct(i,r));r.seen[i]=correct(i,r);mixGo(r.pos,true)}
