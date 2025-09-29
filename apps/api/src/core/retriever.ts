import { cosine } from './embeddings';
import fs from 'node:fs/promises';
import path from 'node:path';

type Index = {
  dims: number;
  chunks: { id:string; personaId:string; sourceId:string; text:string; vector:number[] }[];
};

const cache: { idx?: Index } = {};

export async function loadIndex(dataDir: string): Promise<Index> {
  if (cache.idx) return cache.idx;
  const p = path.join(dataDir, 'vectorstore', 'index.json');
  const raw = await fs.readFile(p, 'utf8');
  cache.idx = JSON.parse(raw);
  return cache.idx!;
}

export async function retrieveByPersona(opts: {
  dataDir: string; personaId: string; qVec: number[]; k?: number;
}) {
  const idx = await loadIndex(opts.dataDir);
  const k = opts.k ?? 6;
  const rows = idx.chunks.filter(c => c.personaId === opts.personaId)
    .map(c => ({ ...c, score: cosine(c.vector, opts.qVec) }))
    .sort((a,b)=>b.score-a.score)
    .slice(0,k);
  return rows;
}

export async function retrieveCouncil(opts: {
  dataDir: string; personaIds: string[]; qVec: number[]; perPersona?: number;
}) {
  const per = opts.perPersona ?? 4;
  const result: Record<string, any[]> = {};
  for (const pid of opts.personaIds) {
    result[pid] = await retrieveByPersona({ dataDir: opts.dataDir, personaId: pid, qVec: opts.qVec, k: per });
  }
  return result;
}
