# StudyDesk · Multi-user Kerala PSC study planner

The main project is a React + TypeScript and Vite frontend, Express + TypeScript API and MongoDB database using Mongoose. It runs independently of Mission Khaki and of the private ChatGPT-hosted StudyDesk. There are no live study records, passwords, account tokens or database credentials in the archive.

## Start locally

Use Node.js 24 with npm. In the extracted StudyDesk folder run

```sh
npm run setup
npm run dev
```

Open **http://localhost:5175**. The API listens on **http://localhost:5050/api/v1**. The health check is **http://localhost:5050/api/v1/health**. Use the same host spelling for the web app and API. Leave the terminal running. Ctrl+C stops the local services.

Setup uses the two lockfiles to install the dependencies and creates missing environment files. It generates a private, random JWT secret and leaves existing configuration untouched. Do not commit your .env files. Start again with `npm run dev`. No global TypeScript or Vite installation is required.

When `backend/.env` has an empty `MONGODB_URI`, the local launcher downloads a MongoDB server binary on first use, binds it to loopback and keeps the WiredTiger data files in `backend/.local-db`. This mode is for development on a trusted computer. Stop the launcher before starting another instance or running the seed command. Use Settings → Export JSON for backup. If the download is unavailable on your OS or network, start your own MongoDB and set `MONGODB_URI=mongodb://127.0.0.1:27017/studydesk` or supply an Atlas URI. The API always selects the separate database `studydesk`.

## Updating a previous installation

Back up your workspace through Settings → Export JSON. Stop the old server and keep a copy of its full folder, including hidden files. Extract the new release separately. For a local upgrade on the same computer, copy the old `backend/.env`, `frontend/.env` and stopped `backend/.local-db` directory to the corresponding new locations before setup. An external MongoDB installation only needs the existing configuration. Never copy a running database. Keep your secrets private.

Alternatively, start with a new account and use Settings → Import JSON. An import replaces the workspace in the selected account. The private hosted version and this MERN app have separate account systems and storage.

## Practice and revision

1. **Mock Tests → Practice papers** has five sets of 20 multiple-choice questions. The five sets cover the 100 prompts once. The 20-minute suggestion is for practice. Choose a set and tap an option to select it, or tap the same option again to clear it. Choose **Finish paper** to check it. **Record score → Save** adds it to **Score log**. Set the actual time taken in that form. A draft stays open while moving between modules. Refreshing or signing out clears the attempt.
2. **Build a paper** mixes subjects or draws from one subject, personal notes, or missed cards. It caps the length at the number of distinct prompts. Personal prompts without three valid alternatives become written questions. Mark those with **Missed** or **Remembered** in the key. You can print your question sheet and key separately.
3. **Activities** offers Flashcards, Short answers, Match pairs, Memory flip, True or false and Type it. Choose a subject from the selector. **One-line revision** lets you search and reveal answers with a memory cue. Try missed cards again through **Review missed**. A blank answer on a mock does not count as an attempt. Memory Flip scores the first pairing for each question. Type It checks spelling after case, whitespace and Unicode normalization.
4. **Key Points → Import questions from notes** accepts paste, a Quick Note or a plain UTF-8 text file. Use one line per question. Separate columns with a tab or vertical bar. Use two columns for question and answer, three to include a hint, or six to add three wrong options. The sample file in `samples` shows all three formats. Preview and fix skipped lines before importing. An import accepts up to 200 rows per batch. The text remains in your own workspace.
5. The PDFs in `frontend/public/practice/` match the five fixed sets. Both downloads and the built-in bank are static frontend assets. Never put personal notes or original private papers in this folder. When replacing questions, update the printed versions and the fixture in `frontend/test/practice.test.mjs` together.

The 100 questions in 11 groups are revision exercises adapted from the supplied 2021–2026 marked-paper compilation. They use short Malayalam prompts, English language exercises and newly composed distractors. The paper code and original question number refer to the source idea. The practice options and letters differ from the originals. Coverage is selective. No prediction of actual exam weighting is intended. The source compilation has not been fully checked against separate official keys.

