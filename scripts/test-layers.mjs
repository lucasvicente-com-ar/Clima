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
const doc={createElement:()=>({toDataURL:()=>'',getContext:()=>({drawImage(){painted++}})})}
const build=new Function('getTile','document','Image','wait','const imageReady=async()=>{};'+part('async function mosaic','async function updateIR')+';return mosaic')
const spec={nw:{x:0,y:0},se:{x:2,y:1},jobs:[{x:0,y:0,z:6},{x:1,y:0,z:6}]}
const run=fn=>build(fn,doc,class{async decode(){}},async()=>{})(spec,'frame',()=>true)
const result=await run(async(z,x,y,stamp)=>{assert.equal(stamp,'frame');if(x===1&&z===6){attempts++;throw Error()}return {image:{}}})
assert.equal(attempts,2);assert.equal(painted,2);assert(result.coarse)
await assert.rejects(run(async()=>{throw Error()}),/incompleto/)
let retry=0
assert.equal((await run(async()=>{if(!retry++)throw Error();return {image:{}}})).coarse,false)
console.log('OK: 3 layers, missing samples, coarse grid, tile retry, fallback and full failure')
