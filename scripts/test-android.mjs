import assert from 'node:assert/strict'
import fs from 'node:fs'
import worker from '../worker/index.js'
const source=fs.readFileSync('web/app.js','utf8')
const base='https://clima.lucasvicente.chatgpt.site'
const irRoot='https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/GOES-East_ABI_Band13_Clean_Infrared/default/'
const irTiles='/GoogleMapsCompatible_Level6/'
const restrictedFetch=async url=>{
 assert.ok(url.startsWith('/meteo/'),'External request from WebView: '+url)
 const result=await worker.fetch(new Request(base+url))
 console.log(url.slice(0,65),result.status)
 return result
}
const {meteo,localStamp}=new Function('fetch','irRoot','irTiles','AbortSignal',source.slice(source.indexOf('async function timedRequest'),source.indexOf('let forecastRetry'))+';return {meteo,localStamp}')(restrictedFetch,irRoot,irTiles,undefined)
const loc='https://api.open-meteo.com/v1/forecast?latitude=-26.18&longitude=-58.17&timezone=auto&'
const urls=[loc+'daily=temperature_2m_max',loc+'hourly=temperature_2m','https://geocoding-api.open-meteo.com/v1/search?name=Formosa',irRoot+'default'+irTiles+'6/36/21.png']
const answers=await Promise.all(urls.map(url=>meteo(url,20000)))
const stamp=answers[3].headers.get('layer-time-actual')
const d=(await answers[0].json()).daily,h=(await answers[1].json()).hourly
assert.equal(d.time[0],localStamp('America/Argentina/Cordoba').slice(0,10))
assert.equal(d.time[0],h.time[0].slice(0,10))
assert.equal(h.time.length,192)
for(const model of ['ecmwf_ifs025','gfs_global','icon_global','gem_global'])assert(Number.isFinite(h['temperature_2m_'+model][0]))
assert((await answers[2].json()).results.length)
const tile=await meteo(irRoot+stamp+irTiles+'6/36/20.png',20000)
assert.equal(tile.headers.get('layer-time-actual'),stamp)
assert.equal(new DataView(await tile.arrayBuffer()).getUint32(0),0x89504e47)
for(const bad of ['daily?latitude=120&longitude=90','ir/default/6/66/1.png','arbitrary'])assert.equal((await worker.fetch(new Request(base+'/meteo/'+bad))).status,400)
console.log('OK',d.time[0],h.time.length,stamp)
