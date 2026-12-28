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


const pointPlan=new Function(part('function pointPlan','const pointCache')+';return pointPlan')()
const area={min:{x:87700,y:149000},max:{x:90300,y:151000}}
const keys=(a,z)=>new Set(pointPlan(a,z).map(p=>p.x+','+p.y))
for(let z=4;z<11;z++){
 const old=keys(area,z),next=keys(area,z+1)
 for(const k of old)assert(next.has(k))
}
const panned=keys({min:{x:87900,y:149000},max:{x:90500,y:151000}},9)
for(const k of keys(area,9))if(+k.split(',')[0]>=87900)assert(panned.has(k))
const amount=new Function('valuesAt','mean','scales',part('function rainAmount','function paintRain')+';return rainAmount')(
 new Function(part('function valuesAt','function circular')+';return valuesAt')(),a=>a.reduce((x,y)=>x+y)/a.length,[[],[.1,1,3,6,12,24,50]])
const daily={time:['today','tomorrow']}
models.forEach((m,i)=>daily['precipitation_sum_'+m]=[[0,4,8,12][i],null])
assert.equal(amount({daily},'today',models).mm,6)
assert.equal(amount({daily},'today',[models[0]]).mm,0)
assert.equal(amount({daily},'tomorrow',models),null)
console.log('OK: puntos fijos, selección de modelo, ceros y datos faltantes')
