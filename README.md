# Gaurav Paudel — personal portfolio

A portfolio website for Gaurav Paudel, QA Engineer and cybersecurity enthusiast. It has a React front end, an API and storage for contact messages. The visual style follows a warm editorial reference: cream paper, dark green ink, bold Archivo type, thin rules, pill filters and outlined project cards.

The live site runs on Cloudflare Workers with D1 storage. Docker Compose and a named Cloudflare tunnel are the test mode for local changes. The live site stays online when your laptop is off or Docker is stopped.

## What is included

- One-page portfolio: hero, selected work, about and skills, contact form.
- Project filters for Web App, Security Research, Forensics and Systems.
- Project detail dialog with a short case study for each card.
- A real contact form: saves messages in SQLite, validates input, blocks spam bots and limits repeated sends.
- Live site on Cloudflare Workers: the Worker serves the built front end, handles `/api/*` and stores contact messages in D1.
- Test mode: Docker Compose runs the project locally with SQLite, and a `tunnel` service publishes the test copy at `https://test.gauravpaudel22.com.np`.
- Separate Dockerfiles for the front end and back end.
- Nginx serves the built test site and forwards `/api/*` to the local back end.
- All Compose services use `restart: unless-stopped`, so they start again after a crash or reboot unless you stop them yourself.
- All content lives in `backend/src/content.js`, so text edits do not touch the UI code.

## Host on Cloudflare (Workers + D1)

This setup runs everything on Cloudflare, with no server on your machine:

- The Worker serves the built site from `frontend/dist`.
- The same Worker handles `/api/*`.
- Contact messages and rate-limit records are stored in Cloudflare D1 (SQLite).

First-time setup:

```bash
cd backend
npm install
npx wrangler login
npx wrangler d1 create portfolio-messages
```

Copy the `database_id` from the output into `backend/wrangler.toml` and replace `REPLACE_WITH_D1_DATABASE_ID`.

Deploy:

```bash
npm run cf:migrate    # create the tables in the remote D1 database
npm run cf:deploy     # build the front end and deploy the Worker
```

Test locally with the Worker runtime:

```bash
npm run cf:migrate:local
npm run cf:dev
```

The Worker is live on the main domain through custom-domain routes in `backend/wrangler.toml`:

```toml
routes = [
  { pattern = "gauravpaudel22.com.np", custom_domain = true },
  { pattern = "www.gauravpaudel22.com.np", custom_domain = true },
]
```

Live site: <https://gauravpaudel22.com.np> and <https://www.gauravpaudel22.com.np>. Cloudflare manages the DNS records and HTTPS certificates for both names. The Worker runs on Cloudflare's network, so the main site stays online when your laptop is shut down or Docker is stopped. Changes in this folder do not update the live Worker until you run `npm run cf:deploy`.

For non-interactive deploys, set `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` in your environment. The token needs `Account → Workers Scripts → Edit`, `Account → D1 → Edit`, `Zone → DNS → Edit` and `Zone → Zone → Read`.

Read saved messages on Cloudflare:

```bash
npx wrangler d1 execute portfolio-messages --remote --command "SELECT reference, name, email, subject, created_at, status FROM messages ORDER BY id DESC LIMIT 20"
```

## Test mode: Docker Compose + Cloudflare tunnel

Docker does not host the live site. It runs the test copy so you can make and check changes locally. The live Worker site stays online while this stack runs or stops.

Set `CLOUDFLARE_TUNNEL_TOKEN` in `.env` first. If `.env` does not exist yet, copy `.env.example` to `.env`, then add the token. Do not run `cp` if `.env` already has your values.

```bash
cp .env.example .env
docker compose up --build -d
```

The tunnel token is required for the test hostname. Compose stops with an error if `CLOUDFLARE_TUNNEL_TOKEN` is empty.

Open <https://test.gauravpaudel22.com.np> for the test copy, or <http://localhost:8080> for local-only access. After you change code, run `docker compose up -d --build` again to rebuild the test copy.

