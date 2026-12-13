import Section from "../models/Section.js";

const STOP_WORDS = new Set([
  "what", "does", "the", "and", "for", "are", "how", "can",
  "about", "under", "with", "from", "that", "this", "say"
]);

export async function retrieveSections(question, limit = 5) {
  const terms = [...new Set(
    question.toLowerCase()
      .match(/[a-z0-9]+/g) || []
  )].filter(term => term.length > 2 && !STOP_WORDS.has(term));

  if (terms.length === 0) return [];

  // Day 1 baseline: load section records and score keyword overlap.
  const sections = await Section.find().lean();

  const scored = sections.map(section => {
    const heading = (section.heading || "").toLowerCase();
    const content = (section.content || "").toLowerCase();
    const searchable = `${heading} ${content}`;

    let score = 0;
    for (const term of terms) {
      if (heading.includes(term)) score += 3;
      if (content.includes(term)) score += 1;
    }

    return { section, score };
  });

  return scored
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(item => item.section);
}
