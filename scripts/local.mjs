import http from 'node:http'
import worker from '../worker/index.js'
const origin='http://127.0.0.1:8787'
http.createServer(async(req,res)=>{
 try{
 const response=await worker.fetch(new Request(origin+req.url,{method:req.method}))
 res.writeHead(response.status,Object.fromEntries(response.headers))
 res.end(Buffer.from(await response.arrayBuffer()))
 }catch{
 res.writeHead(500)
 res.end('Error al procesar la solicitud')
 }
}).listen(8787,'127.0.0.1',()=>console.log(origin))