The test hostname stops working when you stop the stack or shut down your laptop. The main site at <https://gauravpaudel22.com.np> stays online on Workers.

To use another local host port, change `PORT` in `.env` before you start.

Check the services:

```bash
docker compose ps
curl http://localhost:8080/api/health
```

The stack has three services: `backend`, `web` and `tunnel`. The web service is named `web` because the tunnel connects to `http://web:80` on the private Docker network.

Stop the stack:

```bash
docker compose down
```

The message database is kept in the named volume `portfolio-data`, so `docker compose down` does not erase messages. Use `docker compose down -v` only when you want to erase them.

## Cloudflare tunnel

The `tunnel` service uses the `cloudflare/cloudflared:latest` image and runs a named Cloudflare tunnel:

```text
tunnel --no-autoupdate run
```

The tunnel token comes from `CLOUDFLARE_TUNNEL_TOKEN` in `.env`. Compose passes it to the container as `TUNNEL_TOKEN`. Keep `.env` private and do not commit it. The tunnel starts after the `web` service is healthy and needs outbound access to Cloudflare.

The named tunnel is called `reject-portfolio-tunnel`. It is used only for test mode. Its public hostname routes to the `web` service:

| Public hostname | Service |
| --- | --- |
| `test.gauravpaudel22.com.np` | `http://web:80` |
| Other hostnames | `http_status:404` |

DNS for `test.gauravpaudel22.com.np` is a proxied CNAME to `8081159e-df7a-483b-be40-d9c66cc614bb.cfargotunnel.com`. It works only while the local `tunnel` and `web` containers run. The main domain names are Worker custom domains and do not use this tunnel.

To change the test hostname, edit the tunnel's public hostnames in the Cloudflare dashboard and update DNS there. `.env` also stores `DOMAIN`, `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_TUNNEL_ID` for account management. Only `CLOUDFLARE_TUNNEL_TOKEN` is needed to run test mode.

Follow the tunnel log:

```bash
docker compose logs -f tunnel
```

Because Cloudflare sends the visitor address in the `CF-Connecting-IP` header, Nginx trusts that header only from the tunnel container at `172.28.0.10`. This keeps the contact form rate limit tied to the real visitor IP. If you change the private subnet or the tunnel IP in `docker-compose.yml`, also update `set_real_ip_from` in `frontend/nginx.conf`.

## Read test-mode contact messages

Messages are not sent by email, because the site does not depend on an email provider. The Docker test copy saves messages in SQLite. The live Worker saves messages in D1; use the wrangler command in the Cloudflare section above for live messages.

Show the 20 newest messages:

```bash
docker compose exec backend npm run messages
```

Show a different number:

```bash
docker compose exec backend npm run messages -- --limit=50
```

Columns in the `messages` table: `reference`, `name`, `email`, `subject`, `message`, `created_at`, `status`.

## Run locally without Docker

Use Node.js 24 or newer. The back end uses the built-in `node:sqlite` module.

Terminal 1 — API on port 8787:

```bash
cd backend
npm install
npm run dev
```

Terminal 2 — front end on port 5173:

```bash
cd frontend
npm install
npm run dev
```

Open <http://localhost:5173>. Vite forwards `/api` calls to the local API.

Other local commands:

```bash
cd backend && npm test        # API tests
cd backend && npm run messages
cd frontend && npm run build  # type check and production build
cd frontend && npm run preview
```

## Configuration

| Variable | Default | Used by | Purpose |
| --- | --- | --- | --- |
| `PORT` | `8080` | Compose test mode | Local port for the test website. |
| `CLOUDFLARE_TUNNEL_TOKEN` | none | Compose test mode | Named Cloudflare tunnel token. Required for the `tunnel` service. |
| `CONTACT_RATE_LIMIT_MAX` | `5` | Back end | Valid messages allowed per IP in the window. |
| `CONTACT_RATE_LIMIT_WINDOW_MINUTES` | `10` | Back end | Length of the rate limit window. |
| `DATABASE_PATH` | `./data/portfolio.db` | Back end | SQLite file. Compose sets `/app/data/portfolio.db`. |
| `VITE_API_BASE_URL` | empty | Front end build | API origin. Leave empty for same-origin `/api` calls. |