Official comparison links for the Malayalam 58/2026/M exam are available in Resources. Use the [question paper page](https://www.keralapsc.gov.in/police-constable-trainee-armed-police-battalionwoman-police-constable-malayalam) for the OMR paper and the [final key page](https://www.keralapsc.gov.in/node/60335) for the official key.

## Accounts and study data

- Choose **Create account** and set your start date. Every new student gets their own 154-day schedule, 18 syllabus subjects, 145 topics and empty progress. The schedule uses India dates, 270 planned minutes on weekdays and Saturdays and 420 on Sundays. The phases are 85 days of learning, 41 of practice and 28 of final revision. The original dates are available by choosing 21 December 2026 as the start.
- The dashboard guide explains the daily flow in Malayalam. Select a task when starting the timer. Use **Save session**, then mark the task complete. Set a topic to **Completed** to schedule revision. The default intervals are 1, 3, 7, 15 and 30 days. Activities leave the timer, task completion and test marks unchanged.
- Use **Settings → Export JSON** in the private version and **Settings → Import JSON** in your own MERN account if you want to transfer compatible data. Import replaces that account's workspace after validation and confirmation. There is no automatic connection to the hosted database. Wait for the saved status before closing.
- Settings includes sign-out and password change. Email verification and password recovery by mail are not included. Use an email and password you can keep track of. Sign-out and password changes revoke prior tokens. The app checks the expected account and workspace revision on saves to avoid silently overwriting a different browser tab's changes. When a conflict occurs, export your unsaved changes before reloading.
- Changing the timetable adjusts future generated sessions. Existing sessions are preserved. Use the planner to move or edit an existing session, and **Generate missing sessions** for gaps in the default plan.

## PDF access

The 13 answer-marked papers and syllabus are in `backend/private/papers/`. PDF routes require a signed-in session. With the default `SHARE_PAPERS=false`, only an account created by the seed command has PDF access. Other accounts see source codes, question numbers, and the reference index.

To make a personal account with PDF access, stop development before seeding. Fill in `SEED_USER_NAME`, `SEED_USER_EMAIL` and `SEED_USER_PASSWORD` in `backend/.env`. Use a new email and a password of at least 12 characters, up to 72 UTF-8 bytes. Run

```sh
npm run seed
npm run dev
```

The seed uses the original 21 December 2026 plan and preserves an existing account with that email. It does not promote an existing public registration or reset that account's password. Remove the seed password after use. To make the PDFs available to all signed-in students, set `SHARE_PAPERS=true` on the server and restart it, if you have permission to share the material. Keep the repository private. Git ignores the supplied originals by default. Include the PDFs in a private deployment separately if you want the links enabled there.

## Code and API

- `frontend/src/studydesk.tsx` contains the workspace pages, forms, planner, timer and progress calculations. The React Router entry, account screens, charts and Malayalam guide are in `App.tsx`, `pages/` and `components/`.
- `frontend/src/activities.ts` contains the editable short prompts, subject matching, answer choices, shuffle and review rules. The player is in `activities-panel.tsx`. The paper builder and importer are in `components/practice.tsx`.
- `backend/src/` contains the Express entry point, user and workspace models, validation, auth, controller, routes, study calculations and optional seed. A single owner-indexed workspace embeds typed subdocuments for study records. Writes are atomic and version checked. The validated JSON limit is 7.5 MB per workspace. This design is intended for individual study records. For heavy concurrent use, plan for smaller incremental writes and a shared rate-limit store.
- `frontend/src/data.ts` and `backend/src/services/plan.ts` contain the client and API versions of the syllabus and timetable. Keep these in sync when modifying plan generation.

The main React interface loads and saves through `/api/v1/workspace`. Additional record endpoints expose the same data for integrations. All requests that change data use JSON and the `X-StudyDesk: 1` header. Axios includes the HTTP-only session cookie. The API derives ownership from the authenticated account.

| Paths under /api/v1 | Methods |
| --- | --- |
| /health, /auth/options | GET |
| /auth/register, /auth/login, /auth/logout | POST |
| /auth/me, /auth/password | GET for profile, PATCH for password |
| /workspace, /backup | GET and PUT with If-Match revision and X-StudyDesk-User ID |
| /backup/validate | POST |
| /dashboard, /progress | GET with optional from and to dates |
| /settings | GET and PATCH |
| /subjects, /topics, /tasks, /notes, /key-points, /revisions, /mock-tests, /mistakes, /study-sessions | GET and POST. Append /:id for GET, PATCH or DELETE |
| /papers/:name | GET for permitted users |

Record lists support q, subject, date, status, page and limit. Record IDs are server assigned on POST. Never pass owner fields.

## Build and check

```sh
npm run build
npm test
```

These run the TypeScript backend build, Vite production build, card and timetable checks, React DOM tests and Express integration tests. The API tests use isolated temporary MongoDB data and do not use your configured database. The first test run may need a MongoDB binary download. The frontend tests import the server validation schema, so run setup from the repository root before testing.

## Deployment

This archive contains source code. It does not create any public service or cloud database. Keep your private version separate.

1. Create a private repository. Put your MongoDB connection string only in the server environment. Set database access for the server and use a database user dedicated to `studydesk`.
2. Configure the backend as a Node web service on Render using root directory `backend`, build command `npm ci --include=dev && npm run build`, start command `npm start` and health check path `/api/v1/health`. Use Node 24. Supply the environment variables below.
3. For a split Render and Vercel deployment, run `npm run configure:vercel -- https://YOUR-RENDER-HOST` from the top-level folder, replacing the example with the HTTPS origin of your API, without /api/v1. Commit the generated `frontend/vercel.json`. This forwards API requests through the web origin and enables the React routes.
4. Set the Vercel root directory to `frontend`, build command to `npm run build`, output to `dist` and `VITE_API_URL=/api/v1`. The browser uses the frontend origin for the session cookie. Set `CLIENT_URL` on Render to the actual HTTPS frontend origin and redeploy. Avoid mixing preview URLs and production URLs.
5. Before sharing the URL, check health, register two accounts in separate browsers, save a note and reload, verify private data isolation and check logout. Test the largest PDFs if you chose to share them. Use a private source asset store or a private build context for the PDFs.

| Backend variable | Value |
| --- | --- |
| NODE_ENV | production |
| MONGODB_URI | Private MongoDB connection string |
| JWT_SECRET | A fresh secret for production, at least 32 characters |
| CLIENT_URL | Frontend HTTPS origin |
| OPEN_REGISTRATION | true to allow new accounts. Set false to close sign-up |
| SHARE_PAPERS | false by default |
| TRUST_PROXY_HOPS | Configure to match the number of trusted reverse proxies. Default 0 |
| TZ | Asia/Kolkata |
| PORT | Use the platform port. Development uses 5050 |

To generate a production secret locally, run `node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"`. Keep its output in the server secret manager. Never add it to the frontend. With a configured external database the optional production seed runs from backend with `npm run seed:prod` after building.

## Troubleshooting

- If `npm run dev` is missing, open the folder with this README and use the root package.json.
- If a previous launch still uses a port or has the MongoDB folder locked, stop the earlier app. Avoid deleting the database folder.
- If login does not persist, use http://localhost:5175 consistently in development and use the same-origin API rewrite in production.
- A 409 during save indicates a different active account or newer data. Export your current unsaved work before reloading. Avoid editing one workspace in multiple tabs at once.

