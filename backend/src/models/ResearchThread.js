import mongoose from "mongoose";

const researchThreadSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    matterName: { type: String, default: "General Research" },
    pinnedSections: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: "Section"
    }]
  },
  { timestamps: true }
);

export default mongoose.model("ResearchThread", researchThreadSchema);
