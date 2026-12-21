// Only these products are served. Never forward client credentials or arbitrary URLs.
const products={
 daily:'temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max,weather_code',
 hourly:'temperature_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,wind_gusts_10m,wind_direction_10m,is_day',
 grid:'temperature_2m_max,precipitation_sum,wind_speed_10m_max,wind_direction_10m_dominant'
}
const satellites='https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/GOES-East_ABI_Band13_Clean_Infrared/default/'
const weatherCache=new Map(),flights=new Map()
function resource(url){
 const q=url.searchParams,kind=url.pathname.slice(7)
 if(kind==='city'){
 const name=(q.get('name')||'').trim()
 if(name.length<2||name.length>100)return
 return {src:'https://geocoding-api.open-meteo.com/v1/search?name='+encodeURIComponent(name)+'&count=6&language=es',ttl:3600,kind}
 }
 if(Object.hasOwn(products,kind)){
 const coords=(key,max)=>(q.get(key)||'').split(',').map(v=>/^-?\d{1,3}(?:\.\d{1,15})?$/.test(v)&&Math.abs(+v)<=max?Number(v):NaN)
 const lat=coords('latitude',90),lon=coords('longitude',180)
 if(lat.length!==lon.length||!lat.concat(lon).every(Number.isFinite)||!(kind==='grid'?[15,45]:[1]).includes(lat.length))return
 const tz=kind==='grid'?q.get('timezone'):'auto'
 if(!tz||tz.length>60||!/^[-_A-Za-z0-9+/]+$/.test(tz))return
 const src='https://api.open-meteo.com/v1/forecast?latitude='+lat.join(',')+'&longitude='+lon.join(',')+'&'+(kind==='hourly'?'hourly':'daily')+'='+products[kind]+'&models=ecmwf_ifs025,gfs_global,icon_global,gem_global&timezone='+encodeURIComponent(tz)+'&forecast_days='+(kind==='hourly'?8:7)
 return {src,ttl:300,kind}
 }
 const match=kind.match(/^ir\/(default|\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ)\/([3-6])\/(\d{1,2})\/(\d{1,2})\.png$/)
 if(!match)return
 const [,stamp,z,y,x]=match
 if(+x>=2**z||+y>=2**z)return
 if(stamp!=='default'&&(!Number.isFinite(Date.parse(stamp))||Math.abs(Date.now()-Date.parse(stamp))>86400000))return
 return {src:satellites+stamp+'/GoogleMapsCompatible_Level6/'+z+'/'+y+'/'+x+'.png',ttl:stamp==='default'?90:3600,kind:'ir',stamp}
}
async function download({src,kind,ttl,stamp}){
 const r=await fetch(src,{redirect:'error',signal:AbortSignal.timeout(11500),cf:{cacheEverything:true,cacheTtlByStatus:{'200-299':ttl,'400-599':0}}})
 if(!r.ok)throw Error(String(r.status))
 let headers={'Cache-Control':'public, max-age='+Math.min(ttl,120)},body
 if(kind==='ir'){
 const actual=r.headers.get('layer-time-actual')
 if(!actual||!Number.isFinite(Date.parse(actual))||(stamp!=='default'&&Date.parse(stamp)!==Date.parse(actual)))throw Error('time')
 body=await r.arrayBuffer()
 if(body.byteLength<24||new DataView(body).getUint32(0)!==0x89504e47)throw Error('png')
 headers['Content-Type']='image/png'
 headers['layer-time-actual']=actual
 }else{
 const value=await r.json()
 if(value.error||(kind==='grid'?!Array.isArray(value):kind!=='city'&&!value[kind]?.time?.length))throw Error('format')
 body=JSON.stringify(value)
 headers['Content-Type']='application/json'
 }
 const item={body,headers,until:Date.now()+ttl*1000}
 weatherCache.set(src,item)
 if(weatherCache.size>52)weatherCache.delete(weatherCache.keys().next().value)
 return item
}
async function weatherRequest(request){
 const spec=resource(new URL(request.url))
 if(!spec||request.method!=='GET')return new Response('Solicitud inválida',{status:400})
 const {src}=spec
 try{
 let item=weatherCache.get(src)
 if(!item||item.until<=Date.now()){
 if(!flights.has(src))flights.set(src,download(spec).finally(()=>flights.delete(src)))
 item=await flights.get(src)
 }
 return new Response(item.body,{headers:item.headers})
 }catch(e){return Response.json({error:'No se pudo consultar el proveedor'},{status:e.message==='429'?429:502,headers:{'Cache-Control':'no-store'}})}
}
