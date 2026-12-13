import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectDB } from "./config/db.js";
import documentRoutes from "./routes/documentRoutes.js";
import questionRoutes from "./routes/questionRoutes.js";

const app = express();

app.use(cors({ origin: process.env.FRONTEND_ORIGIN || "http://localhost:5173" }));
app.use(express.json({ limit: "1mb" }));

app.get("/", (req, res) => {
  res.json({ message: "Legal Research Assistant API is running." });
});

app.use("/api/documents", documentRoutes);
app.use("/api/questions", questionRoutes);

app.use((error, req, res, next) => {
  console.error(error);
  res.status(400).json({ message: error.message || "Request failed." });
});

const port = Number(process.env.PORT) || 5000;

try {
  await connectDB();
  app.listen(port, () => console.log(`Backend listening on http://localhost:${port}`));
} catch (error) {
  console.error("Could not start backend:", error.message);
  process.exit(1);
}
