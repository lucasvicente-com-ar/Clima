export async function parseAR(buffer) {
  const view = new DataView(buffer)
  const u16 = i => view.getUint16(i, true), u32 = i => view.getUint32(i, true)
  if (view.byteLength < 30 || u32(0) !== 0x04034b50 || u16(6) & 9 || u16(8) !== 8) throw Error('Archivo SMN inválido')
  const start = 30 + u16(26) + u16(28), size = u32(18), plainSize = u32(22)
  if (!size || start + size > view.byteLength || plainSize > 4000000) throw Error('Tamaño SMN inválido')
  // ZIP y gzip comparten DEFLATE. El pie de gzip permite verificar CRC y longitud.
  const gzip = new Uint8Array(size + 18)
  gzip.set([31,139,8,0,0,0,0,0,0,255])
  gzip.set(new Uint8Array(buffer,start,size),10)
  const footer = new DataView(gzip.buffer,10+size)
  footer.setUint32(0,u32(14),true)
  footer.setUint32(4,plainSize,true)
  const stream = new Response(gzip).body.pipeThrough(new DecompressionStream('gzip'))
  const raw = await new Response(stream).arrayBuffer()
  if (raw.byteLength !== plainSize) throw Error('Archivo SMN incompleto')
  const text = new TextDecoder().decode(raw)
  const months = 'ENE FEB MAR ABR MAY JUN JUL AGO SEP OCT NOV DIC'.split(' ')
  const stations = {}
  let days
  for (const line of text.split(/\r?\n/)) {
    const s = line.trim()
    if (/^[A-ZÁÉÍÓÚÑ][A-ZÁÉÍÓÚÑ0-9_(). -]+$/u.test(s)) {
      const station = s.split('_').map(w=>w[0]+w.slice(1).toLowerCase()).join(' ')
      days = stations[station] = {}
      continue
    }
    if (!days) continue
    const m = s.match(/^(\d\d)\/([A-Z]{3})\/(\d{4})\s+(\d{2})Hs\.\s+(-?\d+(?:\.\d+)?)\s+(\d+)\s*\|\s*(\d+)\s+(\d+(?:\.\d+)?)$/)
    if (!m) continue
    const month = months.indexOf(m[2])+1
    if (!month || +m[6]>360 || +m[5]<-90 || +m[5]>65) continue
    const date = m[3]+'-'+String(month).padStart(2,'0')+'-'+m[1]
    ;(days[date] ??= []).push({hour:+m[4],temp:+m[5],dir:+m[6],wind:+m[7],rain:+m[8]})
  }
  for(const [name,dates] of Object.entries(stations)){
    for(const [date,hours] of Object.entries(dates)){
      hours.sort((a,b)=>a.hour-b.hour)
      if(hours.length!==8 || hours.some((h,i)=>h.hour!==i*3)){delete dates[date];continue}
      const temps=hours.map(h=>h.temp)
      dates[date]={max:Math.max(...temps),min:Math.min(...temps),rain:+hours.reduce((sum,h)=>sum+h.rain,0).toFixed(2),wind:Math.max(...hours.map(h=>h.wind)),hours}
    }
    if(!Object.keys(dates).length)delete stations[name]
  }
  if (!Object.keys(stations).length) throw Error('Sin días completos del SMN')
  return stations
}
