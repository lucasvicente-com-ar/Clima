import assert from 'node:assert/strict'
import worker from '../worker/index.js'
for (const path of ['/','/app.js','/style.css','/leaflet.js']){
 const r=await worker.fetch(new Request('https://example.com'+path))
 assert.equal(r.status,200)
 assert.ok((await r.text()).length>100)
}
console.log('OK: interfaz y recursos')
