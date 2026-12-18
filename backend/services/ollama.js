import "dotenv/config";

const base = process.env.OLLAMA_URL || "http://127.0.0.1:11434";

export async function createEmbedding(text) {
  const response = await fetch(`${base}/api/embed`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: process.env.OLLAMA_EMBED_MODEL || "nomic-embed-text",
      input: text
    })
  });
  if (!response.ok) throw new Error(`Ollama embedding error: ${response.status}`);
  const data = await response.json();
  return data.embeddings?.[0] || [];
}

export async function generateAnswer(question, context) {
  const response = await fetch(`${base}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: process.env.OLLAMA_CHAT_MODEL || "llama3.2",
      stream: false,
      messages: [
        {
          role: "system",
          content: "You are an informational Indian IT and data-protection law research assistant. Use only the supplied source excerpts. Do not invent legal provisions, section numbers, dates, or citations. If the excerpts do not answer the question, say that the available documents are insufficient. Explain in plain language. This is legal information, not legal advice."
        },
        {
          role: "user",
          content: `Question: ${question}\n\nSource excerpts:\n${context}\n\nAnswer using only these excerpts. Cite each factual point using [Source 1], [Source 2], etc.`
        }
      ]
    })
  });
  if (!response.ok) throw new Error(`Ollama chat error: ${response.status}`);
  const data = await response.json();
  return data.message?.content || "No answer was returned by the model.";
}
