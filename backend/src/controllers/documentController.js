import fs from "node:fs/promises";
import path from "node:path";
import Document from "../models/Document.js";
import Section from "../models/Section.js";
import {
  extractPDF,
  extractHTML,
  extractSections
} from "../services/documentParser.js";

export async function uploadDocument(req, res) {
  let createdDocument = null;

  try {
    if (!req.file) {
      return res.status(400).json({ message: "Choose a PDF or HTML file." });
    }

    const filePath = req.file.path;
    const fileName = req.file.originalname;
    const extension = path.extname(fileName).toLowerCase();

    let text = "";
    let pageCount = null;

    if (extension === ".pdf") {
      const result = await extractPDF(filePath);
      text = result.text;
      pageCount = result.pages;
    } else if (extension === ".html" || extension === ".htm") {
      const html = await fs.readFile(filePath, "utf8");
      text = extractHTML(html);
    } else {
      return res.status(400).json({ message: "Only PDF and HTML are supported." });
    }

    const extracted = extractSections(text);

    if (extracted.length === 0) {
      return res.status(422).json({
        message: "No numbered sections were extracted. The document may be scanned or use a different layout. Check the parser and source file."
      });
    }

    createdDocument = await Document.create({
      title: (req.body.title || fileName).trim(),
      fileName,
      documentType: req.body.documentType || "ACT",
      filePath,
      pageCount,
      status: "processing"
    });

    await Section.insertMany(
      extracted.map(section => ({
        documentId: createdDocument._id,
        documentTitle: createdDocument.title,
        sectionNumber: section.sectionNumber,
        heading: section.heading,
        content: section.content
      }))
    );

    createdDocument.status = "ready";
    await createdDocument.save();

    return res.status(201).json({
      message: "Document uploaded and parsed.",
      document: {
        id: createdDocument._id,
        title: createdDocument.title,
        fileName: createdDocument.fileName,
        documentType: createdDocument.documentType,
        pageCount: createdDocument.pageCount,
        status: createdDocument.status
      },
      extractedSections: extracted.length
    });
  } catch (error) {
    if (createdDocument) {
      await Section.deleteMany({ documentId: createdDocument._id }).catch(() => {});
      await Document.findByIdAndDelete(createdDocument._id).catch(() => {});
    }

    console.error("Document upload failed:", error);
    return res.status(500).json({
      message: "Document processing failed.",
      error: error.message
    });
  }
}

export async function listDocuments(req, res) {
  const documents = await Document.find()
    .select("-filePath")
    .sort({ createdAt: -1 })
    .lean();

  res.json({ documents });
}

export async function listDocumentSections(req, res) {
  const sections = await Section.find({ documentId: req.params.id })
    .select("sectionNumber heading content documentTitle")
    .sort({ sectionNumber: 1 })
    .lean();

  res.json({ sections });
}
