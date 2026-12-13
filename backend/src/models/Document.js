import mongoose from "mongoose";

const documentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    fileName: { type: String, required: true },
    documentType: {
      type: String,
      enum: ["ACT", "RULES"],
      required: true
    },
    source: { type: String, default: "Government of India" },
    filePath: { type: String, required: true },
    status: {
      type: String,
      enum: ["processing", "ready", "failed"],
      default: "processing"
    },
    pageCount: { type: Number, default: null }
  },
  { timestamps: true }
);

export default mongoose.model("Document", documentSchema);
