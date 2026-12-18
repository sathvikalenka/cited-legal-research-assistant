import LegalChunk from "../models/LegalChunk.js";
import { createEmbedding } from "./ollama.js";

function cosine(a, b) {
  if (!a?.length || !b?.length || a.length !== b.length) return 0;
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i];
  }
  return na && nb ? dot / (Math.sqrt(na) * Math.sqrt(nb)) : 0;
}

function keywordScore(text, terms) {
  const lower = text.toLowerCase();
  return terms.reduce((score, term) => score + (lower.includes(term) ? 1 : 0), 0);
}

export async function retrieve(question, limit = 5) {
  const chunks = await LegalChunk.find().lean();
  if (!chunks.length) return [];
  const terms = question.toLowerCase().match(/[a-z0-9]{3,}/g) || [];
  let queryVector = [];
  try { queryVector = await createEmbedding(question); } catch { /* keyword fallback */ }

  const ranked = chunks.map(chunk => {
    const semantic = queryVector.length ? cosine(queryVector, chunk.embedding) : 0;
    const lexical = keywordScore(chunk.text, terms) / Math.max(terms.length, 1);
    return { ...chunk, score: semantic * 0.75 + lexical * 0.25 };
  });
  return ranked.sort((a, b) => b.score - a.score).slice(0, limit);
}
