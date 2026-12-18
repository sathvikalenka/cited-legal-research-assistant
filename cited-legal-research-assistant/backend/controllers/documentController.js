import fs from "node:fs/promises";
import LegalChunk from "../models/LegalChunk.js";
import { createEmbedding } from "../services/ollama.js";

function splitIntoChunks(text, size = 1100, overlap = 150) {
  const clean = text.replace(/\r/g, "").replace(/[ \t]+/g, " ").trim();
  const chunks = [];
  for (let start = 0; start < clean.length; start += size - overlap) {
    const part = clean.slice(start, start + size).trim();
    if (part) chunks.push(part);
  }
  return chunks;
}

export async function uploadDocument(req, res) {
  try {
    if (!req.file) return res.status(400).json({ message: "Choose a .txt or .md file." });
    const text = await fs.readFile(req.file.path, "utf8");
    if (!text.trim()) return res.status(400).json({ message: "The uploaded file is empty." });

    const parts = splitIntoChunks(text);
    const docs = [];
    for (let i = 0; i < parts.length; i++) {
      let embedding = [];
      try { embedding = await createEmbedding(parts[i]); } catch { /* lexical search remains available */ }
      docs.push({
        filename: req.file.originalname,
        sourceTitle: req.body.sourceTitle || req.file.originalname,
        sourceUrl: req.body.sourceUrl || "",
        chunkIndex: i + 1,
        text: parts[i],
        embedding
      });
    }
    await LegalChunk.insertMany(docs);
    await fs.unlink(req.file.path).catch(() => {});
    res.status(201).json({
      message: "Document processed successfully.",
      filename: req.file.originalname,
      chunksCreated: docs.length,
      embeddingsCreated: docs.filter(d => d.embedding.length).length
    });
  } catch (error) {
    if (req.file?.path) await fs.unlink(req.file.path).catch(() => {});
    res.status(500).json({ message: error.message || "Document processing failed." });
  }
}

export async function listDocuments(req, res) {
  const docs = await LegalChunk.aggregate([
    { $group: { _id: "$filename", chunks: { $sum: 1 }, uploadedAt: { $max: "$uploadedAt" }, sourceTitle: { $first: "$sourceTitle" } } },
    { $sort: { uploadedAt: -1 } }
  ]);
  res.json(docs);
}

export async function deleteDocument(req, res) {
  await LegalChunk.deleteMany({ filename: req.params.filename });
  res.json({ message: "Document and its chunks deleted." });
}
