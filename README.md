# Reyven Technologies — website, admin panel and API

One project, one command, one port. Needs [Node.js](https://nodejs.org/) 20 or newer.

```bash
npm install
```

```bash
npm run dev
```

Open http://localhost:4000 (website) and http://localhost:4000/admin (admin panel).

The first `npm install` installs everything and creates `backend/.env` with a random secret and a
first admin password, which it prints (it is also in `backend/.env`). You are asked to change the
password at first sign-in.

| Command | What it does |
| --- | --- |
| `npm run dev` | Development: website, admin panel and API on one port, pages update as you edit |
| `npm start` | Production: builds the website if the code changed, then serves it on one port |
| `npm run build` | Builds the website only |
| `npm run create:product` | Creates a custom product page (see `frontend/src/products/README.md`) |
| `npm run setup` | Creates `backend/.env` again if it was deleted (never overwrites an existing one) |

The port is `PORT` in `backend/.env` (default 4000). Restart `npm start` after pulling new code.

Folders: `frontend/` (React), `backend/` (Express API, server rendering, database in
`backend/db.json`), `shared/` (content schema used by both), `docs/` (architecture, deployment,
admin guide), `Rendil_Partner/` (an older, separate partner platform with its own setup; the partner
program now runs inside this project: `/partners`, `/partner` and Admin → Partner program).
