function studyMerge(base,here,remote,importing=false){
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
 const result={...remote}
 function map(old={},a={},b={}){
  const out={...b}
  for(const k of Object.keys(a)){
   if(['__proto__','constructor','prototype'].includes(k))continue
   if(importing?!(k in b):!same(old[k],a[k]))out[k]=a[k]
  }
  return out
 }
 for(const name of ['reps','stats','notes','saved']){
  result[name]=map(base[name],here[name],remote[name])
 }
 if(importing){
  for(const [id,n] of Object.entries(here.notes||{})){
   const other=remote.notes?.[id]
   if(other&&n&&!other.includes(n))result.notes[id]=[other,n].join('\n')
  }
  for(const [id,on] of Object.entries(here.saved||{}))if(on)result.saved[id]=true
 }
 result.pdf={}
 for(const k of ['answers','results','stars','last'])result.pdf[k]=map(base.pdf?.[k],here.pdf?.[k],remote.pdf?.[k])
 for(const k of ['mix','run','paper','native5']){
  const a=here[k],b=remote[k]
  if(importing?(!b||b.finished&&!a?.finished&&a):!same(a,base[k]))result[k]=a
  if(!importing&&a?.session&&a.session===b?.session&&!same(a,base[k])&&!same(b,base[k])){
   const r={...b,...a}
   for(const field of ['answers','orders','seen','checked','times']){
    if(!(a[field]||b[field]))continue
    const obj=map(base[k]?.[field],a[field],b[field])
    r[field]=Array.isArray(a[field])?Object.values(obj):obj
   }
   result[k]=b.finished?b:r
  }
 }
 const ids=new Set()
 result.logs=[...(here.logs||[]),...(remote.logs||[])].filter(l=>{
  const id=l.session||JSON.stringify([l.name,l.date,l.answers,l.result])
  if(ids.has(id))return false
  ids.add(id);return true
 }).sort((a,b)=>(b.completedAt||0)-(a.completedAt||0)).slice(0,100)
 return result
}
