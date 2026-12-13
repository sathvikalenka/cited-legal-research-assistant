import mongoose from "mongoose";

const answerSchema = new mongoose.Schema(
  {
    threadId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ResearchThread",
      default: null
    },
    question: { type: String, required: true },
    answer: { type: String, required: true },
    sourceSections: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: "Section"
    }],
    latencyMs: { type: Number, default: 0 },
    found: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export default mongoose.model("Answer", answerSchema);
