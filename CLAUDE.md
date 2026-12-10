# CLAUDE.md

Guidance for Claude Code when working in this repository.

## Project overview

MERN monorepo with two separate apps:

```
job-tracker/
├── server/   # Node.js + Express + MongoDB (Mongoose) REST API
└── client/   # React + Vite frontend
```

Each app has its own `package.json`, `node_modules`, and `.env`. Run npm commands from inside the relevant folder.

## Deployment targets

| Part     | Host          | Notes                                                        |
|----------|---------------|--------------------------------------------------------------|
| Backend  | Render        | Must read `PORT` from env; no local file storage (ephemeral disk) |
| Frontend | Vercel        | Vite build; API base URL from `VITE_API_URL`                 |
| Database | MongoDB Atlas | Connection string in `MONGODB_URI`                           |
| Email    | Brevo         | Use the Brevo **HTTP API** (`https://api.brevo.com/v3/smtp/email`), **not SMTP**. Render's free tier blocks outbound SMTP ports. |

Keep CORS configured so the Vercel frontend origin (from env, e.g. `CLIENT_URL`) can call the Render backend.

## Rules

### Packages
- Use only free, open-source npm packages. No paid SDKs or services requiring a paid plan.
- Prefer well-maintained, widely used packages. Don't add a dependency when a few lines of code will do.
- For Brevo, call the HTTP API with `fetch` (built into Node 18+) or `axios` rather than adding an SMTP library like nodemailer.

### Secrets and environment variables
- All secrets and config go in `.env` files. **Never hardcode** API keys, DB URIs, JWT secrets, or URLs.
- `.env` files must be listed in `.gitignore` and never committed.
- Keep a `.env.example` in both `server/` and `client/` with every variable name and a placeholder value. Update it whenever a new variable is added.
- Frontend env vars must be prefixed with `VITE_` and must never contain secrets (they are visible in the browser).

### Backend folder structure (`server/`)
```
server/
├── src/
│   ├── config/        # DB connection, env loading
│   ├── routes/        # Express routers – map URLs to controllers only
│   ├── controllers/   # Request handling logic
│   ├── models/        # Mongoose schemas/models
│   ├── middleware/    # auth, error handler, validation, etc.
│   ├── utils/         # helpers (e.g. sendEmail via Brevo API)
│   ├── app.js         # Express app setup
│   └── server.js      # Entry point – connects DB, starts listening
├── .env.example
└── package.json
```
- Routes stay thin: no business logic inside route files.
- Use a central error-handling middleware rather than repeating try/catch responses everywhere.

### Frontend folder structure (`client/`)
Keep it clean and conventional: `src/components`, `src/pages`, `src/services` (API calls), `src/hooks`, `src/context` as needed.

## How to work with me

- **I am a frontend developer learning backend.** After each task, explain what you did in simple, plain English: what each new file/folder is for, why it's needed, and how the pieces connect. Avoid jargon, or explain it when used.
- **One phase at a time.** Complete only the current phase, summarize it, then **stop and wait for my confirmation** before starting the next phase. Don't jump ahead.

### Git commits
- Never add `Co-Authored-By` lines to commit messages.
