import 'dotenv/config';

export const CFG = {
  openaiKey: process.env.OPENAI_API_KEY,
  model: process.env.MODEL_NAME ?? 'gpt-4o-mini',
  embedModel: process.env.EMBED_MODEL ?? 'text-embedding-3-small',
  ollamaUrl: process.env.OLLAMA_BASE_URL,
  ollamaLLM: process.env.OLLAMA_LLM ?? 'llama3',
  ollamaEmbed: process.env.OLLAMA_EMBED_MODEL ?? 'nomic-embed-text',
  dataDir: `${__dirname}/../data`,
};
