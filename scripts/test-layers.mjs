import assert from 'node:assert/strict'
import fs from 'node:fs'
const source=fs.readFileSync('web/app.js','utf8')
function part(a,b){const i=source.indexOf(a);assert(i>=0);return source.slice(i,source.indexOf(b,i))}
const gridData=JSON.parse(fs.readFileSync('web/grid.json'))
const models=['ecmwf_ifs025','gfs_global','icon_global','gem_global']
const fields=['temperature_2m_max','precipitation_sum','wind_speed_10m_max','wind_direction_10m_dominant']
const values=new Function('fields','mode','const $=()=>({});'+part('const mean=', 'function render(')+part('function valuesAt','function category')+part('function gridValues','const irRoot')+';return gridValues')
for(const mode of [0,1,2]){
 const compute=values(fields,mode)
 let list=structuredClone(gridData)
 const full=compute({list,stride:1},0,models)
 assert.equal(full.length,45)
 for(let m of models)list[22].daily[fields[mode]+'_'+m][0]=null
 assert(compute({list,stride:1},0,models).every(r=>Number.isFinite(r[mode])))
 let smaller=gridData.filter((_,i)=>i%9%2===0&&Math.floor(i/9)%2===0)
 const interpolated=compute({list:smaller,stride:2},0,models)
 assert(interpolated.every(r=>r.every(Number.isFinite)))
 assert.deepEqual(interpolated[22],full[22])
 for(const p of list)for(const m of models)p.daily[fields[mode]+'_'+m][0]=null
 assert.equal(compute({list,stride:1},0,models),null)
}
let attempts=0,painted=0
const doc={createElement:()=>({toBlob:done=>done(new Blob(['png'])),getContext:()=>({drawImage(){painted++}})})}
const build=new Function('getTile','document','Image','wait','const imageReady=async()=>{};'+part('async function mosaic','async function updateIR')+';return mosaic')
const spec={nw:{x:0,y:0},se:{x:2,y:1},jobs:[{x:0,y:0,z:6},{x:1,y:0,z:6}]}
const run=fn=>build(fn,doc,class{async decode(){}},async()=>{})(spec,'frame',()=>true)
const result=await run(async(z,x,y,stamp)=>{assert.equal(stamp,'frame');if(x===1&&z===6){attempts++;throw Error()}return {image:{}}})
assert.equal(attempts,2);assert.equal(painted,2);assert(result.coarse)
await assert.rejects(run(async()=>{throw Error()}),/incompleto/)
let retry=0
assert.equal((await run(async()=>{if(!retry++)throw Error();return {image:{}}})).coarse,false)
console.log('OK: 3 layers, missing samples, coarse grid, tile retry, fallback and full failure')

// Reproduce únicamente cuadros completos y se detiene si cambia la vista.
const player=new Function('displayIR','setTimeout','clearTimeout',`
 let ir=true,irBusy=false,autoIR=true,moving=false,frames=Array(7),frameIndex=6,irTimer
 const paused=()=>false
 ${part('function runIR()', 'function toggleIR()')}
 return {runIR,stop:()=>autoIR=false,select:i=>frameIndex=i}
`)
let pending,shown=[]
const playback=player(i=>{shown.push(i);playback.select(i)},fn=>{pending=fn},()=>{})
playback.runIR()
for(let i=0;i<7;i++)pending()
assert.deepEqual(shown,[0,1,2,3,4,5,6])
playback.stop()
pending()
assert.equal(shown.length,7)

const plan=new Function('geo','map','L','window',part('function irSpec()', 'async function getTile')+';return irSpec()')
const fakeMap={getZoom:()=>7,getBounds:()=>({getNorthWest:()=>0,getSouthEast:()=>1}),
 project:(p,z)=>({divideBy:()=>({floor:()=>({x:0,y:0,multiplyBy(){}}),ceil:()=>({x:Math.ceil(7*2**(z-7)),y:4,multiplyBy(){}})})}),unproject:()=>0}
const specFor=hd=>plan(hd,fakeMap,{latLngBounds:()=>0},{devicePixelRatio:2})
assert.equal(specFor(true).jobs.length,28)
assert.equal(specFor(true).jobs[0].z,7)
assert.equal(specFor(false).jobs[0].z,6)
assert.notEqual(specFor(false).rect,specFor(true).rect)
console.log('OK: resolución y separación de GeoColor e IR')


const {rainBounds,rainPeriod,rainValue,decodeRain}=new Function(
 part('function rainBounds','async function rainField')+part('function rainValue','function rainPalette')+
 ';return {rainBounds,rainPeriod,rainValue,decodeRain}')()
const day=rainPeriod('2026-12-28','America/Argentina/Cordoba',Date.parse('2026-12-28T22:00Z'))
assert.equal(day.start,Date.parse('2026-12-28T03:00Z'))
assert.equal(day.end-day.start,86400000)
assert(day.run<=day.start)
assert.throws(()=>decodeRain(new ArrayBuffer(12),[0,0,1,1]))
const box=rainBounds({getWest:()=>-61,getEast:()=>-57,getNorth:()=>-22,getSouth:()=>-28})
assert.deepEqual(box,[-72,-48,-48,0])
const small={w:2,h:2,values:[0,2,4,6]}
const large={w:4,h:2,values:[8,0,2,8,8,4,6,8]}
for(const x of [0,.25,.5,.75]){
 assert.equal(rainValue(small,x,.5),rainValue(large,x+1,.5))
 assert.equal(rainValue(small,x,.5),2+2*x)
}
assert(Number.isNaN(rainValue(small,-1,0)))
console.log('OK: período local, grilla de GEM, superposición y límites del mapa')
