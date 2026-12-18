import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import documentRoutes from "./routes/documentRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";

const app = express();
app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (req, res) => res.json({ status: "ok", service: "legal-research-assistant" }));
app.use("/api/documents", documentRoutes);
app.use("/api/chat", chatRoutes);

app.use((err, req, res, next) => {
  res.status(400).json({ message: err.message || "Request failed." });
});

const PORT = process.env.PORT || 5000;
try {
  await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/legal_research_assistant");
  console.log("MongoDB connected");
  app.listen(PORT, () => console.log(`Backend running at http://localhost:${PORT}`));
} catch (error) {
  console.error("MongoDB connection failed:", error.message);
  process.exit(1);
}
