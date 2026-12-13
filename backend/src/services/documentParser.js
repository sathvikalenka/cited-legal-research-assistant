import fs from "node:fs/promises";
import pdfParse from "pdf-parse";
import * as cheerio from "cheerio";

export async function extractPDF(filePath) {
  const buffer = await fs.readFile(filePath);
  const result = await pdfParse(buffer);
  return { text: result.text || "", pages: result.numpages || null };
}

export function extractHTML(htmlContent) {
  const $ = cheerio.load(htmlContent);
  $("script, style, nav, footer, header").remove();
  return $("body").text().replace(/\s+/g, " ").trim();
}

/*
 * Heuristic parser for common bare-Act heading formats such as:
 *   5. Grounds for processing personal data
 *   6. General obligations of Data Fiduciary
 *
 * This is deliberately a first-pass parser. Inspect every extracted section
 * against the source document; it will not correctly parse every legal layout.
 */
export function extractSections(text) {
  const normalized = text
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n");

  const headingRegex =
    /^\s*(\d+[A-Z]?)\.\s+([^\n]{3,220})\s*$/gm;

  const matches = [];
  let match;

  while ((match = headingRegex.exec(normalized)) !== null) {
    const heading = match[2].trim();

    // Exclude likely page numbers or very short/non-heading fragments.
    if (heading.length < 3) continue;

    matches.push({
      sectionNumber: match[1],
      heading,
      start: match.index
    });
  }

  const sections = [];

  for (let i = 0; i < matches.length; i += 1) {
    const current = matches[i];
    const next = matches[i + 1];
    const end = next ? next.start : normalized.length;
    const content = normalized.slice(current.start, end).trim();

    if (content.length >= 30) {
      sections.push({
        sectionNumber: current.sectionNumber,
        heading: current.heading,
        content
      });
    }
  }

  // Remove duplicate section-number entries caused by repeated headers/page text.
  const unique = new Map();
  for (const section of sections) {
    if (!unique.has(section.sectionNumber)) {
      unique.set(section.sectionNumber, section);
    }
  }

  return [...unique.values()];
}
