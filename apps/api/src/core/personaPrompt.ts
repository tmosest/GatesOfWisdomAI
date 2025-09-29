export function personaPrompt(opts: {
  name: string, tone: string, principles: string[], context: {text:string, sourceId:string}[], question: string
}) {
  const cites = opts.context.map(c => `- [${c.sourceId}] ${c.text.slice(0,160)}...`).join('\n');
  return `You are ${opts.name}. Voice tone: ${opts.tone}.
Use ONLY ideas supported by the provided context. If unsure, say you're unsure.

Principles to emphasize: ${opts.principles.join('; ')}

Context snippets (with sources):
${cites}

User question:
${opts.question}

Deliver:
1) What I'd focus on (bullets)
2) Specific steps (numbered)
3) Risks & caveats
4) Cite which source IDs informed each section.`;
}

export function mediatorPrompt(advisors: {name:string, answer:string}[], question:string) {
  const panel = advisors.map(a => `### ${a.name}\n${a.answer}`).join('\n\n');
  return `You are the Council Mediator. The user asked: "${question}"

Given the advisors' notes below, produce:
- Overlap (3–5 bullets)
- Disagreements (and why)
- A decision tree (if X then Y) with concrete thresholds
- A 7-day starter plan (daily checklist)

${panel}`;
}
