# Cited Legal Research Assistant for Indian IT and Data Protection Law

A learning-project MVP built with React, Node.js, Express, MongoDB and Ollama. Users upload legal source material as `.txt` or `.md` files, the backend splits it into chunks, creates embeddings when Ollama is available, retrieves relevant passages, and asks an LLM to answer using those passages with source labels.

## Important limitations

- This is an educational prototype, not a legal advice service.
- It does not ship with an authoritative or up-to-date Indian law database. You must obtain lawful copies of current primary legal materials yourself and upload them.
- Only `.txt` and `.md` uploads are supported. Convert source material to text carefully and preserve section headings and page references where possible.
- Embedding retrieval uses Ollama when available and falls back to keyword matching when it is not.
- The system cannot guarantee completeness, legal accuracy, or citation correctness. Always verify against the official source.
- There is no authentication, role-based access control, production security hardening, PDF parser, or multi-user isolation. Do not deploy publicly or upload confidential documents.

## Requirements

- Node.js 18+ (Node 20+ recommended)
- npm
- MongoDB running locally
- Ollama installed locally (optional for keyword-only fallback; required for embeddings and AI answer generation)

## Setup

### 1. Start MongoDB

Make sure your local MongoDB service is running.

### 2. Prepare Ollama (recommended)

Install Ollama, then run:

```bash
ollama pull llama3.2
ollama pull nomic-embed-text
ollama serve
```

If Ollama is unavailable, document upload and keyword retrieval can still work. AI-generated answers will be replaced by a notice with retrieved excerpts.

### 3. Configure backend

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

Edit `.env` if your MongoDB or Ollama addresses differ.

### 4. Start frontend (new terminal)

From the project root:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

## How to use

1. Prepare a `.txt` or `.md` file containing legal material from a reliable source.
2. In the app, upload it and provide a meaningful source title and official source URL if available.
3. Wait for processing to finish.
4. Ask a question that can be answered from the uploaded material.
5. Read the answer and inspect each retrieved excerpt. Follow the source URL and independently verify the relevant provision.
6. Delete documents from the library when they are no longer needed.

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Backend health check |
| POST | `/api/documents` | Upload and process a `.txt` or `.md` file (`multipart/form-data`, field `document`) |
| GET | `/api/documents` | List uploaded document groups |
| DELETE | `/api/documents/:filename` | Delete a document and its chunks |
| POST | `/api/chat` | Ask a question (`{ "question": "..." }`) |

## Architecture

- React UI collects source documents and questions.
- Express routes receive uploads and research questions.
- Document processing cleans text and splits it into overlapping chunks.
- Ollama `nomic-embed-text` creates vector embeddings when available.
- MongoDB stores chunks, metadata and embeddings.
- Retrieval ranks chunks using cosine similarity plus a keyword score.
- Ollama `llama3.2` generates an answer from retrieved excerpts.
- The UI displays the answer and the source excerpts used as context.

## Suggested manual test plan

1. Open `http://localhost:5000/api/health` and confirm `status: ok`.
2. Upload a small `.txt` file containing a few paragraphs and a clear heading.
3. Confirm the app reports the number of chunks created.
4. Ask a question whose answer is explicitly present in the uploaded file.
5. Confirm that the answer references `[Source 1]` or another source label and that the matching excerpt is displayed.
6. Ask a question not covered by the uploaded text and check whether the assistant says the available documents are insufficient.
7. Delete the uploaded file and confirm it disappears from the library.

## Demo video outline (2–5 minutes)

- 0:00–0:30 — Introduce the problem and project.
- 0:30–1:15 — Show the React interface and upload a sample legal text file.
- 1:15–2:15 — Ask a question answerable from the uploaded file.
- 2:15–3:00 — Explain the displayed source excerpt and citation label.
- 3:00–3:30 — Show document library and deletion.
- 3:30–4:00 — Explain limitations and future improvements.

Only record features that you have actually run and verified.

## Suggested future improvements

- PDF and DOCX parsing with page-level citations.
- Official-source ingestion and update tracking.
- Authentication, authorization and document-level access control.
- Automated tests, request validation, upload scanning and rate limiting.
- Stronger hybrid retrieval and reranking.
- Citation entailment checks and abstention evaluation.
- Deployment, logging, monitoring and privacy controls.
