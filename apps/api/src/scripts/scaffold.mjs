import fs from 'node:fs/promises';
import path from 'node:path';

const personasDir = path.resolve('src/data/personas');
const corporaDir  = path.resolve('src/data/corpora');

function titleCaseFromId(id) {
  return id.split(/[-_]+/).map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(' ');
}

async function ensureDir(p) { await fs.mkdir(p, { recursive: true }); }

async function main() {
  await ensureDir(personasDir);
  await ensureDir(corporaDir);

  const corpFiles = (await fs.readdir(corporaDir)).filter(f => f.endsWith('.txt'));
  const personaFiles = new Set((await fs.readdir(personasDir)).filter(f => f.endsWith('.json')));

  let created = 0;

  for (const txt of corpFiles) {
    const id = txt.replace(/\.txt$/,'');
    const jsonName = `${id}.json`;
    if (personaFiles.has(jsonName)) continue; // already exists

    const corpusPath = path.join(corporaDir, txt);
    let preview = '';
    try {
      const content = await fs.readFile(corpusPath, 'utf8');
      preview = content.split(/\r?\n/).slice(0, 6).join(' ').trim(); // a short snippet
    } catch { /* ignore */ }

    const persona = {
      id,
      name: titleCaseFromId(id).replace(/\bId\b/g, 'ID'),
      bio: preview || "Bio TBD. This persona was scaffolded from an existing corpus file.",
      principles: [
        "Operate with integrity",
        "Focus on high-leverage actions",
        "Keep learning and iterate"
      ],
      style: { tone: "pragmatic, encouraging" },
      // ensure seed links this JSON to the corpus we found
      source_ids: [txt]
    };

    const outPath = path.join(personasDir, jsonName);
    await fs.writeFile(outPath, JSON.stringify(persona, null, 2), 'utf8');
    created++;
    console.log('Created persona:', outPath);
  }

  if (!created) {
    console.log('No missing personas detected. All corpora have matching JSON.');
  } else {
    console.log(`Done. Created ${created} persona file(s).`);
  }
}

main().catch(err => { console.error(err); process.exit(1); });
