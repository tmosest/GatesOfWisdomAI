import { CFG } from './config';

async function postJson(url: string, body: any) {
  const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function embed(texts: string[]): Promise<number[][]> {
  try {
    if (CFG.ollamaUrl) {
      const out: number[][] = [];
      for (const t of texts) {
        console.log(`[EMBED->OLLAMA] model=${CFG.ollamaEmbed}`);
        console.log(t); // the raw text being embedded

        const res = await postJson(`${CFG.ollamaUrl}/api/embeddings`, {
          model: CFG.ollamaEmbed,
          prompt: t
        });

        out.push(res.embedding);
      }
      return out;
    }
    // OpenAI branch...
  } catch (e: any) {
    console.error('[EMBED] failed', { provider: CFG.ollamaUrl ? 'ollama' : 'openai', model: CFG.ollamaEmbed || CFG.embedModel, error: String(e?.message || e) });
    throw e;
  }
}

export function cosine(a: number[], b: number[]) {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) { dot += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i]; }
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}
