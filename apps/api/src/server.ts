import Fastify from 'fastify';
import cors from '@fastify/cors';
import askRoute from './routes/ask';
import mentorsRoute from './routes/mentors';
import { CFG } from './core/config';

const app = Fastify({
  logger: {
    level: process.env.LOG_LEVEL || 'debug'
  },
  bodyLimit: 5 * 1024 * 1024
});

// request/response logs
app.addHook('onRequest', async (req) => {
  req.log.info({ method: req.method, url: req.url }, 'incoming');
});
app.addHook('onResponse', async (req, reply) => {
  req.log.info({ status: reply.statusCode, ms: (reply.getResponseTime?.() ?? 0) }, 'completed');
});

// global error handler (always JSON)
app.setErrorHandler((err, req, reply) => {
  req.log.error({ err }, 'unhandled');
  reply
    .code(500)
    .type('application/json')
    .send({
      error: 'internal_error',
      message: err?.message || String(err),
      stack: process.env.NODE_ENV === 'production' ? undefined : err?.stack
    });
});

// health (nice for debugging)
app.get('/health', async () => {
  const info: any = {
    ok: true,
    provider: CFG.ollamaUrl ? 'ollama' : (CFG.openaiKey ? 'openai' : 'none'),
    ollamaUrl: CFG.ollamaUrl || null,
    dataDir: CFG.dataDir
  };
  try {
    if (CFG.ollamaUrl) {
      const r = await fetch(`${CFG.ollamaUrl}/api/tags`);
      info.ollamaStatus = r?.status;
      if (r?.ok) info.ollamaTags = await r.json();
    }
  } catch (e: any) {
    info.ollamaError = String(e?.message || e);
  }
  return info;
});

// routes
app.register(mentorsRoute);
app.register(askRoute);

// start server without top-level await
async function start() {
  await app.register(cors, {
    origin: true, // or ['http://localhost:3001']
    methods: ['GET', 'POST', 'OPTIONS']
  });

  // optional: dump routes on boot
  app.ready(err => {
    if (err) app.log.error(err);
    app.log.info(app.printRoutes());
  });

  const port = Number(process.env.PORT_API ?? 5057);
  await app.listen({ port, host: '0.0.0.0' });
}

start().catch(err => {
  app.log.error(err);
  process.exit(1);
});
