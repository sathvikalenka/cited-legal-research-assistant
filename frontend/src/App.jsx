import { useEffect, useState } from "react";

const API = "http://localhost:5000";

export default function App() {
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState("");
  const [documentType, setDocumentType] = useState("ACT");
  const [documents, setDocuments] = useState([]);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState(null);
  const [loadingUpload, setLoadingUpload] = useState(false);
  const [loadingQuestion, setLoadingQuestion] = useState(false);
  const [notice, setNotice] = useState("");

  async function loadDocuments() {
    try {
      const response = await fetch(`${API}/api/documents`);
      const data = await response.json();
      if (response.ok) setDocuments(data.documents || []);
    } catch {
      setNotice("Cannot reach backend. Start the backend server first.");
    }
  }

  useEffect(() => {
    loadDocuments();
  }, []);

  async function handleUpload(event) {
    event.preventDefault();
    if (!file) {
      setNotice("Choose a PDF or HTML document first.");
      return;
    }

    const form = new FormData();
    form.append("document", file);
    form.append("title", title.trim() || file.name);
    form.append("documentType", documentType);

    setLoadingUpload(true);
    setNotice("");
    try {
      const response = await fetch(`${API}/api/documents/upload`, {
        method: "POST",
        body: form
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Upload failed.");
      setNotice(`${data.message} Extracted sections: ${data.extractedSections}.`);
      setFile(null);
      setTitle("");
      event.target.reset();
      await loadDocuments();
    } catch (error) {
      setNotice(error.message);
    } finally {
      setLoadingUpload(false);
    }
  }

  async function handleAsk(event) {
    event.preventDefault();
    if (!question.trim()) return;

    setLoadingQuestion(true);
    setAnswer(null);
    try {
      const response = await fetch(`${API}/api/questions/ask`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Question failed.");
      setAnswer(data);
    } catch (error) {
      setAnswer({
        found: false,
        answer: error.message,
        sources: []
      });
    } finally {
      setLoadingQuestion(false);
    }
  }

  return (
    <main className="page">
      <header className="hero">
        <p className="eyebrow">INDIAN IT & DATA PROTECTION LAW</p>
        <h1>Legal Research Assistant</h1>
        <p>Search your uploaded legal documents and inspect the source text.</p>
      </header>

      {notice && <div className="notice" role="status">{notice}</div>}

      <section className="card">
        <div className="section-heading">
          <div>
            <p className="eyebrow">CORPUS</p>
            <h2>Document library</h2>
          </div>
          <span className="count">{documents.length} uploaded</span>
        </div>

        <form onSubmit={handleUpload} className="upload-form">
          <label>
            Document title
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="e.g. Digital Personal Data Protection Act, 2023"
            />
          </label>

          <label>
            Document type
            <select value={documentType} onChange={(event) => setDocumentType(event.target.value)}>
              <option value="ACT">Act</option>
              <option value="RULES">Rules</option>
            </select>
          </label>

          <label>
            PDF or HTML file
            <input
              type="file"
              accept=".pdf,.html,.htm,application/pdf,text/html"
              onChange={(event) => setFile(event.target.files?.[0] || null)}
            />
          </label>

          <button disabled={loadingUpload}>
            {loadingUpload ? "Uploading and parsing…" : "Upload document"}
          </button>
        </form>

        {documents.length > 0 ? (
          <ul className="document-list">
            {documents.map((document) => (
              <li key={document._id}>
                <div>
                  <strong>{document.title}</strong>
                  <small>{document.fileName} · {document.documentType}</small>
                </div>
                <span className={`status ${document.status}`}>{document.status}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted">No documents uploaded yet.</p>
        )}
      </section>

      <section className="card">
        <p className="eyebrow">RESEARCH</p>
        <h2>Ask a legal question</h2>
        <form onSubmit={handleAsk}>
          <label>
            Your question
            <textarea
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              placeholder="What does the DPDP Act say about consent?"
              rows="4"
            />
          </label>
          <button disabled={loadingQuestion || !question.trim()}>
            {loadingQuestion ? "Searching and asking Ollama…" : "Ask question"}
          </button>
        </form>
      </section>

      {answer && (
        <section className="card answer-card">
          <div className="section-heading">
            <h2>Research response</h2>
            <span className={`status ${answer.found ? "ready" : "failed"}`}>
              {answer.found ? "Sources retrieved" : "Not found"}
            </span>
          </div>
          <p className="answer-text">{answer.answer}</p>
          {typeof answer.latencyMs === "number" && (
            <small className="muted">Request time: {answer.latencyMs} ms</small>
          )}

          <h3>Retrieved legal text</h3>
          {answer.sources?.length ? answer.sources.map((source) => (
            <article className="source" key={source.sectionId}>
              <h4>{source.documentTitle}</h4>
              <strong>Section {source.sectionNumber}: {source.heading}</strong>
              <p>{source.originalText}</p>
            </article>
          )) : <p className="muted">No supporting sections were retrieved.</p>}
        </section>
      )}

      <footer>
        Day 1 prototype · Verify every extracted provision against the official source.
        This tool is not legal advice.
      </footer>
    </main>
  );
}
