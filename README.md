# Cited Legal Research Assistant — Day 1 Starter

This is a Day 1 starter implementation for the Cehpoint practical project.
It includes a React UI, Express API, MongoDB models, PDF/HTML text extraction,
basic section parsing, keyword retrieval, Ollama integration, and source display.

## Requirements

- Node.js 20+
- MongoDB running locally
- Ollama installed and running
- `llama3.2` pulled in Ollama

## 1. Start MongoDB

On Ubuntu (if installed as a system service):

```bash
sudo systemctl start mongod
sudo systemctl status mongod
```

## 2. Prepare Ollama

```bash
ollama pull llama3.2
ollama serve
```

If Ollama is already running as a service, do not start a second `ollama serve`.

## 3. Start the backend

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

The API runs at `http://localhost:5000`.

## 4. Start the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the Vite URL shown in the terminal, usually `http://localhost:5173`.

## 5. Upload legal documents

Use the upload panel to upload one official PDF or HTML document at a time.
Select the correct document type (ACT or RULES). Files are stored under
`backend/uploads/` and extracted sections are stored in MongoDB.

## 6. Ask a question

Ask a question about the documents you uploaded. The application performs
basic keyword retrieval, sends the retrieved source text to Ollama, and
displays the retrieved sections.

## API endpoints

- `GET /` — health check
- `POST /api/documents/upload` — multipart upload; field name: `document`
- `GET /api/documents` — list uploaded documents
- `GET /api/documents/:id/sections` — list sections for one document
- `POST /api/questions/ask` — JSON body: `{"question":"..."}`

## Important limitations — do not present this as production-ready

This is a Day 1 thin slice, not the finished five-day assignment.

- The section parser is heuristic. Legal Acts contain layouts, provisos,
  schedules, tables, amendments and subsection structures that need careful
  validation against the official source PDF.
- PDF page numbers are not currently mapped to individual extracted sections.
- Retrieval is basic keyword matching, not hybrid or semantic retrieval.
- A prompt is not a reliable legal safety boundary. Day 2 must add evidence
  thresholds, deterministic citation validation, and refusal checks.
- The app does not yet implement login, research threads, pinning, evaluation,
  Docker packaging, or production upload security.
- Scanned PDFs need OCR; this starter does not perform OCR.
- The sample code stores uploaded files locally. Do not expose it to the public
  internet without authentication, strict file validation, rate limits, and
  additional security review.

Before relying on any result, compare the displayed original text with the
official legal document. This application is a research aid, not legal advice.

## Suggested Day 1 verification

1. Upload the DPDP Act PDF.
2. Confirm a Document record is created in MongoDB.
3. Inspect extracted sections and compare them with the original PDF.
4. Ask a question about a provision present in the uploaded corpus.
5. Confirm the response displays the retrieved section and its original text.
6. Ask an unrelated question and inspect the refusal behaviour.
