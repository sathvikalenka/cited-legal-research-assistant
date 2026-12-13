import mongoose from "mongoose";

const sectionSchema = new mongoose.Schema(
  {
    documentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Document",
      required: true,
      index: true
    },
    documentTitle: { type: String, required: true },
    sectionNumber: { type: String, required: true },
    heading: { type: String, default: "" },
    content: { type: String, required: true },
    sourcePage: { type: Number, default: null }
  },
  { timestamps: true }
);

sectionSchema.index({ documentId: 1, sectionNumber: 1 });

export default mongoose.model("Section", sectionSchema);
