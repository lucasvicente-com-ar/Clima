// Only retrieve Spanish ACP documents explicitly listed by the SMN.
const acpRoot='https://ssl.smn.gob.ar/feeds/CAP/avisocortoplazo/'
async function smnDocument(name){
 const res=await fetch(acpRoot+name,{redirect:'error',signal:AbortSignal.timeout(7000)})
 if(!res.ok)throw Error('SMN')
 const body=await res.text()
 if(body.length>256000||/<!DOCTYPE/i.test(body))throw Error('XML')
 return body
}
async function stormFeed(){
 const headers={'Access-Control-Allow-Origin':'*','Cache-Control':'public, max-age=60'}
 try{
 let record=cache.get('acp')
 if(!record||Date.now()-record.at>60000){
 const feed=await smnDocument('rss_acpCAP.xml')
 const at=Date.parse(feed.match(/<lastBuildDate>([^<]+)</)?.[1])
 if(!feed.includes('</rss>')||!Number.isFinite(at)||at>Date.now()+60000||Date.now()-at>900000)throw Error('RSS')
 const items=feed.match(/<item\b[\s\S]*?<\/item>/g)||[]
 if(items.length!==(feed.match(/<item\b/g)||[]).length)throw Error('RSS')
 const docs=[]
 let partial=items.length>24
 await Promise.all(items.slice(0,24).map(async item=>{
 const url=item.match(/<link>([^<]+)</)?.[1]?.trim()
 const name=url?.slice(acpRoot.length)
 if(!url?.startsWith(acpRoot)||!/^\d{4}_\d{2}_\d{2}_\d{4}_cap_es\.xml$/.test(name)){partial=true;return}
 try{docs.push({url,xml:await smnDocument(name)})}catch{partial=true}
 }))
 record={at,docs,partial}
 cache.set('acp',record)
 }
 return Response.json(record,{headers})
 }catch{return Response.json({error:true},{headers,status:503})}
}
