# WAW Local Preview

## What you will see
- Customer storefront: http://localhost:3000
- Customer login / registration
- Products, cart and checkout
- My Orders + order timeline
- Payment screen (local mock provider)
- Admin dashboard
- Admin orders and customer approval

## Requirements
- Node.js 20+
- npm
- Docker Desktop

## Start

```bash
./run-local.sh
```

Then open:

`http://localhost:3000`

The site is local-only by default. It is not published to the internet.

API:
`http://localhost:4000/api/v1/health`

## Stop

Press `Ctrl+C`, then:

```bash
docker compose -f infra/docker-compose.yml down
```

## Important
The local payment provider is a safe development adapter. It does not charge real money. A Saudi payment gateway must be connected before production.
