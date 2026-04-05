# Deployment Checklist

This guide covers the remaining operational steps outside code.

## 1) GitHub Repository

1. Push this project to GitHub.
2. Confirm Actions are enabled.
3. Verify `CI` workflow is green.

## 2) Database (PostgreSQL)

1. Create PostgreSQL database in your hosting provider.
2. Copy the connection string.
3. Set `DATABASE_URL` in hosting environment variables.

## 3) Hosting (Render Example)

1. Create a new Web Service.
2. Connect your GitHub repo.
3. Build command: `npm install`
4. Start command: `npm start`
5. Add env var: `DATABASE_URL=<your-connection-string>`
6. Deploy and verify:
   - `GET /api/health` returns `{ ok: true, ... }`

## 4) Domain and DNS

1. Buy/add domain in provider dashboard (Namecheap, GoDaddy, etc.).
2. In hosting dashboard, add custom domain.
3. In DNS panel:
   - Add `CNAME` for `www` pointing to provider target.
   - Add `A` record for root (`@`) if provider requires it.
4. Wait for SSL to issue and DNS to propagate.
5. Test both:
   - `https://yourdomain.com`
   - `https://www.yourdomain.com`

## 5) FTP (Optional Legacy Flow)

Use this only if your hosting requires FTP upload.

1. Add repository secrets:
   - `FTP_SERVER`
   - `FTP_USERNAME`
   - `FTP_PASSWORD`
2. Run GitHub Action: `Deploy Static Assets via FTP`.
3. Verify uploaded files in hosting file manager.

## 6) Final Validation

1. Open home page and admin page.
2. Submit a contact form message.
3. Confirm message appears in admin dashboard.
4. Confirm CI passes on a new commit.
