const routes={'/ar':'https://ssl.smn.gob.ar/dpd/zipopendata.php?dato=pron5d','/py':'https://www.meteorologia.gov.py/pronostico/'}
const cache=new Map()
export default {
 async fetch(request){
 const path=new URL(request.url).pathname
 if(path==="/avisos")return stormFeed()
 if(path.startsWith("/meteo/"))return weatherRequest(request)
 if(Object.hasOwn(routes,path)){
 let item=cache.get(path)
 if(!item||Date.now()-item.at>1800000){
 try{
 let r=await fetch(routes[path],{signal:AbortSignal.timeout(11000),cf:{cacheEverything:true,cacheTtl:1800}})
 if(!r.ok)throw Error()
 let stations=path==='/ar'?await parseAR(await r.arrayBuffer()):parsePY(await r.text())
 if(!Object.keys(stations).length)throw Error()
 item={at:Date.now(),stations};cache.set(path,item)
 }catch{return item?Response.json({...item,old:true}):Response.json({error:true},{status:503})}
 }
 return Response.json(item,{headers:{'Cache-Control':'public, max-age=900'}})
 }
 let name=path==='/'?'/index.html':path
 if(!Object.hasOwn(assets,name))return new Response('No encontrado',{status:404})
 let type={html:'text/html',js:'text/javascript',css:'text/css',json:'application/json'}[name.split('.').pop()]||'text/plain'
 return new Response(assets[name],{headers:{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-cache'}})
 }}
