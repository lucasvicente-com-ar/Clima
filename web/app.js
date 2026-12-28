const $=s=>document.querySelector(s),models=['ecmwf_ifs025','gfs_global','icon_global','gem_global'],names=['ECMWF','GFS','ICON','GEM'],origins=['Europa','EE. UU.','Alemania','Canadá'],colors=['#62ddd1','#879cff','#ffb16d','#dc94ff'],keys=['temperature_2m_max','temperature_2m_min','precipitation_sum','wind_speed_10m_max','weather_code'],home={name:'Formosa',country:'Argentina',latitude:-26.18,longitude:-58.17}
let place=home,data,index=0,mode=2,request=0
const svg=p=>'<svg viewBox="0 0 24 24"><path d="'+p+'"/></svg>',icons=['M9 14V5a3 3 0 0 1 6 0v9a5 5 0 1 1-6 0M12 10v8','M12 2Q5 11 5 15a7 7 0 0 0 14 0Q19 11 12 2Z','M2 8h10a3 3 0 1 0-3-3M2 12h17a3 3 0 1 0-3-3M4 16h10a3 3 0 1 1-3 3'].map(svg)
function weather(c,night=false){
 if(c==null)return ''
 const snow=c>=71&&c<=77||c===85||c===86
 const desc=c===0?'Despejado':c<3?'Parcialmente nublado':c===3?'Nublado':c<50?'Niebla':snow?'Nieve':c>=95?'Tormenta':c<60?'Llovizna':'Lluvia'
 const path=(d,tone='cloud')=>'<path class="'+tone+'" d="'+d+'"/>'
 const cloud='M7 16a4.5 4.5 0 0 1-.5-8.97A6.1 6.1 0 0 1 18 9a3.5 3.5 0 0 1 0 7Z'
 let art
 if(c===0)art=night?path('M20.5 14.2A8.7 8.7 0 0 1 9.8 3.5 8.7 8.7 0 1 0 20.5 14.2Z','moon'):
 '<circle class="sun" cx="12" cy="12" r="4.5"/>'+path('M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5','sun')
 else if(c<3)art=(night?path('M5.1 12.6A5.8 5.8 0 0 1 9 2.7a5.5 5.5 0 0 0 2.4 6.1','moon'):path('M5.4 12.5A4.1 4.1 0 1 1 12 8.7M8 2v1.3M1.5 9h1.3M3.4 4.4l1 1M12.6 4.4l-1 1','sun'))+path('M8 20a3.7 3.7 0 0 1 .1-7.4 5.1 5.1 0 0 1 9.9.9 3.25 3.25 0 0 1 .3 6.5Z')
 else if(c===3)art='<g transform="translate(0 2)">'+path(cloud)+'</g>'
 else if(c<50)art=path('M4 7h13M7 12h14M3 17h13')
 else art='<g transform="translate(0 -1)">'+path(cloud)+'</g>'+
 (c>=95?path('M13 12.5 9.5 18H14l-3 4.5','sun'):snow?path('M9 18v4m-1.8-3 3.6 2m-3.6 0 3.6-2M16 18v4m-1.8-3 3.6 2m-3.6 0 3.6-2','rain'):path(c<60?'M9 18.5l-.6 1.4m7-1.4-.6 1.4':'M8 18l-1 2.5m5.5-2L11 22m6-4-1 2.5','rain'))
 const label=desc+(night?' de noche':'')
 return '<svg class="wx" viewBox="0 0 24 24" role="img" aria-label="'+label+'"><title>'+label+'</title>'+art+'</svg>'
}
const fmt=(v,u='°')=>Number.isFinite(v)?v.toLocaleString('es-AR',{maximumFractionDigits:u===' mm'?1:0})+u:'—'
const mean=a=>a.length?a.reduce((x,y)=>x+y)/a.length:null
const tone=v=>'rgb('+color(v,[0,7,14,20,28,38,50,70,95],['#fafbff','#ecf7ff','#51d8fb','#00cdeb','#00e39e','#91eb36','#ffce33','#ff7842','#ec4856'])+')'
function dayHeader(i,summary=false,withTotal=false){
 const day=new Date(data.daily.time[i]+'T12:00').toLocaleDateString('es-AR',{weekday:'long',day:'numeric'})
 const rain=valuesAt(data.daily,'precipitation_sum',i,models),n=rain.filter(v=>v>0).length
 const state=n===0?'dry':n===rain.length?'wet':'mixed'
 const short=day.slice(0,3)+' '+Number(data.daily.time[i].slice(-2))
 let badge=rain.length?'<em class="'+state+'" title="'+n+' de '+rain.length+' con lluvia">'+n+'/'+rain.length+'<span class="rainText"> con lluvia</span></em>':''
 if(withTotal){
 const mm=mean(valuesAt(data.daily,keys[2],i,members()))
 const amount=mm>0&&mm<.05?'&lt;0,1 mm':fmt(mm,' mm')
 badge='<em class="day-mm '+(mm>0?'wet':'dry')+'" title="Acumulado diario · '+model.value+'">'+amount+'</em>'
 }
 let forecast=''
 if(summary){
 const ms=members(),values=k=>valuesAt(data.daily,keys[k],i,ms)
 const icon=weather(frequent(values(4).map(category)))
 const high=fmt(mean(values(0))),low=fmt(mean(values(1)))
 forecast='<span class="summary">'+icon+'<span>'+high+' <small>'+low+'</small></span></span>'
 }
 return '<button class="day'+(index===i?' chosen':'')+'" data-day="'+i+'" aria-pressed="'+(index===i)+'"><span class="fullDay">'+day[0].toUpperCase()+day.slice(1)+'</span><span class="shortDay">'+short+'</span>'+forecast+badge+'</button>'

}
function dailyValue(value,low){
 if(mode===0)return '<div>'+fmt(value)+' <span>'+fmt(low)+'</span></div>'
 if(!Number.isFinite(value))return '—'
 return mode===1?fmt(value,' mm').replace(' mm','<span class="suffix"> mm</span>'):'<div class="windValue" style="--speed:'+tone(value)+'">'+Math.round(value*unit)+'<span class="suffix">'+(unit===1?' km/h':' kt')+'</span></div>'
}
function render(){
 $('nav').innerHTML=['Temperatura','Lluvia','Viento'].map((n,i)=>'<button aria-label="'+n+'" title="'+n+'" data-mode="'+i+'" aria-pressed="'+(mode===i)+'">'+icons[i]+'<span>'+n+'</span>'+'</button>').join('')
 if(!data)return
 let d=data.daily,days=d.time,dates=days.map(s=>new Date(s+'T12:00:00')),get=(k,i,m)=>d[keys[k]+'_'+models[m]]?.[i],all=(k,i)=>models.map((_,m)=>get(k,i,m)).filter(Number.isFinite),temp=all(0,index),rain=all(2,index),wind=all(3,index)
 $('#city').textContent=[place.name.replace(/^Ciudad de /,''),place.country].filter(Boolean).join(', ')
 const date=dates[index].toLocaleDateString('es-AR',{weekday:'short',day:'numeric',month:'short'}).replaceAll('.','')
 const agreement=rain.length?' · '+rain.filter(x=>x>0).length+'/'+rain.length+' con lluvia':''
 const range=temp.length?' · Máx. '+fmt(Math.min(...temp))+'–'+fmt(Math.max(...temp)):''
 $('#detail').textContent=date+agreement+range
 $('#period').textContent=dates[index].toLocaleDateString('es-AR',{weekday:'short',day:'numeric',month:'short'})
 drawMap();syncHours()
 const cell=(html,i)=>'<td class="'+(i===index?'active':'')+'"><button data-day="'+i+'" aria-pressed="'+(i===index)+'">'+html+'</button></td>'
 function val(i,m){let v=k=>m==null?mean(all(k,i)):get(k,i,m);return dailyValue(v(mode?mode+1:0),v(1))}
 $('table').innerHTML='<thead><tr><th>Modelo<small class="measure">'+['°C','mm',unit===1?'km/h':'kt'][mode]+'</small></th>'+days.map((_,i)=>'<th class="'+(index===i?'active':'')+'">'+dayHeader(i)+'</th>').join('')+'</tr></thead><tbody>'+names.map((n,m)=>'<tr><th><i style="background:'+colors[m]+'"></i>'+n+'<small>'+origins[m]+'</small></th>'+days.map((_,i)=>cell(weather(get(4,i,m))+val(i,m),i)).join('')+'</tr>').join('')+'</tbody><tfoot><tr><th>Promedio</th>'+days.map((_,i)=>'<td class="'+(i===index?'active':'')+'">'+val(i)+'</td>').join('')+'</tr></tfoot>'
 regionalDraw();addStation();if(view===false)$('#status').textContent=['Máxima / mínima en °C','Precipitación acumulada en mm','Viento máximo a 10 m en '+(unit===1?'km/h':'kt')][mode]+' · Consulta '+new Date(data.at).toLocaleString('es-AR',{dateStyle:'short',timeStyle:'short'})
}
document.onclick=e=>{
 let b=e.target.closest('button')
 if(b?.dataset.day!=null){index=+b.dataset.day;render();updateSelectedHours()}
 if(b?.dataset.mode!=null){stopIR();mode=+b.dataset.mode;if(mode===1&&isToday())openIR();else{render();if(mode!==1)gridLoad()}}
 if(!e.target.closest('form'))$('#results').replaceChildren()
}
function read(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}}
// Use a deadline that also works in WebViews without AbortSignal.timeout.
async function timedRequest(url,ms,cache='default'){
 const control=new AbortController()
 const timer=setTimeout(()=>control.abort(),ms)
 try{
 const r=await fetch(url,{signal:control.signal,cache})
 if(!r.ok)throw Object.assign(new Error('HTTP '+r.status),{status:r.status})
 const body=await r.arrayBuffer()
 return new Response(body,{headers:r.headers})
 }finally{clearTimeout(timer)}
}
async function meteo(url,ms,cache='default'){
 let local,irRequest=url.startsWith(irRoot)
 if(irRequest)local='/meteo/ir/'+url.slice(irRoot.length).replace(irTiles,'/')
 else{
 const query=new URL(url).searchParams
 const kind=query.has('name')?'city':query.has('hourly')?'hourly':query.get('latitude').includes(',')?'grid':'daily'
 const args=new URLSearchParams()
 for(const k of ['latitude','longitude','name','timezone'])if(query.has(k))args.set(k,query.get(k))
 local='/meteo/'+kind+'?'+args
 }
 let failure
 for(const path of [local,url]){
 try{
 const r=await timedRequest(path,ms,cache)
 if(irRequest){
 if(!r.headers.get('layer-time-actual')||!r.headers.get('content-type')?.includes('image/png'))throw Error('IR')
 }else if(!r.headers.get('content-type')?.includes('json'))throw Error('JSON')
 return r
 }catch(e){failure=e}
 }
 throw failure
}
function imageReady(image,src){
 return new Promise((resolve,reject)=>{
 image.onload=()=>resolve()
 image.onerror=()=>reject(Error('No se pudo leer la imagen'))
 image.src=src
 })
}
function localStamp(zone){
 const parts=new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',hourCycle:'h23'}).formatToParts(new Date())
 const v={}
 for(const p of parts)v[p.type]=p.value
 return v.year+'-'+v.month+'-'+v.day+'T'+v.hour
}

