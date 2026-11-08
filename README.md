# Recall — AI Study & Personal Knowledge Platform

**Recall** is a full-stack study and knowledge management platform that transforms disorganized lecture notes and raw voice recordings into structured Markdown notes and interactive Q&A flashcard decks.

---

## Agile Workflow, Pull Requests & Original Repositories

This monorepo consolidates the frontend and backend codebases (preserving the full commit history) originally built in a 4-person Agile team during the **NYC Tech Talent Pipeline (TTP)** Software Engineering Residency. 

To view our feature branches, peer code reviews, and merged **Pull Requests**, visit the original team repositories:
* **Frontend Repository & Pull Requests:** [TTP-Recall/recall-frontend](https://github.com/TTP-Recall/recall-frontend) | [View Closed PRs](https://github.com/TTP-Recall/recall-frontend/pulls?q=is%3Apr+is%3Aclosed)
* **Backend Repository & Pull Requests:** [TTP-Recall/recall-backend](https://github.com/TTP-Recall/recall-backend) | [View Closed PRs](https://github.com/TTP-Recall/recall-backend/pulls?q=is%3Apr+is%3Aclosed)

---

## Key Features

* **AI-Powered Note Restructuring (Gemini API):** Integrates Google's Gemini API with a live Markdown editor (`MDXEditor`) to automatically organize raw, unformatted lecture notes, add hierarchical headers, and fix grammar while strictly preserving original meaning.
* **End-to-End Voice-to-Markdown Pipeline (Groq & Whisper):** Captures in-browser audio via `React Media Recorder`, processes uploads through an Express/`Multer` backend pipeline, and transcribes speech via Groq/Whisper directly into editable Markdown study notes.
* **Automated Flashcard Generation:** Parses existing study notes into interactive question-and-answer flashcard decks stored in PostgreSQL, cutting manual study prep time by over 90%.
* **Knowledge Organization Dashboard:** Supports folder hierarchies, favorite tagging, and quick filtering across recently updated study materials.

---

## Tech Stack

* **Frontend (`/client`):** React, React Router, Tailwind CSS / CSS3, MDXEditor, React Media Recorder, Axios
* **Backend (`/server`):** Node.js, Express.js, Multer, RESTful APIs
* **Database (`/server`):** PostgreSQL, Sequelize ORM
* **AI & Machine Learning:** Google Gemini API (Text Structuring & Flashcard Generation), Groq API / OpenAI Whisper (Audio Transcription)

---

## Repository Structure

    Recall-/
    ├── client/          # React frontend (merged from TTP-Recall/recall-frontend)
    └── server/          # Express & PostgreSQL backend (merged from TTP-Recall/recall-backend)

---

## Local Setup & Installation

### 1. Clone the repository

    git clone https://github.com/YeffryF/Recall-.git
    cd Recall-

### 2. Backend Setup (`/server`)

    cd server
    npm install

Create a `.env` file in the `server/` directory with your database and API credentials:

    PORT=8080
    DATABASE_URL=postgresql://localhost:5432/recall_db
    GEMINI_API_KEY=your_gemini_api_key
    GROQ_API_KEY=your_groq_api_key

Start the backend server:

    npm start

### 3. Frontend Setup (`/client`)

Open a new terminal window:

    cd client
    npm install
    npm run dev
