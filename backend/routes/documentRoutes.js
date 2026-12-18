import { Router } from "express";
import multer from "multer";
import { uploadDocument, listDocuments, deleteDocument } from "../controllers/documentController.js";

const router = Router();
const upload = multer({
  dest: "uploads/",
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = [".txt", ".md"].some(ext => file.originalname.toLowerCase().endsWith(ext));
    cb(allowed ? null : new Error("Only .txt and .md files are supported."), allowed);
  }
});

router.post("/", upload.single("document"), uploadDocument);
router.get("/", listDocuments);
router.delete("/:filename", deleteDocument);
export default router;
