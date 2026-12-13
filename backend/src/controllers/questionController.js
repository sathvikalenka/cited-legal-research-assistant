import { performance } from "node:perf_hooks";
import { retrieveSections } from "../services/retrievalService.js";
import { generateAnswer } from "../services/aiService.js";

export async function askQuestion(req, res) {
  const started = performance.now();

  try {
    const question = req.body?.question?.trim();

    if (!question) {
      return res.status(400).json({ message: "Enter a question." });
    }

    const sections = await retrieveSections(question);

    if (sections.length === 0) {
      return res.json({
        found: false,
        answer: "I could not find relevant supporting text in the uploaded legal documents.",
        sources: [],
        latencyMs: Math.round(performance.now() - started)
      });
    }

    const answer = await generateAnswer(question, sections);

    return res.json({
      // This means sources were retrieved, NOT that the answer is proven correct.
      found: true,
      answer,
      sources: sections.map(section => ({
        sectionId: section._id,
        documentTitle: section.documentTitle,
        sectionNumber: section.sectionNumber,
        heading: section.heading,
        originalText: section.content
      })),
      latencyMs: Math.round(performance.now() - started)
    });
  } catch (error) {
    console.error("Question failed:", error);
    return res.status(500).json({
      message: "Unable to answer the question. Check the backend and Ollama.",
      error: error.message
    });
  }
}
