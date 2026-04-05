# Personal Portfolio (Complete Workflow Setup)

This repository now includes frontend, backend, local database support, testing, linting, CI/CD workflows, and deployment templates.

## Tech Stack

- Frontend: HTML5, CSS3, Vanilla JavaScript
- Backend: Node.js, Express
- Database: PostgreSQL (`DATABASE_URL`), with JSON fallback for quick local use
- Quality: ESLint, Jest, Supertest
- DevOps: Docker, GitHub Actions (CI + deploy workflows), Render template, FTP deploy workflow

## Project Structure

```text
portfolio/
  .github/workflows/
    ci.yml
    deploy-render.yml
    deploy-ftp.yml
  assets/
  data/
    projects.json
    messages.json
  tests/
    api.test.js
  admin.css
  admin.html
  admin.js
  db.js
  docker-compose.yml
  Dockerfile
  index.html
  script.js
  server.js
  styles.css
  render.yaml
  Procfile
  package.json
```

## API Endpoints

- `GET /api/projects`
- `POST /api/contact`
- `GET /api/messages`

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Copy environment file:

```bash
# Windows (PowerShell)
Copy-Item .env.example .env
# macOS/Linux
cp .env.example .env
```

3. Start PostgreSQL locally (optional but recommended):

```bash
docker compose up -d
```

4. Set `DATABASE_URL` in `.env`:

```text
DATABASE_URL=postgres://portfolio_user:portfolio_password@localhost:5432/portfolio_db
ADMIN_USERNAME=admin
ADMIN_PASSWORD=change-me
NODE_ENV=development
```

5. Start app:

```bash
npm start
```

6. Open:
- Portfolio: `http://localhost:3000`
- Admin: `http://localhost:3000/admin.html`

If `DATABASE_URL` is empty, the app runs with JSON files in `data/`.
Set stronger admin credentials before production deployment.
Contact form is rate-limited in production-friendly defaults.

## Testing and Linting

```bash
npm run lint
npm test
```

## CI/CD (GitHub Actions)

- `CI` workflow runs lint + tests on push/PR.
- `Deploy to Render` triggers deployment on push to `main` (requires secret).
- `Deploy Static Assets via FTP` can be run manually (requires FTP secrets).

Required GitHub secrets:
- `RENDER_DEPLOY_HOOK_URL` for Render deploy hook
- `FTP_SERVER`, `FTP_USERNAME`, `FTP_PASSWORD` for FTP deploy workflow

## Hosting + Domain + DNS Checklist

1. Create hosting service (Render/Railway/VPS).
2. Add environment variables (`DATABASE_URL`, `PORT` optional).
3. Connect GitHub repo and enable auto deploy.
4. Add your custom domain in hosting dashboard.
5. Update DNS records at your domain provider:
   - `A` or `CNAME` to your hosting target.
6. Wait for DNS propagation and SSL certificate provisioning.

## FTP Flow (Optional)

If your provider uses FTP uploads:
1. Add FTP secrets in GitHub repository settings.
2. Run `Deploy Static Assets via FTP` workflow manually.
3. Verify files on hosting panel.
