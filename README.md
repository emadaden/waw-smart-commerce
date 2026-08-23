# WAW Smart Commerce

Saudi B2B smart commerce foundation.

## Current release

**v2.3 — Saudi Payment Provider Adapter + Local Preview Foundation**

## Structure

- `apps/api` — NestJS API + Prisma
- `apps/web` — Next.js storefront/admin web app
- `infra` — local PostgreSQL and Redis
- `database` — SQL schema reference
- `docs` — implementation and release notes

## Development

```bash
npm install
npm run prisma:generate
npm run dev:api
npm run dev:web
```

For the local database/Redis stack:

```bash
npm run local:up
```

See `LOCAL_PREVIEW.md` and `PROJECT_STATE.md` for the current workflow and acceptance target.