For local development, you can create `backend/.env` or export variables in your shell. Node does not load `.env` files by itself; use your shell or a tool such as `dotenvx` if you prefer a file.

## API

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Health check. |
| `GET` | `/api/profile` | Name, facts, availability and skill groups. |
| `GET` | `/api/projects` | Filter list, grouped projects and total count. |
| `GET` | `/api/projects?type=Backend` | Filter projects by `Frontend`, `Backend` or `Full Stack`. |
| `GET` | `/api/projects/:slug` | One project with full case study text. |
| `POST` | `/api/contact` | Validate and save a message. Returns a reference code. |

Example contact request:

```bash
curl -X POST http://localhost:8080/api/contact \
  -H "Content-Type: application/json" \
  -d '{"name":"Alex Rivera","email":"alex@example.com","subject":"New project","message":"Hello, I would like to talk about a new web project."}'
```

Validation rules: name 2–80 characters, valid email up to 254 characters, optional subject up to 120 characters, message 10–5000 characters. The form also sends a hidden `website` field as a spam trap. A valid submission returns `201` with a reference such as `RF-20261221-A1B2C3`.

## Project structure

```text
.
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   ├── wrangler.toml     # Worker, assets, routes and D1 binding
│   ├── migrations/
│   │   └── 0001_init.sql # D1 tables for messages and rate limits
│   ├── src/
│   │   ├── app.js        # Express routes for local/test mode
│   │   ├── content.js    # Profile, projects, skills (edit content here)
│   │   ├── db.js         # SQLite schema and queries
│   │   ├── messages.js   # CLI to read saved local messages
│   │   ├── server.js     # HTTP server and graceful shutdown
│   │   ├── validate.js   # Contact form rules
│   │   └── worker.js     # Cloudflare Worker API
│   └── test/app.test.js
├── frontend/
│   ├── Dockerfile
│   ├── nginx.conf      # Static site, API proxy, real visitor IP from the tunnel
│   ├── index.html
│   ├── public/favicon.svg
│   ├── src/
│   │   ├── components/   # Header, Hero, Work, ProjectDialog, About, Contact, Footer
│   │   ├── lib/api.ts    # Fetch helpers
│   │   ├── lib/contact.ts
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   ├── styles.css    # All layout, theme and responsive rules
│   │   └── types.ts
│   └── package.json
├── docker-compose.yml     # Test stack: backend, web and tunnel
├── docker-compose.cloudflare.yml  # Optional tunnel token override
├── .env.example
└── README.md
```

## Make it yours

1. Change the name, role, facts and skills in `backend/src/content.js`.
2. Replace the six sample projects in `projectGroups` in the same file. Keep the same fields, or update the dialog in `frontend/src/components/ProjectDialog.tsx` if you add or remove fields.
3. Change colours and type in `:root` at the top of `frontend/src/styles.css`.
4. Update the title and description in `frontend/index.html`.
5. Add social links to `frontend/src/components/Footer.tsx` if you want them.

All profile, skills and project text lives in `backend/src/content.js`. Update it there to keep the API and page in sync.

## Design and access notes

- Fonts are bundled from Fontsource, so the site does not call Google Fonts at runtime.
- Layout works from small phones up to wide desktops.
- Skip link, landmark elements, visible focus styles, labelled fields, error messages tied with `aria-describedby`, and a native modal dialog are included.
- Motion fades out when the visitor prefers reduced motion.
- Security headers and a content security policy are set in `frontend/nginx.conf`.
- Request bodies are limited to 16 KB, and unexpected server errors return a generic JSON message.
