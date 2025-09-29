import { FastifyInstance } from 'fastify';
import fs from 'node:fs/promises';
import path from 'node:path';

export default async function mentorsRoute(app: FastifyInstance) {
  app.get('/mentors', async () => {
    const dir = path.join(__dirname, '..', 'data', 'personas');
    const files = await fs.readdir(dir);
    const cards = await Promise.all(files.map(f => fs.readFile(path.join(dir,f),'utf8').then(JSON.parse)));
    return cards.map((c:any)=>({ id:c.id, name:c.name, domains:c.domains, principles:c.principles, style:c.style }));
  });
}
