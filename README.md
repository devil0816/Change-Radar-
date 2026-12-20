# Change Radar

External change intelligence for small Shopify merchants shipping physical goods.

- **Marketing site:** `https://changeradar.online`
- **Web app:** `https://app.changeradar.online`

## Local Development

Requires **Node.js 24+** (uses built-in `node:sqlite`).

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. In non-production mode (`ENABLE_DEMO_MODE` unset), demo merchant (`demo@merchant.test`) and operator (`operator@changeradar.test`) workspaces are available from `/login`.

## Tests & Build

```bash
npm test
npm run lint
npm run build
```

## Production Deployment (Railway / Render / Fly.io)

Because Change Radar stores state in SQLite (`data/change-radar.db`), deploy to a host with a **persistent disk/volume** (do not deploy as-is to ephemeral serverless filesystems).

1. Push repository to GitHub.
2. Create a Node 24+ web service:
   - **Build command:** `npm run build`
   - **Start command:** `npm run start`
   - **Health check path:** `/api/health`
3. Mount a persistent volume (e.g. `/app/data`) and set `DATA_DIR=/app/data`.
4. Attach both `changeradar.online` and `app.changeradar.online` in **Settings → Networking** (or point `NEXT_PUBLIC_SITE_URL=https://changeradar.online` and `NEXT_PUBLIC_APP_URL=https://app.changeradar.online`).
5. Set environment variables from `.env.example` (`ENABLE_DEMO_MODE=false`, `OPERATOR_EMAIL`, `OPERATOR_PASSWORD`, `RESEND_API_KEY`, `EMAIL_FROM`, `CRON_SECRET`).
6. Schedule HTTP `POST` calls with `Authorization: Bearer <CRON_SECRET>`:
   - Every 4 hours: `/api/cron/check-sources`
   - Weekly (e.g. Tuesday morning): `/api/cron/send-digests`
