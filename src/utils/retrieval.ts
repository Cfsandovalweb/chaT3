import type { BotDocument } from '@/store/bots';

function chunkText(txt: string, maxLen = 900): string[] {
  const chunks: string[] = [];
  let i = 0;
  while (i < txt.length) {
    const slice = txt.slice(i, i + maxLen);
    chunks.push(slice);
    i += maxLen;
  }
  return chunks;
}

function scoreChunk(q: string, chunk: string): number {
  const qTokens = q.toLowerCase().split(/\s+/).filter(Boolean);
  const c = chunk.toLowerCase();
  return qTokens.reduce((acc, t) => acc + (c.includes(t) ? 1 : 0), 0);
}

export function answerFromDocs(question: string, docs: BotDocument[]) {
  const allChunks = docs.flatMap(d => chunkText(d.text).map(ch => ({ name: d.name, chunk: ch })));
  const ranked = allChunks
    .map(c => ({ ...c, s: scoreChunk(question, c.chunk) }))
    .filter(c => c.s > 0)
    .sort((a,b) => b.s - a.s)
    .slice(0, 3);

  if (ranked.length === 0) {
    return {
      answer: 'No encontré información relevante en tus PDFs. Intenta ser más específico o sube documentos relacionados.',
      sources: [] as { name: string; pageStartText: string }[]
    };
  }

  const answer = ranked.map(r => r.chunk).join('\n\n');
  const sources = ranked.map(r => ({ name: r.name, pageStartText: r.chunk.slice(0, 120) + '…' }));
  return { answer, sources };
}
