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

const simulate=new Function('ctx','sample','Math',`
 const mark={getElement:()=>null}
 ${part('let drops=[]','function tick(ms)')}
 return rainFrame
`)
let dropsPainted=0,mm=0
const ctx={save(){},restore(){},clearRect(){},beginPath(){},moveTo(){},lineTo(){},stroke(){},arc(){},fill(){dropsPainted++}}
const paint=simulate(ctx,(_x,_y,n)=>n===1?mm:0,{__proto__:Math,random:()=>.5})
const step=()=>paint(100,100,{x:0,y:0},{x:100,y:100},.033)
step()
assert.equal(dropsPainted,0)
mm=30
step()
assert(dropsPainted>0)
dropsPainted=0;mm=0;step()
assert.equal(dropsPainted,0)
console.log('OK: ciclo IR, pausa y gotas en zonas húmedas y secas')

const sampleRain=new Function('grid',part('function smoothMM','let flow=')+';return sample')
const rainGrid={values:Array.from({length:45},(_,i)=>[0,i===22?30:0])}
const mmAt=sampleRain(rainGrid)
for(let j=0;j<=80;j++)for(let i=0;i<=160;i++){
 const val=mmAt(i/20,j/20,1)
 assert(val>=0&&val<=30)
 if(i%20===0&&j%20===0)assert.equal(val,rainGrid.values[j/20*9+i/20][1])
}
console.log('OK: contornos de precipitación sin extremos artificiales')

const plan=new Function('geo','map','L','window',part('function irSpec()', 'async function getTile')+';return irSpec()')
const fakeMap={getZoom:()=>7,getBounds:()=>({getNorthWest:()=>0,getSouthEast:()=>1}),
 project:(p,z)=>({divideBy:()=>({floor:()=>({x:0,y:0,multiplyBy(){}}),ceil:()=>({x:Math.ceil(7*2**(z-7)),y:4,multiplyBy(){}})})}),unproject:()=>0}
const specFor=hd=>plan(hd,fakeMap,{latLngBounds:()=>0},{devicePixelRatio:2})
assert.equal(specFor(true).jobs.length,28)
assert.equal(specFor(true).jobs[0].z,7)
assert.equal(specFor(false).jobs[0].z,6)
assert.notEqual(specFor(false).rect,specFor(true).rect)
console.log('OK: resolución y separación de GeoColor e IR')

const fixedGrid={point:()=>{},key:'field',zone:'UTC',day:'2026-12-26',zoom:7,bounds:{contains:b=>b.inside}}
const specAt=new Function('grid','mode','map','data',part('function rainCoverage','async function fetchGrid')+';return [gridSpec().key,usable(grid)]')
for(const zoom of [7,8,9,10,11,7]){
 const currentMap={getZoom:()=>zoom,getBounds:()=>({inside:true})}
 assert.deepEqual(specAt(fixedGrid,1,currentMap,{timezone:'UTC',daily:{time:[fixedGrid.day]}}),['field',true])
}
const rainTile=new Function('L','map','document','pal','scales','g',
 part('function rainLayer','function sample(')+';return rainLayer(g)')
const canvasFactory={createElement(){
 const context={
 createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
 putImageData(img){this.img=img}
 }
 return {getContext:()=>context}
}}
const tileLayer=rainTile({gridLayer:()=>({})},{project:(p,z)=>({x:p*256*2**z,y:p*256*2**z})},canvasFactory,
 [null,['#ff0000','#00ff00']],[null,[1,12]],{values:rainGrid.values,bounds:{getNorthWest:()=>0,getSouthEast:()=>1}})
for(const z of [0,1,2]){
 const side=2**z
 const x=Math.floor(side/2),y=x
 const tile=tileLayer.createTile({x,y,z})
 const rgba=tile.getContext().img.data
 for(let j=0;j<512;j+=19)for(let i=0;i<512;i+=17){
 const mm=mmAt((x+(i+.5)/512)*8/side,(y+(j+.5)/512)*4/side,1)
 const offset=(j*512+i)*4
 assert.deepEqual([...rgba.slice(offset,offset+4)],mm>=12?[0,255,0,211]:mm>=1?[255,0,0,211]:[0,0,0,0])
 }
}
console.log('OK: misma grilla y bandas geográficas al cambiar el zoom')
