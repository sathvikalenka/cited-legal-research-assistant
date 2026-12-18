import { useEffect, useState } from "react";
import axios from "axios";

const API = "http://localhost:5000/api";

export default function App() {
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [sources, setSources] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  async function loadDocuments() {
    try { const { data } = await axios.get(`${API}/documents`); setDocuments(data); }
    catch { setNotice("Cannot connect to backend. Start MongoDB and the backend server."); }
  }
  useEffect(() => { loadDocuments(); }, []);

  async function upload(e) {
    e.preventDefault();
    if (!file) return setNotice("Choose a .txt or .md legal document first.");
    const form = new FormData();
    form.append("document", file);
    form.append("sourceTitle", title);
    form.append("sourceUrl", url);
    setBusy(true); setNotice("");
    try {
      const { data } = await axios.post(`${API}/documents`, form);
      setNotice(`${data.message} Created ${data.chunksCreated} chunks; embeddings: ${data.embeddingsCreated}.`);
      setFile(null); e.target.reset(); setTitle(""); setUrl(""); loadDocuments();
    } catch (err) { setNotice(err.response?.data?.message || "Upload failed."); }
    finally { setBusy(false); }
  }

  async function ask(e) {
    e.preventDefault();
    if (!question.trim()) return;
    setBusy(true); setAnswer(""); setSources([]); setNotice("");
    try {
      const { data } = await axios.post(`${API}/chat`, { question });
      setAnswer(data.answer); setSources(data.sources || []);
    } catch (err) { setNotice(err.response?.data?.message || "Question failed."); }
    finally { setBusy(false); }
  }

  async function remove(filename) {
    if (!confirm(`Delete all chunks for ${filename}?`)) return;
    try { await axios.delete(`${API}/documents/${encodeURIComponent(filename)}`); loadDocuments(); }
    catch { setNotice("Could not delete document."); }
  }

  return <main className="shell">
    <header>
      <div className="eyebrow">INDIAN IT & DATA PROTECTION LAW</div>
      <h1>Cited Legal Research Assistant</h1>
      <p>Search your uploaded legal materials and review answers alongside their source excerpts.</p>
    </header>
    <div className="notice">Research support only — not legal advice. Verify legislation, amendments, commencement dates and official sources before relying on any result.</div>
    {notice && <div className="status">{notice}</div>}
    <section className="panel">
      <h2>1. Add legal source documents</h2>
      <p className="muted">Upload text or Markdown files that you have obtained from reliable sources. PDF support is not included in this starter version.</p>
      <form onSubmit={upload} className="upload">
        <label>Document file (.txt or .md)<input type="file" accept=".txt,.md,text/plain,text/markdown" onChange={e => setFile(e.target.files[0])} /></label>
        <label>Source title<input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Information Technology Act, 2000" /></label>
        <label>Official source URL (optional)<input value={url} onChange={e => setUrl(e.target.value)} placeholder="https://..." /></label>
        <button disabled={busy}>{busy ? "Please wait..." : "Upload and process"}</button>
      </form>
    </section>
    <section className="panel">
      <h2>2. Ask a question</h2>
      <form onSubmit={ask}>
        <textarea value={question} onChange={e => setQuestion(e.target.value)} placeholder="Ask a question based on the documents you uploaded..." rows="3" />
        <button disabled={busy}>{busy ? "Searching..." : "Research question"}</button>
      </form>
      {answer && <div className="answer"><h3>Answer</h3><p>{answer}</p></div>}
      {sources.length > 0 && <div className="sources"><h3>Retrieved sources</h3>{sources.map(s => <article className="source" key={`${s.filename}-${s.chunk}`}>
        <strong>{s.label}: {s.title}</strong><small>{s.filename} · chunk {s.chunk} · relevance {s.score}</small>
        <p>{s.excerpt}</p>{s.url && <a href={s.url} target="_blank" rel="noreferrer">Open source</a>}
      </article>)}</div>}
    </section>
    <section className="panel">
      <h2>3. Your document library</h2>
      {documents.length === 0 ? <p className="muted">No documents uploaded yet.</p> : documents.map(d => <div className="doc" key={d._id}>
        <span><strong>{d.sourceTitle || d._id}</strong><small>{d._id} · {d.chunks} chunks</small></span>
        <button className="secondary" onClick={() => remove(d._id)}>Delete</button>
      </div>)}
    </section>
    <footer>Use primary legal materials and check that each source is current. The system may miss relevant documents or retrieve incomplete passages.</footer>
  </main>;
}
