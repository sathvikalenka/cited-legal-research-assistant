import express from "express";
import multer from "multer";
import path from "node:path";
import fs from "node:fs";

import {
  uploadDocument,
  listDocuments,
  listDocumentSections
} from "../controllers/documentController.js";

const router = express.Router();
const uploadDirectory = path.resolve("uploads");
fs.mkdirSync(uploadDirectory, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, callback) => callback(null, uploadDirectory),
  filename: (req, file, callback) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_");
    callback(null, `${Date.now()}-${safeName}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const allowed = [".pdf", ".html", ".htm"];
    if (allowed.includes(extension)) return callback(null, true);
    callback(new Error("Only PDF and HTML files are allowed."));
  }
});

router.get("/", listDocuments);
router.get("/:id/sections", listDocumentSections);
router.post("/upload", upload.single("document"), uploadDocument);

export default router;
