import mongoose from "mongoose";

const legalChunkSchema = new mongoose.Schema({
  filename: { type: String, required: true },
  sourceTitle: { type: String, default: "" },
  sourceUrl: { type: String, default: "" },
  chunkIndex: { type: Number, required: true },
  text: { type: String, required: true },
  embedding: { type: [Number], default: [] },
  uploadedAt: { type: Date, default: Date.now }
});

export default mongoose.model("LegalChunk", legalChunkSchema);