let forecastRetry,hourRetry
async function load(p){
 clearTimeout(forecastRetry);forecastRetry=null
 let id=++request,k=p.latitude+','+p.longitude,x
 $('#msg').textContent=data?'Actualizando '+p.name+'…':''
 try{
 let r=await meteo('https://api.open-meteo.com/v1/forecast?latitude='+p.latitude+'&longitude='+p.longitude+'&daily='+keys.join(',')+'&models='+models.join(',')+'&timezone=auto&forecast_days=7',12000,'no-store')
 x=await r.json();if(!x.daily?.time?.length)throw Error()
 x.at=Date.now()
 if(id!==request)return
 try{localStorage.setItem(k,JSON.stringify(x));localStorage.setItem('city',JSON.stringify(p))}catch{}
 $('#msg').textContent=''
 }catch{
 if(id!==request)return
 forecastRetry=setTimeout(()=>{if(id===request&&(!data||p===place))load(p)},65000)
 x=read(k)
 if(!x&&k==='-26.18,-58.17'&&localStamp('America/Argentina/Cordoba').startsWith('2026-12-20')){x=await (await fetch('formosa.json')).json();x.at=1797792604000}
 if(id!==request)return
 if(!x){$('#msg').textContent='No se pudo consultar '+p.name+'. Intentá actualizar nuevamente.';if(!data)$('#detail').textContent='Sin conexión con el pronóstico. Reintento automático.';return}
 $('#msg').textContent='Sin actualización. Copia guardada el '+new Date(x.at).toLocaleString('es-AR')+'.'
 }
 index=Math.max(0,x.daily.time.indexOf(data?.daily.time[index]))
 data=x;place=p;hourly=null;matchStation();map.setView([place.latitude,place.longitude],map.getZoom(),{animate:false});render();getHours();gridLoad()
}
$('#refresh').onclick=()=>{rainCache.clear();rainWindow='';load(place);regionalFetch();updateIR(true)}
let q=$('#query'),out=$('#results'),timer,seq=0,choices=[]
function show(list){
 choices=list;out.replaceChildren()
 for(let p of list){let b=document.createElement('button');b.type='button';b.textContent=[...new Set([p.name,p.admin1,p.country].filter(Boolean))].join(', ');b.onclick=()=>{seq++;clearTimeout(timer);q.value='';show([]);load(p)};out.append(b)}
}
function note(s){show([]);let a=document.createElement('div');a.textContent=s;out.append(a)}
q.oninput=()=>{
 let s=q.value.trim(),n=++seq;clearTimeout(timer);show([])
 if(s.length<2)return
 note('Buscando…')
 timer=setTimeout(async()=>{try{
 let j=await (await meteo('https://geocoding-api.open-meteo.com/v1/search?name='+encodeURIComponent(s)+'&count=6&language=es',8000)).json()
 if(seq===n)j.results?.length?show(j.results):note('Sin coincidencias')
 }catch{if(seq===n)note('No se pudo consultar el buscador')}},300)
}
$('form').onsubmit=e=>{e.preventDefault();out.querySelector('button')?.click()}
q.onkeydown=e=>{if(e.key==='Escape'){seq++;show([]);q.blur()}}

