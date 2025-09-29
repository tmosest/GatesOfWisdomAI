export function chunkText(txt: string, personaId: string, sourceId: string): { text: string; personaId: string; sourceId: string }[] {
  const lines = txt.split(/\r?\n/).map(l => l.trim());
  const paras: string[] = [];
  let buf: string[] = [];
  for (const l of lines) {
    if (!l) { if (buf.length) { paras.push(buf.join(' ')); buf=[]; } }
    else buf.push(l);
  }
  if (buf.length) paras.push(buf.join(' '));
  const chunks: string[] = [];
  let cur = '';
  for (const p of paras) {
    if ((cur + ' ' + p).length > 1500) { if (cur) chunks.push(cur); cur = p; }
    else cur = cur ? cur + ' ' + p : p;
  }
  if (cur) chunks.push(cur);
  return chunks.map(text => ({ text, personaId, sourceId }));
}
