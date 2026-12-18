import { retrieve } from "../services/retrieval.js";
import { generateAnswer } from "../services/ollama.js";

export async function askQuestion(req, res) {
  try {
    const question = String(req.body.question || "").trim();
    if (!question) return res.status(400).json({ message: "Enter a legal research question." });

    const matches = await retrieve(question, 5);
    if (!matches.length || matches[0].score < 0.01) {
      return res.json({
        answer: "I could not find relevant information in the uploaded documents. Upload reliable legal source documents and try again.",
        sources: []
      });
    }

    const sources = matches.map((item, index) => ({
      label: `Source ${index + 1}`,
      filename: item.filename,
      title: item.sourceTitle,
      url: item.sourceUrl,
      chunk: item.chunkIndex,
      excerpt: item.text,
      score: Number(item.score.toFixed(3))
    }));
    const context = sources.map(s => `[${s.label}] ${s.title} (chunk ${s.chunk}): ${s.excerpt}`).join("\n\n");
    let answer;
    try {
      answer = await generateAnswer(question, context);
    } catch {
      answer = "The AI model could not be reached. Below are the most relevant excerpts retrieved from your documents. Review them directly before drawing conclusions.";
    }
    res.json({ answer, sources });
  } catch (error) {
    res.status(500).json({ message: error.message || "Could not answer the question." });
  }
}
