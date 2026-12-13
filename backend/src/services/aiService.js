import axios from "axios";

export async function generateAnswer(question, sections) {
  const context = sections.map((section, index) => `
[SOURCE ${index + 1}]
Document: ${section.documentTitle}
Section: ${section.sectionNumber}
Heading: ${section.heading}
Original text:
${section.content}
`).join("\n");

  const prompt = `
You are a legal research assistant limited to the supplied corpus.

Rules:
- Use only the supplied source text.
- Do not rely on outside knowledge.
- Do not invent section numbers, quotations, or legal rules.
- If the supplied text does not answer the question, say:
  "The supplied documents do not provide sufficient information to answer this question."
- Clearly distinguish a plain-language explanation from a direct quotation.
- Cite a source using its exact document name and section number.
- Do not provide legal advice.

SUPPLIED SOURCES:
${context}

QUESTION:
${question}

Answer concisely. List the exact sources used.
`;

  const url = `${process.env.OLLAMA_URL}/api/chat`;
  const response = await axios.post(
    url,
    {
      model: process.env.OLLAMA_MODEL || "llama3.2",
      messages: [{ role: "user", content: prompt }],
      stream: false,
      options: { temperature: 0 }
    },
    { timeout: 120000 }
  );

  return response.data?.message?.content?.trim() || "";
}
