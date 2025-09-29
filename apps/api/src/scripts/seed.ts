import fs from 'node:fs/promises';
import path from 'node:path';
import { chunkText } from '../core/chunker';

// Simple deterministic pseudo-embedding so the repo works offline.
// Replace with real embeddings at runtime.
function pseudoEmbed(text: string, dims=64): number[] {
  const v = new Array(dims).fill(0);
  for (let i=0;i<text.length;i++){
    const c = text.charCodeAt(i);
    v[c % dims] += 1;
  }
  // L2 normalize
  const norm = Math.sqrt(v.reduce((s,x)=>s+x*x,0));
  return v.map(x=>x/(norm||1));
}

async function main() {
  const dataDir = path.join(__dirname, '..', 'data');
  const personasDir = path.join(dataDir, 'personas');
  const corporaDir = path.join(dataDir, 'corpora');
  const outDir = path.join(dataDir, 'vectorstore');
  await fs.mkdir(outDir, { recursive: true });

  const personaFiles = await fs.readdir(personasDir);
  const personas = await Promise.all(personaFiles.map(async f => JSON.parse(await fs.readFile(path.join(personasDir, f),'utf8'))));

  const chunks:any[] = [];
  for (const p of personas) {
    for (const src of p.source_ids) {
      const txt = await fs.readFile(path.join(corporaDir, src), 'utf8');
      const cks = chunkText(txt, p.id, src);
      for (const [i,c] of cks.entries()) {
        const id = `${p.id}:${src}:${i}`;
        chunks.push({ id, personaId: p.id, sourceId: src, text: c.text, vector: pseudoEmbed(c.text) });
      }
    }
  }

  const index = { dims: 64, chunks };
  await fs.writeFile(path.join(outDir, 'index.json'), JSON.stringify(index, null, 2), 'utf8');
  console.log(`Wrote ${chunks.length} chunks to vectorstore/index.json`);
}

main().catch(e=>{ console.error(e); process.exit(1); });
