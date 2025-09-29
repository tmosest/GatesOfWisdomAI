// apps/api/src/routes/ask.ts
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import path from 'node:path';
import fs from 'node:fs/promises';
import { CFG } from '../core/config';
import { embed } from '../core/embeddings';
import { retrieveCouncil } from '../core/retriever';
import { personaPrompt, mediatorPrompt } from '../core/personaPrompt';

type AskBody = {
  question?: string;
  mentorWeights?: Record<string, number>;
};

function fetchWithTimeout(url: string, opts: any = {}, ms = 120000) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), ms);
  return fetch(url, { ...opts, signal: ctl.signal })
    .finally(() => clearTimeout(t));
}

async function callLLM(prompt: string): Promise<string> {
  const started = Date.now();

  if (CFG.ollamaUrl) {
    // log outgoing prompt (be cautious in prod)
    if (process.env.NODE_ENV !== 'production') {
      console.log(`[LLM->OLLAMA] model=${CFG.ollamaLLM}`);
      console.log(prompt);
    }

    const r = await fetchWithTimeout(`${CFG.ollamaUrl}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: CFG.ollamaLLM, prompt, stream: false })
    }, 120000);

    const text = await r.text();
    if (!r.ok) throw new Error(`Ollama generate failed: ${r.status} ${text}`);

    const j = JSON.parse(text);
    console.log(`[LLM<-OLLAMA] model=${CFG.ollamaLLM} ms=${Date.now() - started}`);
    return j.response;
  }

  // OpenAI fallback
  const r = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${CFG.openaiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: CFG.model,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.4
    })
  });

  const j = await r.json();
  if ((j as any).error) throw new Error((j as any).error.message);
  console.log(`[LLM] provider=openai model=${CFG.model} ms=${Date.now() - started}`);
  return j.choices[0].message.content as string;
}

export default async function askRoute(app: FastifyInstance) {
  app.post(
    '/ask',
    async (req: FastifyRequest<{ Body: AskBody }>, reply: FastifyReply) => {
      try {
        const body = (req.body ?? {}) as AskBody;
        req.log.info({ body }, 'ask body');

        const question = body.question?.trim();
        const mentorWeights = body.mentorWeights ?? {};
        if (!question) {
          return reply.code(400).type('application/json').send({
            error: 'bad_request',
            message: 'Missing "question" in JSON body'
          });
        }

        // load persona cards
        const personaDir = path.join(__dirname, '..', 'data', 'personas');
        const files = await fs.readdir(personaDir);
        const cards = await Promise.all(
          files.map(f => fs.readFile(path.join(personaDir, f), 'utf8').then(JSON.parse))
        );

        const selected = cards
          .filter((c: any) => mentorWeights[c.id] && mentorWeights[c.id] > 0)
          .sort((a: any, b: any) => (mentorWeights[b.id] ?? 0) - (mentorWeights[a.id] ?? 0));

        if (!selected.length) {
          return reply.code(400).type('application/json').send({
            error: 'bad_request',
            message: 'No mentors selected'
          });
        }

        // embed question and retrieve context per mentor
        const [qVec] = await embed([question]);
        const councilContexts = await retrieveCouncil({
          dataDir: path.join(__dirname, '..', 'data'),
          personaIds: selected.map((c: any) => c.id),
          qVec,
          perPersona: 4
        });

        // per-mentor answers
        const perAnswers: { name: string; answer: string }[] = [];
        for (const card of selected) {
          const ctxRows = councilContexts[card.id] ?? [];
          const ctxForPrompt = ctxRows.map((r: any) => ({ text: r.text, sourceId: r.sourceId }));
          const p = personaPrompt({
            name: card.name,
            tone: card.style?.tone ?? 'pragmatic',
            principles: card.principles ?? [],
            context: ctxForPrompt,
            question
          });
          const ans = await callLLM(p);
          perAnswers.push({ name: card.name, answer: ans });
        }

        // synthesis
        const synth = await callLLM(mediatorPrompt(perAnswers, question));
        return reply.type('application/json').send({ perMentor: perAnswers, synthesis: synth });
      } catch (err: any) {
        req.log.error({ err }, 'ask failed');
        return reply
          .code(500)
          .type('application/json')
          .send({ error: 'ask_failed', message: err?.message || String(err) });
      }
    }
  );
}
