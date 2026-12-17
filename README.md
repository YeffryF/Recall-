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

## Demo

Use Node.js 24 to run the demo. If you need a local copy, clone the repository first.

    git clone https://github.com/YeffryF/Recall-.git
    cd Recall-

From the repository root, install the client dependencies and start the demo.

    cd client
    npm install
    npm run demo

Open http://localhost:5174/ if the browser does not open automatically. After installation, this mode works offline without the backend, PostgreSQL, Auth0, or API keys. Stop it with Ctrl+C.

1. Open **HTTP Fundamentals**, edit a definition, and click **Save Changes**.
2. Click the purple sparkles and choose **Generate Flashcards**. Flip a card, then return to the note.
3. Show **Favorites**, search **Notes**, or click a folder in the sidebar.
4. Click **Local demo** at the bottom of the sidebar and choose **Reset demo** to discard demo changes and restore the examples.

The demo saves notes in this browser at this address. With no keys, formatting turns plain lines into bullets and flashcards use one `term: definition` per line or a sentence completion prompt.

### Optional live AI

Run `npm install --prefix server` once from the repository root. Create or edit `server/.env` and fill in either or both entries. Leave unused entries empty.

    GEMINI_API_KEY=
    GROQ_API_KEY=

Restart `npm run demo` from `client` after editing the file. Use http://localhost:5174/ on the same computer. The demo loads the AI routes directly, so you can leave PostgreSQL, Auth0, and the full backend stopped.

- With a Gemini key, **Format Notes** and **Generate Flashcards** send the current note to Gemini.
- With a Groq key, the microphone appears. Stop recording to send the audio to Groq for transcription.
- Each request uses the key owner's quota. Keep keys in the ignored `server/.env` file. Never put them in client code, in `.env.example`, or in Git. Anyone running their own copy supplies their own keys.

## Full local setup

Use this setup to run Recall with user accounts and PostgreSQL. You can skip this section if you only need the [demo](#demo).

### 1. Prepare the database and environment files

Start PostgreSQL locally. If the database does not exist, create it with `createdb recall_db`. The server creates missing tables at startup.

From the repository root, run the following commands. The `-n` flag preserves existing files. If you already added demo keys, merge any missing settings from the examples into your existing files.

    cp -n server/.env.example server/.env
    cp -n client/.env.example client/.env

| File | Local settings |
| --- | --- |
| [Server example](server/.env.example) | Set `PORT=8080`, `FRONTEND_URL=http://localhost:5173`, and `DATABASE_URL=postgresql://localhost:5432/recall_db`. Adjust the database URL if your PostgreSQL installation requires credentials. |
| [Client example](client/.env.example) | Set `VITE_API_URL=http://localhost:8080`. |

For formatting, flashcards, and transcription, follow the [AI key instructions](#optional-live-ai).

### 2. Configure authentication

Recall supports password login through an HTTP-only JWT cookie and social login through Auth0. The full app checks the Auth0 settings at startup, even when you plan to use password login.

Generate a secret with the following command and save the output as `JWT_SECRET` in `server/.env`.

    node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

In Auth0, configure a single-page application and an API. Add `http://localhost:5173` to **Allowed Callback URLs**, **Allowed Logout URLs**, and **Allowed Web Origins**.

| Auth0 value | `server/.env` | `client/.env` |
| --- | --- | --- |
| Tenant domain without `https://` | `AUTH0_DOMAIN` | `VITE_AUTH0_DOMAIN` |
| API identifier, identical in both files | `AUTH0_AUDIENCE` | `VITE_AUTH0_AUDIENCE` |
| Application client ID | — | `VITE_AUTH0_CLIENT_ID` |

<details>
<summary>Optional Auth0 profile fields</summary>

To include email and name in access tokens, create a Post-Login Action and attach it to the Login flow. Set `AUTH0_CLAIMS_NAMESPACE` in `server/.env` to the exact namespace used in the action.

```js
exports.onExecutePostLogin = async (event, api) => {
  const namespace = 'https://myapp.example.com'; // = AUTH0_CLAIMS_NAMESPACE
  api.accessToken.setCustomClaim(`${namespace}/email`, event.user.email);
  api.accessToken.setCustomClaim(`${namespace}/name`, event.user.name);
};
```

</details>

### 3. Start the app

Run the backend from the repository root in one terminal.

    cd server
    npm install
    npm start

Check [server health](http://localhost:8080/check) for a response with `"status": "ok"`. In a second terminal, start the frontend from the repository root.

    cd client
    npm install
    npm run dev

Open [Recall](http://localhost:5173/) and create an account or sign in. Restart the relevant server after changing an environment file.
