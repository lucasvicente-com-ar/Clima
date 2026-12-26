import fs from 'node:fs'
const files={}
for(let f of fs.readdirSync('web'))files['/'+f]=fs.readFileSync('web/'+f,'utf8')
fs.writeFileSync('worker/index.js','const assets='+JSON.stringify(files)+';\n'+['ar','py','weather','alerts','routes'].map(n=>fs.readFileSync('worker/'+n+'.mjs','utf8').replaceAll('export async function','async function').replaceAll('export function','function')).join('\n'))