let hourly,job=0,clock,view=true,unit=1
const map=L.map('map',{zoomControl:false,minZoom:4,maxZoom:11,attributionControl:false,worldCopyJump:true}).setView([-26.18,-58.17],7)
L.control.attribution({prefix:false}).addTo(map)
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(map)
let mark=L.marker(map.getCenter(),{interactive:false,icon:L.divIcon({className:'pin',html:'',iconSize:[0,0]})}).addTo(map)
$('#plus').onclick=()=>map.zoomIn()
$('#minus').onclick=()=>map.zoomOut()
$('#center').onclick=()=>map.panTo([place.latitude,place.longitude])
map.on('click',e=>{let {lat,lng}=e.latlng.wrap();load({name:lat.toFixed(2)+'°, '+lng.toFixed(2)+'°',latitude:+lat.toFixed(4),longitude:+lng.toFixed(4)})})
new ResizeObserver(()=>map.invalidateSize()).observe($('#top'))
$('#fold').onclick=()=>{$('#panel').classList.toggle('folded');toggleMap(false)}
function toggleMap(v){
 document.body.classList.toggle('nomap',v)
 if(v)$('#panel').classList.remove('folded');else scheduleMap(150)
 $('#mapToggle').title=v?'Mostrar mapa':'Ocultar mapa'
 $('#mapToggle').setAttribute('aria-label',$('#mapToggle').title)
}
$('#mapToggle').onclick=()=>toggleMap(!document.body.classList.contains('nomap'))
let grid,layer,gridId=0,delay,moving=false
const fields=[keys[0],keys[2],keys[3],'wind_direction_10m_dominant'],scales=[[-10,0,10,20,30,40,50],[0.1,1,3,6,12,24,50,100],[0,7,14,21,28,35,50]],pal=[['#674dbe','#377ed3','#13a3bb','#53bc85','#eab347','#e56538','#b42455'],['#8bb4ec','#3e84d9','#15c5e0','#1ed39f','#83d749','#ffda47','#fa5335','#ae2376'],['#453b91','#3152a7','#1579b3','#009d9c','#45b678','#cccc41','#df6542']]
function color(v,a,b){
 let j=1;while(j<a.length-1&&a[j]<v)j++
 let r=Math.max(0,Math.min(1,(v-a[j-1])/(a[j]-a[j-1])))
 return [1,3,5].map(t=>Math.round(parseInt(b[j-1].slice(t,t+2),16)*(1-r)+parseInt(b[j].slice(t,t+2),16)*r))
}
const paused=()=>document.hidden||document.body.classList.contains('nomap')||!map.getSize().x||!map.getSize().y
const wait=ms=>new Promise(ok=>setTimeout(ok,ms))
const pending=new Map()
function once(key,run){
 if(!pending.has(key))pending.set(key,run().finally(()=>pending.delete(key)))
 return pending.get(key)
}
function remember(cache,key,value,limit){
 cache.delete(key);cache.set(key,value)
 if(cache.size>limit)cache.delete(cache.keys().next().value)
 return value
}
const gridCache=new Map()
let gridMessage='',gridRetry,blockedUntil=0
function scheduleMap(ms=400){
 clearTimeout(delay)
 delay=setTimeout(()=>ir?updateIR():gridLoad(),ms)
}
map.on('movestart',()=>{moving=true;clearTimeout(delay)})
map.on('moveend resize',()=>{moving=false;scheduleMap()})
window.addEventListener('online',()=>scheduleMap(50))
document.addEventListener('visibilitychange',()=>{if(!paused())scheduleMap(100)})
// GeoMet GDPS supplies native 0.15° cumulative precipitation. The viewport
// selects a subset, never the grid spacing or the sample origin.
const rainCache=new Map()
let rainMap=null,rainWindow='',rainRun=null
function rainBounds(bounds){
 const edge=(v,low,limit)=>Math.max(-limit,Math.min(limit,(low?Math.floor((v-.3)/24):Math.ceil((v+.3)/24))*24))||0
 return [edge(bounds.getWest(),true,180),edge(bounds.getSouth(),true,90),edge(bounds.getEast(),false,180),edge(bounds.getNorth(),false,90)]
}
function rainPeriod(day,zone,now){
 const hour=3600000,utc=Date.parse(day+'T00:00Z')
 const time=new Intl.DateTimeFormat('sv-SE',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
 const offset=Date.parse(time.format(utc).replace(' ','T')+'Z')-utc
 const start=utc-Math.round(offset/(3*hour))*3*hour
 const run=Math.floor(Math.min(start,now-8*hour)/(12*hour))*12*hour
 return {start,end:start+24*hour,run,local:time.format(start).slice(-5)}
}
// Only accept a single uncompressed, north-up Float32 GeoTIFF band.
function decodeRain(buffer,box){
 const d=new DataView(buffer)
 if(d.getUint16(0)!==0x4949||d.getUint16(2,true)!==42)throw Error('GeoTIFF')
 const offset=d.getUint32(4,true),tags=new Map()
 const n=d.getUint16(offset,true)
 for(let i=0;i<n;i++){
 const p=offset+2+i*12,tag=d.getUint16(p,true),type=d.getUint16(p+2,true)
 const size=({3:2,4:4,12:8})[type]
 if(!size)continue
 const count=d.getUint32(p+4,true),pos=count*size>4?d.getUint32(p+8,true):p+8
 tags.set(tag,j=>{
 if(j>=count)throw Error('GeoTIFF tag')
 const index=pos+j*size
 return type===3?d.getUint16(index,true):type===4?d.getUint32(index,true):d.getFloat64(index,true)
 })
 }
 const get=(tag,j=0)=>tags.get(tag)(j)
 const w=get(256),h=get(257),strip=get(278)
 const west=get(33922,3)+.075,north=get(33922,4)-.075
 if(get(258)!==32||get(259)!==1||get(277)!==1||get(339)!==3||!strip||
 Math.abs(get(33550)-.15)>1e-6||Math.abs(get(33550,1)-.15)>1e-6||
 Math.abs(west-box[0])>.001||Math.abs(north-box[3])>.001||
 w!==Math.round((box[2]-box[0])/.15)||h!==Math.round((box[3]-box[1])/.15))throw Error('Grilla GEM')
 const values=new Float32Array(w*h)
 for(let y=0;y<h;y+=strip){
 const s=y/strip,base=get(273,s),count=Math.min(strip,h-y)*w
 if(get(279,s)!==count*4)throw Error('Datos incompletos')
 for(let i=0;i<count;i++)values[y*w+i]=d.getFloat32(base+4*i,true)
 }
 return {w,h,west:box[0],north:box[3],values}
}
async function rainField(box,period,run){
 const iso=t=>new Date(t).toISOString().replace('.000Z','Z')
 const [x,y,X,Y]=box.map((n,i)=>(n+(i%2 ? .075 : -.075)).toFixed(3))
 async function readAt(t){
 const url='https://geo.weather.gc.ca/geomet?SERVICE=WCS&VERSION=2.0.1&REQUEST=GetCoverage&COVERAGEID=GDPS_15km_Precip-Accum&SUBSETTINGCRS=EPSG:4326&SUBSET=x('+x+','+X+')&SUBSET=y('+y+','+Y+')&RESOLUTION=x(0.15)&RESOLUTION=y(0.15)&FORMAT=image/tiff&TIME='+iso(t)+'&DIM_REFERENCE_TIME='+iso(run)
 if(rainCache.has(url))return rainCache.get(url)
 return once(url,async()=>{
 const r=await timedRequest(url,18000)
 return remember(rainCache,url,decodeRain(await r.arrayBuffer(),box),12)
 })
 }
 const [a,b]=await Promise.all([period.start===run?null:readAt(period.start),readAt(period.end)])
 const values=b.values.map((end,i)=>{
 const start=a?a.values[i]:0
 return start>=0&&end>=0&&start<10000&&end<10000?Math.max(0,end-start):NaN
 })
 if(!values.some(Number.isFinite))throw Error('GEM sin datos')
 return {...b,values}
}
function rainValue(field,x,y){
 const {values:v,w,h}=field
 if(x<0||y<0||x>=w-1||y>=h-1)return NaN
 const i=Math.floor(x),j=Math.floor(y),p=x-i,q=y-j,k=j*w+i
 return (v[k]*(1-p)+v[k+1]*p)*(1-q)+(v[k+w]*(1-p)+v[k+w+1]*p)*q
}
function rainPalette(){
 const lut=new Uint32Array(10001)
 const rgb=new Uint8Array(lut.buffer)
 for(let i=10;i<lut.length;i++){
 const mm=i/100
 rgb.set(color(mm,scales[1],pal[1]),4*i)
 rgb[4*i+3]=Math.round(215*Math.min(1,Math.sqrt(mm/1.5)))
 }
 return lut
}
const rainColors=rainPalette()
function makeRainMap(field,box){
 const tiles=L.gridLayer({pane:'overlayPane',keepBuffer:1,updateWhenZooming:false,bounds:L.latLngBounds([box[1],box[0]],[box[3],box[2]]),attribution:'<a href="https://eccc-msc.github.io/open-data/en/msc-data/nwp_gdps/readme_gdps-geomet/">ECCC · GeoMet</a>'})
 tiles.createTile=c=>{
 const tile=document.createElement('canvas'),size=tile.width=tile.height=256
 const ctx=tile.getContext('2d'),img=ctx.createImageData(size,size),pixels=new Uint32Array(img.data.buffer)
 const span=2**c.z*256,dx=360/span/.15
 const left=((c.x*256+.5)*360/span-180-field.west)/.15
 for(let j=0;j<size;j++){
 const lat=Math.atan(Math.sinh(Math.PI*(1-2*(c.y*256+j+.5)/span)))*180/Math.PI
 const row=(field.north-lat)/.15
 for(let i=0;i<size;i++){
 const mm=rainValue(field,left+i*dx,row)
 if(mm>=.1)pixels[j*size+i]=rainColors[Math.min(10000,Math.round(mm*100))]
 }
 }
 ctx.putImageData(img,0,0)
 return tile
 }
 tiles.field=field
 return tiles
}
function rainStatus(period,state){
 const note=$('#key small')
 if(!note)return
 note.textContent=state||'GEM · 15 km'
 const old=$('#rainReading')
 if(old)old.remove()
 if(!rainMap)return
 const f=rainMap.field
 const mm=rainValue(f,(place.longitude-f.west)/.15,(f.north-place.latitude)/.15)
 const line=document.createElement('div')
 line.id='rainReading'
 line.textContent='Mapa GEM · 24 h desde '+period.local+' · '+fmt(mm,' mm')
 $('#key').append(line)
}
async function loadRain(id){
 const day=data.daily.time[index],zone=data.timezone
 const period=rainPeriod(day,zone,Date.now())
 const key=[day,zone,period.run].join('/')
 const valid=()=>id===gridId&&mode===1&&!ir&&data.daily.time[index]===day&&data.timezone===zone
 if(key!==rainWindow){
 rainMap?.remove();rainMap=null;rainWindow=key;rainRun=null
 }
 if(rainMap&&rainMap.options.bounds.contains(map.getBounds().pad(.01))){rainStatus(period);return}
 const box=rainBounds(map.getBounds())
 rainStatus(period,'Cargando GEM…')
 for(const run of rainRun==null?[period.run,period.run-43200000]:[rainRun]){
 try{
 const field=await rainField(box,period,run)
 if(!valid())return
 const next=makeRainMap(field,box)
 next.addTo(map)
 rainMap?.remove();rainMap=next;rainRun=run
 rainStatus(period)
 return
 }catch{if(!valid())return}
 }
 rainStatus(period,'GEM · Reintentando…')
 gridRetry=setTimeout(gridLoad,60000)
}
function gridSpec(){
 const zoom=map.getZoom(),c=map.project(map.getCenter(),zoom),size=map.getSize()
 const dx=Math.ceil(Math.max(768,size.x*1.4)/8/32)*32,dy=Math.ceil(Math.max(512,size.y*1.5)/4/32)*32
 const left=Math.round(c.x/dx)*dx-4*dx,top=Math.round(c.y/dy)*dy-2*dy
 const point=(i,j)=>map.unproject([left+i*dx,top+j*dy],zoom)
 const nw=point(0,0),se=point(8,4)
 const bounds=L.latLngBounds(nw,se)
 const key=[data.timezone,data.daily.time[0],zoom,left,top,dx,dy].join('|')
 return {point,bounds,key,zoom,zone:data.timezone,day:data.daily.time[0]}
}
function usable(g){
 return g&&g.zone===data.timezone&&g.day===data.daily.time[0]&&g.bounds.contains(map.getBounds())&&Math.abs(g.zoom-map.getZoom())<=2
}
async function fetchGrid(spec,stride){
 const lats=[],lons=[]
 for(let j=0;j<=4;j+=stride)for(let i=0;i<=8;i+=stride){
 const p=spec.point(i,j).wrap()
 lats.push(p.lat.toFixed(3));lons.push(p.lng.toFixed(3))
 }
 const url='https://api.open-meteo.com/v1/forecast?latitude='+lats.join(',')+'&longitude='+lons.join(',')+'&daily='+fields.join(',')+'&models='+models.join(',')+'&timezone='+encodeURIComponent(spec.zone)+'&forecast_days=7'
 const r=await meteo(url,14000).catch(e=>{if(e.status===429)blockedUntil=Date.now()+60000;throw e})
 if(r.status===429)blockedUntil=Date.now()+Math.max(60000,(Number(r.headers.get('Retry-After'))||0)*1000)
 if(!r.ok)throw Error('grid '+r.status)
 let list=await r.json()
 if(!Array.isArray(list)||list.length!==lats.length||list.some(p=>!p.daily?.time?.includes(spec.day)))throw Error('grid incompleta')
 return {...spec,list,stride,at:Date.now()}
}
async function gridLoad(){
 if(!data||ir||paused()||moving)return
 clearTimeout(delay);clearTimeout(gridRetry)
 const id=++gridId
 if(mode===1)return loadRain(id)
 const spec=gridSpec(),cached=gridCache.get(spec.key)
 const current=()=>id===gridId&&!ir&&!moving&&!paused()&&spec.key===gridSpec().key
 if(!usable(grid)||Date.now()-grid.at>3600000)grid=null
 if(cached&&Date.now()-cached.at<3600000)grid=cached
 if(usable(grid)&&grid.zoom===spec.zoom&&Date.now()-grid.at<900000&&!grid.old){
 gridMessage='';drawMap();return
 }
 gridMessage='Actualizando…';drawMap()
 try{
 let next=await once('grid'+spec.key,async()=>{
 if(blockedUntil>Date.now())throw Error()
 try{return await fetchGrid(spec,1)}
 catch{
 if(blockedUntil>Date.now())throw Error()
 await wait(600)
 if(ir||spec.key!==gridSpec().key)throw Error()
 return fetchGrid(spec,2)
 }
 })
 remember(gridCache,spec.key,next,8)
 if(!current())return
 grid=next;gridMessage=''
 try{localStorage.setItem('brisa:lastGrid',JSON.stringify({...grid,bounds:[grid.bounds.getNorthWest(),grid.bounds.getSouthEast()]}))}catch{}
 }catch{
 if(!current())return
 if(!usable(grid)){
 const saved=read('brisa:lastGrid')
 if(saved&&Date.now()-saved.at<3600000){
 saved.bounds=L.latLngBounds(saved.bounds)
 if(usable(saved))grid={...saved,old:true}
 }
 }
 if(!usable(grid))grid=[...gridCache.values()].reverse().find(g=>usable(g)&&Date.now()-g.at<3600000)
 if(grid)gridMessage='Copia · '+new Date(grid.at).toLocaleTimeString('es-AR',{hour:'2-digit',minute:'2-digit'})
 else gridMessage=blockedUntil>Date.now()?'Límite temporal de consultas. Reintento automático.':'Sin datos de la zona. Reintento automático.'
 gridRetry=setTimeout(()=>gridLoad(),Math.max(30000,blockedUntil-Date.now()))
 }
 drawMap()
}
function gridValues(g,k,ms){
 let nodes=g.list.map(p=>{
 const [t,r,s,d]=fields.map((f,n)=>(n===3?circular:mean)(valuesAt(p.daily,f,k,ms)))
 return [t,r,s,d==null||s==null?null:-s*Math.sin(d*Math.PI/180),d==null||s==null?null:s*Math.cos(d*Math.PI/180)]
 })
 const columns=8/g.stride+1
 const bad=nodes.filter(row=>!Number.isFinite(row[mode])).length
 if(bad>nodes.length/4)return null
 if(bad)$('#key small').textContent='Interpolación parcial'
 return Array.from({length:45},(_,i)=>{
 const x=i%9/g.stride,y=Math.floor(i/9)/g.stride
 return Array.from({length:5},(_,n)=>{
 const exact=nodes[y*columns+x]?.[n]
 if(Number.isInteger(x)&&Number.isInteger(y)&&Number.isFinite(exact))return exact
 let value=0,weights=0
 nodes.forEach((row,j)=>{
 if(!Number.isFinite(row[n]))return
 let dist=(x-j%columns)**2+(y-Math.floor(j/columns))**2
 if(dist>2.01)return
 let weight=1/Math.max(.01,dist)
 value+=weight*row[n];weights+=weight
 })
 return weights?value/weights:null
 })
 })
}
const irRoot='https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/GOES-East_ABI_Band13_Clean_Infrared/default/'
const irTiles='/GoogleMapsCompatible_Level6/'
const geoRoot=irRoot.replace('Band13_Clean_Infrared','GeoColor')
const geoTiles='/GoogleMapsCompatible_Level7/'
let geo=true
const motion=matchMedia('(prefers-reduced-motion: reduce)')
let frames=[],frameIndex=0,irTimer,selectedIR=null,autoIR=!motion.matches
const frameCount=7,stepIR=600000
const timeIR=new Intl.DateTimeFormat('es-AR',{timeZone:'America/Argentina/Buenos_Aires',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
let ir=false,irLayer,irDate,irJob=0,irProblem='',irBusy=false,lastCheck=0
const rainCtl=document.createElement('div')
rainCtl.id='rainCtl';rainCtl.hidden=true
rainCtl.innerHTML='<button id="geo" title="GOES-Este · GeoColor">Satélite HD</button><button id="obs" title="Última imagen infrarroja de GOES-Este">IR 13</button><button id="mm">Pronóstico mm</button>'
$('#top').append(rainCtl)
function isToday(){
 return data&&data.daily.time[index]===localStamp(data.timezone).slice(0,10)
}
function rainControls(){
 rainCtl.hidden=mode!==1
 $('#geo').setAttribute('aria-pressed',ir&&geo)
 $('#obs').setAttribute('aria-pressed',ir&&!geo)
 $('#mm').setAttribute('aria-pressed',!ir)
}
function stopIR(){
 clearTimeout(irTimer);frames=[];frameIndex=0;selectedIR=null;irView='';ir=false;syncPlay();irJob++;irBusy=false;clearTimeout(irRetry)
 if(irLayer)irLayer.remove()
 irLayer=null;irDate=null;irProblem=''
}
function openIR(useGeo=geo){
 if(geo!==useGeo){stopIR();geo=useGeo;latest=null}
 if(clock)play()
 if(ir){updateIR(true);return}
 if(data&&!isToday()){
 let i=data.daily.time.indexOf(localStamp(data.timezone).slice(0,10))
 if(i<0){$('#msg').textContent='No hay pronóstico vigente para hoy. Actualizá los datos.';return}
 index=i;updateSelectedHours()
 }
 gridId++;clearTimeout(delay);clearTimeout(gridRetry);ir=true;render();updateIR()
}
$('#obs').onclick=()=>openIR(false)
$('#geo').onclick=()=>openIR(true)
$('#mm').onclick=()=>{stopIR();render()}
function showIR(){
 if(layer){layer.remove();layer=null}
 if(geo){
 const label=document.createElement('span')
 label.textContent=place.name
 mark.setLatLng([place.latitude,place.longitude]).setIcon(L.divIcon({className:'sat-point',iconSize:[0,0],html:label.outerHTML}))
 if(!map.hasLayer(mark))mark.addTo(map)
 }else if(map.hasLayer(mark))mark.remove()
 const legend=$('#key')
 if(!$('#irRange')){
 legend.innerHTML='<a target="_blank" rel="noopener" href="https://worldview.earthdata.nasa.gov/?l=GOES-East_ABI_Band13_Clean_Infrared">GOES-Este · IR 13 · NASA GIBS</a><div class="irTime"><b></b><span></span></div><div class="irLine"><button id="irToggle"></button><input type="range" min="0" step="1" id="irRange" aria-label="Hora de imagen satelital"></div><small></small>'
 $('#irToggle').onclick=toggleIR
 $('#irRange').oninput=e=>{autoIR=false;clearTimeout(irTimer);selectedIR=frames[+e.target.value]?.at;displayIR(+e.target.value)}
 }
 const link=legend.querySelector('a')
 link.textContent='GOES-Este · '+(geo?'GeoColor HD':'IR 13')+' · NASA GIBS'
 link.href='https://worldview.earthdata.nasa.gov/?l=GOES-East_ABI_'+(geo?'GeoColor':'Band13_Clean_Infrared')
 const gap=frameIndex>0?(frames[frameIndex]?.at-frames[frameIndex-1]?.at)/60000:0
 const time=irDate?timeIR.format(irDate)+' (AR)'+(gap>10?' · +'+gap+' min':''):'Buscando imagen…'
 legend.querySelector('b').textContent=irDate||irBusy?time:'Sin imagen'
 legend.querySelector('.irTime span').textContent=irBusy?'Carga '+frames.length+'/'+frameCount:frames.length?(frameIndex+1)+' / '+frames.length:''
 const range=$('#irRange')
 range.max=Math.max(0,frames.length-1);range.value=frameIndex;range.disabled=frames.length<2
 range.setAttribute('aria-valuetext',time)
 legend.querySelector('small').textContent=irProblem||(irBusy?'Cargando secuencia…':(irLayer?.coarse||irLayer?.reduced)?'Resolución reducida':geo?'Color diurno · Composición nocturna':'Nubosidad · No mide lluvia en mm')
 syncPlay()
}
function syncPlay(){
 const running=ir?autoIR:!!clock
 const label=(running?'Pausar':'Reproducir')+(ir?' satélite':' semana')
 for(const btn of [$('#play'),$('#irToggle')]){
 if(!btn)continue
 if(btn.title!==label){
 btn.title=label;btn.setAttribute('aria-label',label)
 btn.innerHTML=svg(running?'M5 4h4v16H5zM15 4h4v16h-4z':'M6 3v18l14-9Z')
 }
 }
}
function displayIR(i){
 const frame=frames[i]
 if(!ir||!frame||moving||paused())return
 frameIndex=i
 if(irLayer!==frame.overlay){
 frame.overlay.addTo(map)
 irLayer?.remove()
 irLayer=frame.overlay
 }
 irDate=new Date(frame.at)
 showIR()
}
function runIR(){
 clearTimeout(irTimer)
 if(!ir||irBusy||!autoIR||paused()||moving||frames.length<2)return
 irTimer=setTimeout(()=>{
 if(!ir||irBusy||!autoIR||paused()||moving)return
 displayIR((frameIndex+1)%frames.length)
 runIR()
 },frameIndex===frames.length-1?1450:650)
}
function toggleIR(){
 autoIR=!autoIR;selectedIR=autoIR?null:irDate?.getTime();syncPlay();runIR()
}
motion.addEventListener('change',()=>{if(motion.matches){autoIR=false;selectedIR=irDate?.getTime();clearTimeout(irTimer);syncPlay()}})
const tiles=new Map()
let latest=null,irRetry,irView=''
function irSpec(){
 const b=map.getBounds()
 const maxZoom=geo?7:6
 const target=Math.min(maxZoom,map.getZoom()+(window.devicePixelRatio>1?1:0))
 let z=target
 // Bound memory for the seven decoded images on high-resolution displays.
 while(z>3){
 const lo=map.project(b.getNorthWest(),z).divideBy(256).floor()
 const hi=map.project(b.getSouthEast(),z).divideBy(256).ceil()
 if((hi.x-lo.x)*(hi.y-lo.y)<=40)break
 z--
 }
 const nw=map.project(b.getNorthWest(),z).divideBy(256).floor()
 const se=map.project(b.getSouthEast(),z).divideBy(256).ceil()
 const bounds=L.latLngBounds(map.unproject(nw.multiplyBy(256),z),map.unproject(se.multiplyBy(256),z))
 const jobs=[]
 for(let y=nw.y;y<se.y;y++)for(let x=nw.x;x<se.x;x++)jobs.push({x,y,z})
 const rect=[geo,z,nw.x,nw.y,se.x,se.y].join('/')
 return {jobs,bounds,nw,se,rect,reduced:z<target}
}
async function getTile(z,x,y,stamp){
 const hd=geo
 const key=[hd,stamp,z,y,x].join('/')
 if(tiles.has(key))return tiles.get(key)
 return once(key,async()=>{
 const url=(hd?geoRoot:irRoot)+stamp+(hd?geoTiles:irTiles)+z+'/'+y+'/'+x+'.png'
 let res=await (hd?timedRequest:meteo)(url,14000,stamp==='default'?'no-store':'default')
 if(!res.ok)throw Error('IR '+res.status)
 const actual=res.headers.get('layer-time-actual')
 if(!actual||!Number.isFinite(Date.parse(actual))||stamp!=='default'&&Date.parse(actual)!==Date.parse(stamp))throw Error('Hora IR')
 const blob=await res.blob(),image=new Image(),src=URL.createObjectURL(blob)
 try{
 await imageReady(image,src)
 if(image.naturalWidth!==256||image.naturalHeight!==256)throw Error('PNG inválido')
 const probe=document.createElement('canvas')
 probe.width=probe.height=12
 const sample=probe.getContext('2d')
 sample.drawImage(image,0,0,12,12)
 if(!sample.getImageData(0,0,12,12).data.some((v,i)=>i%4===3&&v>0))throw Error('Sector vacío')
 }finally{URL.revokeObjectURL(src)}
 const result={image,stamp:actual}
 return remember(tiles,[hd,actual,z,y,x].join('/'),result,96)
 })
}
async function irStamp(jobs,valid){
 if(latest&&Date.now()-latest.checked<280000)return latest.stamp
 const mid=map.project(map.getCenter(),jobs[0].z).divideBy(256)
 const distance=p=>Math.hypot(p.x+.5-mid.x,p.y+.5-mid.y)
 const center=jobs.reduce((a,b)=>distance(b)<distance(a)?b:a)
 for(let p of [center,{z:5,x:10,y:18}]){
 try{
 let {stamp}=await getTile(p.z,p.x,p.y,'default')
 if(!valid())return
 latest={stamp,checked:Date.now()}
 return stamp
 }catch{if(!valid())return}
 }
 if(latest&&Date.now()-Date.parse(latest.stamp)<7200000)return latest.stamp
 throw Error('Sin hora IR')
}
async function mosaic(spec,stamp,valid){
 const {jobs,nw,se}=spec,canvas=document.createElement('canvas')
 canvas.width=(se.x-nw.x)*256;canvas.height=(se.y-nw.y)*256
 const context=canvas.getContext('2d')
 let coarse=false,next=0,failed=false
 async function worker(){
 while(next<jobs.length&&valid()&&!failed){
 const {z,x,y}=jobs[next++],dx=(x-nw.x)*256,dy=(y-nw.y)*256
 try{
 let result
 try{result=await getTile(z,x,y,stamp)}
 catch{
 if(!valid())return
 await wait(350)
 if(!valid())return
 result=await getTile(z,x,y,stamp)
 }
 context.drawImage(result.image,dx,dy)
 }catch{
 if(!valid())return
 try{
 const parent=await getTile(z-1,Math.floor(x/2),Math.floor(y/2),stamp)
 context.drawImage(parent.image,(x%2)*128,(y%2)*128,128,128,dx,dy,256,256)
 coarse=true
 }catch{failed=true}
 }
 }
 }
 await Promise.all(Array.from({length:Math.min(6,jobs.length)},worker))
 if(failed||!valid())throw Error('Mosaico incompleto')
 const image=new Image()
 const png=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
 canvas.width=canvas.height=0
 if(!png||!valid())throw Error('Imagen descartada')
 const url=URL.createObjectURL(png)
 try{await imageReady(image,url)}finally{URL.revokeObjectURL(url)}
 return {image,coarse}
}
async function updateIR(force=false){
 if(!ir||paused()||moving)return
 clearTimeout(irRetry);clearTimeout(irTimer)
 const spec=irSpec(),job=++irJob
 const valid=()=>ir&&job===irJob&&!moving&&!paused()&&irSpec().rect===spec.rect
 const p=map.getCenter().wrap()
 if(p.lat < -75||p.lat>75||p.lng < -152||p.lng>3){
 irLayer?.remove();irLayer=null;irDate=null;frames=[];irBusy=false;irProblem='Fuera de cobertura de GOES-Este';showIR();return
 }
 if(force===true)latest=null
 if(irView!==spec.rect){
 frames=[];frameIndex=0;selectedIR=null;irView=spec.rect
 if(irLayer&&!irLayer.getBounds().contains(map.getBounds())){irLayer.remove();irLayer=null;irDate=null}
 }
 irBusy=true;lastCheck=Date.now();irProblem='';showIR()
 try{
 const end=Date.parse(await irStamp(spec.jobs,valid))
 if(!valid())return
 const previous=frames.slice()
 if(!force&&previous.length===frameCount&&previous.at(-1).at===end&&previous[0].at===end-(frameCount-1)*stepIR&&!previous.some(f=>f.overlay.coarse)){
 irProblem='';return
 }
 const sequence=[]
 const retry=[]
 async function loadFrame(at,again=false){
 const old=previous.find(f=>f.at===at)
 let frame=old
 if(!old||old.overlay.coarse){
 try{
 const stamp=new Date(at).toISOString().replace('.000Z','Z')
 const {image,coarse}=await mosaic(spec,stamp,valid)
 if(!valid())return
 const overlay=L.imageOverlay(image,spec.bounds,{opacity:geo?1:.91,attribution:'GOES-East · NOAA / NASA GIBS'})
 overlay.coarse=coarse
 overlay.reduced=spec.reduced
 frame={at,overlay}
 }catch{
 if(!old&&valid()&&!again)retry.push(at)
 }
 }
 if(!frame||!valid())return
 sequence.push(frame)
 sequence.sort((a,b)=>a.at-b.at)
 frames=sequence
 const keep=frames.findIndex(f=>f.at===(autoIR?irDate?.getTime():selectedIR))
 displayIR(keep>=0?keep:frames.length-1)
 }
 // Show the newest complete mosaic first and buffer the remaining hour.
 for(let n=0;n<frameCount&&valid();n++)await loadFrame(end-n*stepIR)
 if(retry.length&&sequence.length&&valid()){
 await wait(600)
 for(const at of retry)if(valid())await loadFrame(at,true)
 }
 if(!valid())return
 if(!sequence.length)throw Error('Sin escenas')
 // A missing observation can be replaced only by an earlier, dated scene.
 for(let n=frameCount;n<frameCount+2&&sequence.length<frameCount&&valid();n++)await loadFrame(end-n*stepIR,true)
 if(!valid())return
 if(autoIR)displayIR(frames.length-1)
 else{
 const restored=frames.findIndex(f=>f.at===selectedIR)
 if(restored>=0)displayIR(restored)
 }
 if(frames.length<frameCount){
 irProblem=frames.length+' de '+frameCount+' imágenes disponibles · Reintentando…'
 irRetry=setTimeout(()=>updateIR(),45000)
 }else if(frames.some(f=>f.overlay.coarse))irRetry=setTimeout(()=>updateIR(),90000)
 }catch{
 if(!valid())return
 irProblem=irLayer?'Última secuencia disponible · Reintentando…':geo?'HD sin imagen · Probá IR 13':'IR sin imagen · Probá Satélite HD'
 irRetry=setTimeout(()=>updateIR(),25000)
 }finally{if(job===irJob&&ir){irBusy=false;showIR();runIR()}}
}
function checkIR(){if(ir&&!irBusy&&Date.now()-lastCheck>=300000)updateIR()}
setInterval(checkIR,30000)


function drawMap(){
 if(!data)return
 if(ir&&(mode!==1||!isToday())){stopIR();clearTimeout(delay);delay=setTimeout(gridLoad,50)}
 rainControls()
 showStorms()
 $('#map').classList.toggle('rain-map',mode===1&&!ir)
 if(ir||mode!==1){rainMap?.remove();rainMap=null}
 if(ir){showIR();return}
 if(!map.hasLayer(mark))mark.addTo(map)
 if(grid&&(grid.zone!==data.timezone||grid.day!==data.daily.time[0]))grid=null
 let ms=members(),samples=valuesAt(data.daily,fields[mode],index,ms),legend=ms.length>1?'Media '+samples.length+'/4':model.value,v=mean(samples),u=['°',' mm',' km/h'][mode],name=document.createElement('span')
 name.textContent=place.name.replace(/^Ciudad de /,'')
 mark.setLatLng([place.latitude,place.longitude]).setIcon(L.divIcon({className:'pin',iconSize:[0,0],html:'<div class="flag"><div>'+name.innerHTML+'<small>'+legend+' · '+$('#period').textContent+'</small></div><b>'+fmt(v,u)+'</b></div><div class="dot"></div>'}))
 $('#key').innerHTML='<div><b>'+['Temperatura máx. · °C','Lluvia · mm/día','Viento máx. · km/h'][mode]+'</b><small>'+(ms.length>1?'Promedio':model.value)+' · '+(gridMessage||(grid?(grid.stride===2?'menor resolución':'interpolado'):'cargando…'))+'</small></div><i style="background:linear-gradient(90deg,'+pal[mode]+')"></i><div>'+scales[mode].map(n=>'<span>'+n+'</span>').join('')+'</div>'
 if(mode===1){
 const bar=$('#key i')
 bar.nextElementSibling.firstChild.textContent='0,1'
 bar.nextElementSibling.lastChild.textContent='100+'
 layer?.remove();layer=null
 gridLoad();return
 }
 if(!grid){
 layer?.remove();layer=null
 if(gridMessage&&!gridMessage.startsWith('Actualizando'))$('#key').textContent=gridMessage
 return
 }
 const k=grid.list[0].daily.time.indexOf(data.daily.time[index])
 const renderKey=[mode,k,...ms].join('/')
 if(layer&&layer.source===grid&&layer.renderKey===renderKey){
 if(layer.partial)$('#key small').textContent='Interpolación parcial'
 return
 }
 grid.values=k<0?null:gridValues(grid,k,ms)
 if(!grid.values||grid.values.some(row=>!Number.isFinite(row[mode]))){
 layer?.remove();layer=null;$('#key').textContent='Sin datos suficientes para este modelo y día';return
 }
 const previous=layer
 const a=document.createElement('canvas'),w=a.width=321,h=a.height=161
 const ctx=a.getContext('2d'),img=ctx.createImageData(w,h)
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
 const val=sample(i/40,j/40,mode)
 img.data.set([...color(val,scales[mode],pal[mode]),255],(j*w+i)*4)
 }
 ctx.putImageData(img,0,0)
 layer=L.imageOverlay(a.toDataURL(),grid.bounds,{opacity:.96})
 layer.source=grid;layer.renderKey=renderKey;layer.partial=$('#key small').textContent==='Interpolación parcial'
 layer.addTo(map);previous?.remove()
}
function sample(i,j,n){
 let a=Math.min(7,Math.floor(i)),b=Math.min(3,Math.floor(j)),p=i-a,q=j-b,k=a+b*9,v=grid.values
 return (v[k][n]*(1-p)+v[k+1][n]*p)*(1-q)+(v[k+9][n]*(1-p)+v[k+10][n]*p)*q
}
let flow=$('#flow'),ctx=flow.getContext('2d'),pts=[],last=0
let activeLayer=null
function tick(ms){
 requestAnimationFrame(tick)
 if(ms-last<33)return
 last=ms
 let {x:W,y:H}=map.getSize()
 if(flow.width!==W||flow.height!==H||activeLayer!==layer){
 flow.width=W;flow.height=H;pts=[];activeLayer=layer
 }
 if(document.body.classList.contains("nomap")||!layer||!grid?.values||moving||ir||mode===0||motion.matches){ctx.clearRect(0,0,W,H);return}
 let o=map.latLngToContainerPoint(grid.bounds.getNorthWest()),z=map.latLngToContainerPoint(grid.bounds.getSouthEast())
 ctx.globalCompositeOperation='destination-out';ctx.fillStyle='rgba(0,0,0,.105)';ctx.fillRect(0,0,W,H);ctx.globalCompositeOperation='source-over'
 ctx.beginPath();ctx.strokeStyle='#ffffff86';ctx.lineWidth=1.3
 for(let i=0;i<W*H/540;i++){
 let p=pts[i]
 if(!p||p.life--<0||p.x<0||p.y<0||p.x>W||p.y>H){pts[i]={x:Math.random()*W,y:Math.random()*H,life:Math.random()*80};continue}
 let a=(p.x-o.x)*8/(z.x-o.x),b=(p.y-o.y)*4/(z.y-o.y)
 if(!Number.isFinite(a+b)||a<0||b<0||a>8||b>4)continue
 ctx.moveTo(p.x,p.y);p.x+=sample(a,b,3)*.136;p.y+=sample(a,b,4)*.136;ctx.lineTo(p.x,p.y)
 }
 ctx.stroke()
}
requestAnimationFrame(tick)
const tl=$('#timeline'),model=$('#model'),hk=['temperature_2m','apparent_temperature','precipitation','weather_code','wind_speed_10m','wind_gusts_10m','wind_direction_10m','is_day']
let rawHours
function members(){
 return view===true&&model.value!=='Promedio'? [models[names.indexOf(model.value)]]:models
}
function valuesAt(d,key,i,ms){return ms.map(m=>d[key+'_'+m]?.[i]).filter(Number.isFinite)}
function circular(a){
 if(!a.length)return null
 let x=mean(a.map(v=>Math.cos(v*Math.PI/180))),y=mean(a.map(v=>Math.sin(v*Math.PI/180)))
 return Math.hypot(x,y)<1e-6?null:(Math.atan2(y,x)*180/Math.PI+360)%360
}
function category(v){return v===0?0:v<=2?2:v===3?3:v<50?45:v<60?51:v>=95?95:(v>=71&&v<=77||v===85||v===86)?71:61}
function frequent(a){
 if(!a.length)return null
 let counts=new Map()
 for(let v of a)counts.set(v,(counts.get(v)||0)+1)
 return [...counts.keys()].sort((a,b)=>counts.get(b)-counts.get(a)||b-a)[0]
}
function aggregate(h,ms){
 let obj={time:h.time,counts:{},totals:[],risks:[]}
 for(let key of hk){
 obj.counts[key]=[]
 obj[key]=h.time.map((_,i)=>{
 let a=valuesAt(h,key,i,ms)
 obj.counts[key].push(a.length)
 if(key==='wind_direction_10m')return circular(a)
 if(key==='weather_code'){
 obj.risks.push(a.filter(v=>v>=95).length)
 return frequent(a.map(category))
 }
 return key==='is_day'?frequent(a):mean(a)
 })
 }
 obj.counts.totals=[]
 obj.totals=h.time.map((_,i)=>{
 let a=ms.map(m=>h['precipitation_'+m]?.slice(i+1,i+4)).filter(v=>v?.length===3&&v.every(Number.isFinite)).map(v=>v.reduce((x,y)=>x+y,0))
 obj.counts.totals.push(a.length)
 return mean(a)
 })
 return obj
}
async function getHours(retry=false){
 clearTimeout(hourRetry);hourRetry=null
 if(!data)return
 let id=++job,m=models.join(','),key='h'+place.latitude+','+place.longitude+m
 if(!retry){rawHours=hourly=null;tl.innerHTML='<p>Consultando '+model.value+'…</p>'}
 try{
 let x=await(await meteo('https://api.open-meteo.com/v1/forecast?latitude='+place.latitude+'&longitude='+place.longitude+'&hourly='+hk.join(',')+'&models='+m+'&timezone=auto&forecast_days=8',14000)).json()
 if(!x.hourly?.time?.length||x.hourly.time[0].slice(0,10)!==data.daily.time[0])throw Error()
 if(id!==job)return
 if($('#msg').textContent.startsWith('Pronóstico horario guardado'))$('#msg').textContent=''
 rawHours=x.hourly;try{localStorage.setItem(key,JSON.stringify(rawHours))}catch{}
 }catch{
 if(id!==job)return
 hourRetry=setTimeout(()=>{if(id===job)getHours(true)},60000)
 let saved=read(key)
 if(!saved&&key==='h-26.18,-58.17'+m)saved=(await(await fetch('hourly.json')).json()).hourly
 if(id!==job)return
 if(saved?.time[0].slice(0,10)!==data.daily.time[0]){tl.innerHTML='<p>Sin datos horarios de '+model.value+'. Elegí otro modelo o la vista Comparar.</p>';return}
 rawHours=saved;$('#msg').textContent='Pronóstico horario guardado. Reintento automático en un minuto.'
 }
 hourly=aggregate(rawHours,members());if(view)hoursTable()
}
const fullWeek=matchMedia('(min-width:1280px)')
fullWeek.addEventListener('change',()=>{if(view&&hourly)hoursTable()})
function syncHours(){
 if(view&&hourly){
  $('#status').textContent='Hora local · '+(members().length===4?'Promedio de 4 modelos · Estado más frecuente':model.value)+' · Lluvia en las 3 h siguientes · Consulta '+new Date(data.at).toLocaleTimeString('es-AR',{hour:'2-digit',minute:'2-digit'})
 const date=data.daily.time[index]
 const intervals=hourly.time.flatMap((time,i)=>time.startsWith(date)&&Number(time.slice(11,13))%3===0?[hourly.totals[i]]:[])
 const daily=mean(valuesAt(data.daily,keys[2],index,members()))
 if(intervals.length===8&&intervals.every(Number.isFinite)&&Number.isFinite(daily)){
 const sum=intervals.reduce((a,b)=>a+b,0)
 if(Math.abs(sum-daily)>.1)$('#status').textContent='Diario '+fmt(daily,' mm')+' · Suma horaria '+fmt(sum,' mm')+' · '+model.value
 }
 }

 document.querySelectorAll('[data-day].day').forEach(b=>{const active=+b.dataset.day===index;b.classList.toggle('chosen',active);b.setAttribute('aria-pressed',active)})
}
function hoursTable(){
 if(!hourly)return
 let days=data.daily.time,rows=Array.from({length:9},()=>''),points=[],count=0
 let now=localStamp(data.timezone)
 let labels=['','Hora<span class="paired"> · Estado</span>','Estado','<span class="separate">Temperatura</span><span class="paired">T° / Sens.</span>','Sens. térmica','Lluvia / 3 h','Viento','Ráfagas','Dirección'],speed=unit===1?'km/h':'kt',units=['','','','°C','°C','mm',speed,speed,'','']
 for(let [d,date] of days.entries()){
 rows[0]+=dayHeader(d,!fullWeek.matches,true)
 if(!fullWeek.matches&&d!==index)continue
 for(let h=0;h<24;h+=3){
 let stamp=date+'T'+String(h).padStart(2,'0'),j=hourly.time.indexOf(stamp+':00'),[t,f,r,c,s,g,a,light]=hk.map(k=>hourly[k]?.[j])
 let total=hourly.totals[j]

 let current=now.slice(0,10)===date&&Math.floor(+now.slice(-2)/3)*3===h
 let cls=(h===0?' edge':'')+(light===0?' night':'')+(current?' current':'')
 const item=(row,val,css='')=>{
 let field=[null,null,hk[3],hk[0],hk[1],'totals',hk[4],hk[5],hk[6],hk[3]][row],count=hourly.counts[field]?.[j]
 let badge=field&&members().length===4&&count<4?'<sup>'+count+'/4</sup>':''
 rows[row]+='<div class="hr'+cls+'" style="'+css+'">'+val+badge+'</div>'
 }
 const icon=weather(c,light===0)
 const state=({0:'Claro',2:'Parcial',3:'Nublado',45:'Niebla',51:'Llovizna',61:'Lluvia',71:'Nieve',95:'Tormenta'})[c]||'—'
 const arrow=a==null?'—':'<svg class="bearing" role="img" aria-label="Dirección '+Math.round(a)+'°" viewBox="0 0 24 24" style="transform:rotate('+(a+180)+'deg)"><path d="M12 2 21 21 12 17 3 21Z"/></svg>'
 const inline=(value,key)=>{
 const n=hourly.counts[key]?.[j]
 return fullWeek.matches?'':'<span class="paired">'+value+(members().length===4&&n<4?'<sup>'+n+'/4</sup>':'')+'</span>'
 }
 item(1,h+inline(icon+'<span class="condition">'+state+'</span>',hk[3]))
 item(2,icon);item(3,fmt(t)+inline(fmt(f),hk[1]));item(4,fmt(f));item(5,total==null?'—':total===0?'<span class="zero-mm">0</span>':total<.05?'&lt;0,1':fmt(total,' mm').replace(' mm',''))
 for(let [i,v] of [[6,s],[7,g]])item(i,(v==null?'—':Math.round(v*unit))+(i===6?inline(arrow,hk[6]):''),v==null?'':'background:'+tone(v))
 item(8,arrow)
 points.push(t);count++
 }
 }
 let values=points.filter(Number.isFinite),min=Math.min(...values),max=Math.max(...values),path=''
 if(values.length===points.length){
 let py=points.map(t=>130-(t-min)*88/(max-min||1))
 path='M0 175 L0 '+py[0]+' L24 '+py[0]
 for(let i=1;i<count;i++)path+=' C'+(48*i)+' '+py[i-1]+' '+(48*i)+' '+py[i]+' '+(48*i+24)+' '+py[i]
 path+=' L'+count*48+' '+py[count-1]+' V175Z'
 }
 tl.innerHTML='<div class="sheet '+(fullWeek.matches?'allHours':'oneDay')+'" ><svg class="curve" viewBox="0 0 '+count*48+' 175" preserveAspectRatio="none"><defs><linearGradient id="heat" x2="0" y2="1"><stop stop-color="#dda4ed" stop-opacity=".65"/><stop offset="1" stop-color="#f9b6cd" stop-opacity=".05"/></linearGradient></defs><path d="'+path+'" fill="url(#heat)"/></svg>'+rows.map((r,i)=>'<div class="line r'+i+'"><div class="label"><div>'+labels[i]+'</div>'+([6,7].includes(i)?'<button class="unit" title="Cambiar unidades">'+units[i]+'</button>':'<span>'+units[i]+'</span>')+'</div>'+r+'</div>').join('')+'</div>'
 tl.querySelectorAll('.unit').forEach(b=>b.onclick=()=>{unit=unit===1?1/1.852:1;hoursTable()})
 syncHours()

}
function updateSelectedHours(){
 if(view&&hourly&&!fullWeek.matches)hoursTable()
}
function switchView(v){
 view=v;$('#panel').classList.remove('folded')
 $('#regional').hidden=v!==null;$('#region').setAttribute('aria-pressed',v===null)
 tl.hidden=!v;$('.box').hidden=v!==false;model.hidden=!v
 $('#hours').setAttribute('aria-pressed',v===true);$('#compare').setAttribute('aria-pressed',v===false)
 render();if(view&&rawHours){hourly=aggregate(rawHours,members());hoursTable()}
}
model.value='Promedio';model.onchange=()=>{drawMap();if(rawHours){hourly=aggregate(rawHours,members());hoursTable()}}
$('#hours').onclick=()=>switchView(true)
$('#compare').onclick=()=>switchView(false)
function play(){
 if(clock){clearInterval(clock);clock=null}
 else clock=setInterval(()=>{if(data){index=(index+1)%7;render();updateSelectedHours()}},2200)
 syncPlay()
}
$('#play').onclick=()=>ir?toggleIR():play()
syncPlay()

const regionData={},selected={ar:'Formosa Aero',py:'Asunción'},sources={ar:'https://ssl.smn.gob.ar/dpd/zipopendata.php?dato=pron5d',py:'https://www.meteorologia.gov.py/pronostico/'}
const country=()=>place.country_code||(place.country==='Argentina'?'AR':place.country==='Paraguay'?'PY':'')
const normalized=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/^ciudad de /,'').replace(/ aero$/,'')
function lookup(id){
 if(country()!==id.toUpperCase())return
 return Object.keys(regionData[id]?.stations||{}).find(k=>normalized(k)===normalized(place.name))
}
function matchStation(){
 for(let id of ['ar','py']){let station=lookup(id);if(station)selected[id]=station}
}
function addStation(){
 let id=country().toLowerCase(),station=lookup(id)
 if(!station||!regionData[id]||!['ar','py'].includes(id)||(id==='py'&&mode!==0))return
 let source=regionData[id],series=source.stations[station],days=data.daily.time
 if(!days.some(d=>series[d]))return
 let row=document.createElement('tr')
 row.innerHTML='<th><i style="background:#68c3ff"></i>'+(id==='ar'?'SMN':'DMH')+'<small>'+(source.old?'Copia':id==='ar'?'Numérico':'Paraguay')+'</small></th>'+days.map((d,i)=>{
 let v=series[d]
 return '<td class="'+(i===index?'active':'')+'"><button data-day="'+i+'">'+(!v?'—':dailyValue([v.max,v.rain,v.wind][mode],v.min))+'</button></td>'
 }).join('')
 row.title=station+' · Fuera del promedio de los cuatro modelos'
 $('tbody').append(row)
 $('tfoot th').title='Promedio de los cuatro modelos globales'
}
function regionalDraw(){
 if(view!==null||!data)return
 $('#status').textContent='Estaciones independientes del punto del mapa · Elegí una fecha para ver el detalle'
 for(let id of ['ar','py']){
 let root=$('#'+id),ar=id==='ar',source=regionData[id]
 root.replaceChildren()
 let head=document.createElement('header'),link=document.createElement('a')
 link.href=sources[id];link.textContent=ar?'SMN · Argentina':'DMH · Paraguay';link.target='_blank';link.rel='noopener';head.append(link);root.append(head)
 function line(t){let el=document.createElement('p');el.textContent=t;root.append(el)}
 if(!source){line('Consultando datos…');continue}
 const stations=source.stations,dates=data.daily.time,valid=Object.keys(stations).filter(n=>dates.some(d=>stations[n][d])).sort((a,b)=>a.localeCompare(b,'es'))
 if(!valid.length){line('Sin pronósticos vigentes. Consultá la fuente oficial.');continue}
 let sel=document.createElement('select');sel.setAttribute('aria-label',ar?'Estación SMN':'Localidad DMH')
 for(let n of valid)sel.add(new Option(n,n))
 if(!valid.includes(selected[id]))selected[id]=valid[0]
 sel.value=selected[id];sel.onchange=()=>{selected[id]=sel.value;regionalDraw()};head.append(sel)
 let rows=stations[sel.value],wrap=document.createElement('div');wrap.className='rdates';root.append(wrap)
 for(let [i,d] of dates.entries()){
 let v=rows[d];if(!v)continue
 let b=document.createElement('button');b.dataset.day=i;b.className=index===i?'chosen':''
 b.innerHTML=new Date(d+'T12:00:00').toLocaleDateString('es-AR',{weekday:'short',day:'numeric'})+'<b>'+fmt(v.max)+' / '+fmt(v.min)+'</b>'+(ar?'<small>'+fmt(v.rain,' mm')+'</small>':'')
 wrap.append(b)
 }
 let rec=rows[dates[index]]
 if(!rec)line('Sin pronóstico para el día seleccionado.')
 else if(ar){
 let list=document.createElement('div');list.className='rhours'
 list.innerHTML='<div>Hora<b>Temp.</b>Viento km/h<br>Lluvia mm</div>'+rec.hours.map(h=>'<div>'+String(h.hour).padStart(2,'0')+' h<b>'+fmt(h.temp)+'</b>'+h.wind+'<br>'+fmt(h.rain,' mm').replace(' mm','')+'</div>').join('')
 root.append(list)
 }else line(rec.text)
 line((source.old?'Copia del '+new Date(source.at).toLocaleString('es-AR')+' · ':'')+(ar?'Modelo numérico del SMN. Extremos de ocho valores por día. Puede diferir del pronóstico oficial.':'Dirección de Meteorología e Hidrología · Actualizado el '+Object.values(rows)[0].updated))
 }
}
let generation=0
function regionalFetch(){
 let n=++generation
 for(let id of ['ar','py'])(async()=>{
 let source
 try{
 let response=await timedRequest('/'+id,13000)
 source=await response.json()
 if(!source?.stations)throw Error()
 try{localStorage.setItem('reg-'+id,JSON.stringify(source))}catch{}
 }catch{
 source=read('reg-'+id)||await (await fetch('/'+id+'.json')).json()
 source.old=true
 }
 if(n!==generation)return
 regionData[id]=source
 if(lookup(id))selected[id]=lookup(id)
 if(data)render()
 })()
}
$('#region').onclick=()=>{if(clock)play();switchView(null)}
switchView(true);load(read('city')||home);regionalFetch()
const mobileWidth=matchMedia('(max-width:760px)')
function widthChange(e){if(!e.matches)toggleMap(false)}
if(mobileWidth.addEventListener)mobileWidth.addEventListener('change',widthChange)
else mobileWidth.addListener(widthChange)
window.addEventListener('online',()=>{if(hourRetry||forecastRetry)load(place)})

// Avisos a corto plazo. Keep CAP polygons separate from forecast interpolation.
const stormPane=map.createPane('storms')
stormPane.style.zIndex=465
const stormGroup=L.layerGroup().addTo(map)
const stormUI=document.createElement('div')
stormUI.id='storms'
stormUI.innerHTML='<button id="stormBtn" aria-expanded="false" aria-controls="stormList" title="Avisos de tormentas del SMN en Argentina"><svg viewBox="0 0 24 24"><path d="M12 3 2 21h20ZM12 9v5m0 3v1"/></svg><span>SMN …</span></button><div id="stormList" hidden></div>'
$('#top').append(stormUI)
const stormList=$('#stormList'),stormBtn=$('#stormBtn')
let stormData,stormBusy=false,stormKey='',stormFailed=false
function stormOpen(open){
 stormList.hidden=!open
 stormBtn.setAttribute('aria-expanded',open)
}
stormBtn.onclick=()=>stormOpen(stormList.hidden)
document.addEventListener('click',e=>{if(!stormUI.contains(e.target))stormOpen(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')stormOpen(false)})
function parseStorms({at,docs,partial}){
 if(!Number.isFinite(at)||at>Date.now()+60000||Date.now()-at>900000||!Array.isArray(docs))throw Error('RSS')
 const entries=[],removed=new Set()
 const nodes=(root,k)=>Array.from(root.getElementsByTagNameNS('*',k))
 const read=(root,k)=>nodes(root,k)[0]?.textContent.trim()||''
 for(const {xml,url} of docs){
 try{
 if(!/^https:\/\/ssl\.smn\.gob\.ar\/feeds\/CAP\/avisocortoplazo\/\d{4}_\d\d_\d\d_\d{4}_cap_es\.xml$/.test(url))throw Error()
 const doc=new DOMParser().parseFromString(xml,'application/xml')
 if(doc.documentElement.localName!=='alert'||!read(doc,'identifier'))throw Error()
 if(read(doc,'status')!=='Actual'||read(doc,'scope')!=='Public')continue
 const type=read(doc,'msgType')
 if(type==='Update'||type==='Cancel')for(const ref of read(doc,'references').split(/\s+/))removed.add(ref.split(',')[1])
 if(!['Alert','Update'].includes(type))continue
 const sent=read(doc,'sent'),stamp=Date.parse(sent)
 // Some feeds put UTC clock values in -03:00 fields. Only switch when
 // issuance would be in the future and UTC matches the SMN filename.
 const utc=Date.parse(sent.slice(0,19)+'Z')
 const name=sent.slice(0,16).replaceAll('-','_').replace('T','_').replace(':','')
 const shift=stamp>at+60000&&utc<=at&&url.endsWith('/'+name+'_cap_es.xml')?stamp-utc:0
 for(const info of nodes(doc,'info')){
 if(!/tormenta/i.test(read(info,'event')+' '+read(info,'headline')))continue
 const start=Date.parse(read(info,'onset')||read(info,'effective')||sent)-shift
 const end=Date.parse(read(info,'expires'))-shift
 if(!Number.isFinite(start+end)||end<=start||!nodes(info,'polygon').length)throw Error()
 for(const area of nodes(info,'area')){
 const rings=nodes(area,'polygon').map(p=>p.textContent.trim().split(/\s+/).map(pair=>{
 const a=pair.split(',')
 if(a.length!==2||a.some(x=>!x||!Number.isFinite(+x))||Math.abs(+a[0])>90||Math.abs(+a[1])>180)throw Error()
 return a.map(Number)
 }))
 if(!rings.length||rings.some(r=>r.length<4||String(r[0])!==String(r.at(-1))))throw Error()
 entries.push({id:read(doc,'identifier'),title:read(info,'headline')||read(info,'event'),zone:read(area,'areaDesc'),rings,start,end,url})
 }
 }
 }catch{partial=true}
 }
 return {at,partial,entries:entries.filter(x=>!removed.has(x.id))}
}
function showStorms(){
 const now=Date.now(),fresh=stormData&&now-stormData.at<900000
 const alerts=fresh?stormData.entries.filter(a=>a.start<=now&&now<a.end):[]
 const today=!!isToday(),partial=stormFailed||stormData?.partial
 const key=JSON.stringify([today,fresh&&stormData.at,partial,alerts])
 if(key===stormKey)return
 stormKey=key
 stormGroup.clearLayers()
 stormList.replaceChildren()
 stormBtn.classList.toggle('active',alerts.length>0)
 $('#stormBtn span').textContent='SMN '+(fresh?(alerts.length||!partial?alerts.length:'')+(partial?'*':''):stormFailed||stormData?'—':'…')
 function line(tag,txt,root=stormList){
 const el=document.createElement(tag);el.textContent=txt;root.append(el);return el
 }
 line('b','Tormentas ahora · Argentina')
 line('small',!fresh?(stormFailed||stormData?'Avisos sin actualizar':'Consultando al SMN…'):partial?'Datos incompletos del SMN':alerts.length?'Avisos a corto plazo · SMN':'Sin avisos a corto plazo por tormentas')
 if(fresh)line('small','Fuente actualizada a las '+new Date(stormData.at).toLocaleTimeString('es-AR',{timeZone:'America/Argentina/Buenos_Aires',hour:'2-digit',minute:'2-digit'})+' (Argentina)')
 for(const a of alerts){
 const row=line('button',a.zone||a.title)
 line('small',a.title,row)
 const link=line('a','Ver aviso oficial ↗')
 link.href=a.url;link.target='_blank';link.rel='noopener'
 const bounds=L.latLngBounds(a.rings.flat())
 row.onclick=()=>{
 if(!isToday()){index=0;render();updateSelectedHours()}
 stormOpen(false);map.fitBounds(bounds,{padding:[55,55],maxZoom:9})
 }
 if(!today)continue
 for(const ring of a.rings){
 const opts={pane:'storms',bubblingMouseEvents:false,smoothFactor:0}
 L.polygon(ring,{...opts,weight:5,color:'#321b28',opacity:.85,fill:false,interactive:false}).addTo(stormGroup)
 const poly=L.polygon(ring,{...opts,color:/ROJ[OA]/i.test(a.title)?'#ff4949':'#ffae36',weight:2.6,fillOpacity:.15}).addTo(stormGroup)
 poly.on('click',()=>{stormOpen(true);row.focus({preventScroll:true});stormList.scrollTop=row.offsetTop-45})
 }
 }
 const official=line('a','Consultar SMN Argentina ↗')
 official.href='https://www.smn.gob.ar/alertas';official.target='_blank';official.rel='noopener'
}
async function refreshStorms(){
 if(stormBusy||document.hidden)return
 stormBusy=true
 try{
 const url=location.protocol==='file:'||location.hostname.endsWith('github.io')?'https://clima.lucasvicente.chatgpt.site/avisos':'/avisos'
 const res=await timedRequest(url,16000,'no-store')
 stormData=parseStorms(await res.json());stormFailed=false
 }catch{stormFailed=true}
 finally{stormBusy=false;showStorms()}
}
refreshStorms()
setInterval(refreshStorms,180000)
setInterval(showStorms,10000)
$('#refresh').addEventListener('click',refreshStorms)
document.addEventListener('visibilitychange',()=>{if(!document.hidden){showStorms();refreshStorms()}})
window.addEventListener('online',refreshStorms)
