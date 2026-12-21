export function parsePY(html) {
  const out = Object.create(null);
  const months = 'enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split(' ');
  const safe = s => s.replace(/<[^>]*>/g,' ').replace(/&nbsp;|&#160;/gi,' ').replace(/[<>&"'\x00-\x1F]/g,' ').replace(/\s+/g,' ').trim();
  const pad = n => String(n).padStart(2, '0');
  const sections = html.split(/<h4\b[^>]*\bpronostico--title\b[^>]*>/i).slice(1);
  for (const section of sections) {
    const header = section.match(/^([\s\S]*?)<br\s*\/?>\s*<small>\s*actualizado el\s+([^<]+)<\/small>/i);
    if (!header) continue;
    const name = safe(header[1]), updated = safe(header[2]);
    if (!name || name.length > 80) continue;
    const days = Object.create(null);
    for (const block of section.split(/<h5\b[^>]*>/i).slice(1)) {
      const date = block.match(/(\d{1,2})\s+(?:de\s+)?([a-z]+)\s+(?:de\s+)?(\d{4})\s*<\/h5>/i);
      const forecast = block.match(/<div\b[^>]*\bpronostico--content\b[^>]*>([\s\S]*?)<\/div>/i);
      if (!date || !forecast) continue;
      const m = months.indexOf(date[2].toLowerCase().replace('setiembre','septiembre')) + 1;
      const iso = date[3] + '-' + pad(m) + '-' + pad(+date[1]);
      if (!m || !Number.isFinite(Date.parse(iso)) || new Date(iso).toISOString().slice(0,10) !== iso) continue;
      const temps = [...block.matchAll(/<strong>\s*M([íiáa])(?:nima|xima)\s*<\/strong>\s*<br\s*\/?>\s*(-?\d+(?:[.,]\d+)?)\s*(?:&#8451;|°|℃|&deg;)/gi)];
      const reading = re => Number(temps.find(t => re.test(t[1]))?.[2].replace(',','.'));
      const min = reading(/[íi]/i), max = reading(/[áa]/i);
      if (!(min >= -80 && max <= 65 && max >= min)) continue;
      days[iso] = {max, min, text:safe(forecast[1]), updated};
    }
    if (Object.keys(days).length) out[name]=days;
  }
  return out;
}
