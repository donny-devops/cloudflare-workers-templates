# Cloudflare Workflows Starter Template

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/donny-devops/cloudflare-workers-templates)

<!-- dash-content-start -->

A real-time, interactive demonstration of [Cloudflare Workflows](https://developers.cloudflare.com/workflows) with live updates via WebSockets and Durable Objects. This template also includes an operability layer: health checks, HMAC-signed webhooks, mailhooks, secret scanning, and MCP tools for agents.

<!-- dash-content-end -->

![Cloudflare Workflows Starter Template](https://imagedelivery.net/wSMYJvS3Xw-n339CbDyDIA/4380d39a-b907-437c-e784-500fcc10cb00/preview)

## Getting Started

### Prerequisites

- Node.js `>=20.19.0` (see `package.json` `engines`)
- A [Cloudflare account](https://dash.cloudflare.com/sign-up) for deploy

### Installation

```bash
npm install
cp .dev.vars.example .dev.vars
```

### Development

```bash
npm run dev
```

Visit `http://localhost:5173` to see the interactive demo. The header pill reports `/health` and `/api/status`.

### Quality gates

```bash
npm run lint
npm test
npm run build
```

### Test and lint

```bash
npm test
npm run lint
npx tsc --noEmit
```

### Deployment

```bash
npx wrangler secret put WEBHOOK_SECRET
npx wrangler secret put MAILHOOK_TOKEN
npm run deploy
```

`npm run deploy` runs `npm run build` (`tsc -b && vite build`) and then `wrangler deploy`. `npm run check` runs `tsc` and `wrangler deploy --dry-run`.

## Operability APIs

| Route | Auth | Purpose |
| --- | --- | --- |
| `GET /health` | none | Liveness and binding checks |
| `GET /api/status` | none | Version, binding presence, redacted inbox stats |
| `GET /api/events` | none | Recent webhook/mailhook metadata (redacted) |
| `POST /api/scan` | none | Scan text for credential patterns; raw input is not stored |
| `POST /webhooks/:source` | HMAC-SHA256 | Signed webhook ingest |
| `POST /mailhooks` | Bearer `MAILHOOK_TOKEN` | HTTP mailhook ingest |
| `POST /mcp` | none | MCP JSON-RPC for agents |
| `GET /.well-known/mcp.json` | none | MCP discovery document |

Webhook signatures may be sent as `X-Webhook-Signature` or GitHub's `X-Hub-Signature-256`:

```bash
BODY='{"ok":true}'
SIG=$(printf '%s' "$BODY" | openssl dgst -sha256 -hmac "$WEBHOOK_SECRET" | awk '{print $2}')
curl -sS -X POST "http://localhost:5173/webhooks/github" \
  -H "content-type: application/json" \
  -H "X-Webhook-Signature: sha256=${SIG}" \
  --data "$BODY"
```

Inbound HTTP mailhooks are accepted at `POST /mailhooks` with a bearer token. Email Routing is an optional follow-up and is not part of this production worker.

The inbox reuses the existing `WorkflowStatusDO` sqlite class (`idFromName("global")`) as the event database. It stores metadata and redacted previews only. Matching credential patterns are counted, never persisted in raw form.

## MCP tools

`POST /mcp` implements JSON-RPC 2.0:

- `status_check`
- `scan_secrets`
- `list_inbox`
- `start_workflow`

Copy `.cursor/mcp.json.example` to `.cursor/mcp.json` for local Cursor, or see [`AGENTS.md`](AGENTS.md) for subagent roles.

## Security

See [`SECURITY.md`](SECURITY.md). CI runs lint/tests, Gitleaks, npm audit, and dependency review on pull requests.

## Worker HTTP routes

Handled in `worker/index.ts`. These routes are **unauthenticated**:

| Method | Path | Behavior |
| --- | --- | --- |
| `POST` | `/api/workflow/start` | `env.MY_WORKFLOW.create({ params: { timestamp } })` |
| `GET` | `/api/workflow/status/:id` | `instance.status()`; `404` if the instance is missing |
| `POST` | `/api/workflow/event/:id` | JSON approval payload → `sendEvent({ type: "user-approval" })` |
| `GET` | `/ws?instanceId=` | WebSocket upgrade via Durable Object `WORKFLOW_STATUS` |
| `GET` | `/health` | `{ status: "healthy", service: "cloudflare-workers-templates", timestamp }` |

Unknown paths return `{ error: "Not Found" }` with status `404`. Wrong methods return `405` with `Allow`.

## Scheduled trigger

`wrangler.jsonc` sets `triggers.crons` to `0 0 * * *` (daily 00:00 UTC). The Worker `scheduled()` handler starts a new workflow instance with `{ timestamp: Date.now() }`. That is an example stub; once deployed it will create a workflow every day.

## Docker (GHCR)

- Multi-stage `Dockerfile` uses **`node:20-slim`** (Debian/glibc). Alpine/musl breaks `workerd` and `sharp`.
- Build stage installs `python3`, `make`, and `g++` for native modules; production copies `node_modules` from the build stage (no second `npm ci`).
- The image listens on **8787** on all interfaces via `npx wrangler dev --ip 0.0.0.0 --port 8787` as `appuser`, with a `HEALTHCHECK` on `/health`.
- Run it locally: `docker build -t cf-workers-template . && docker run --rm -p 8787:8787 cf-workers-template`, then `curl http://localhost:8787/health`.
- `.github/workflows/docker-publish.yml` builds on `v*` tag pushes and `workflow_dispatch`, then pushes to `ghcr.io/<owner>/cloudflare-workers-templates` (artifact attestation on public repos). Tags that release-please creates with `GITHUB_TOKEN` do not start other workflows, so publish a release image by running the workflow manually (`workflow_dispatch`) on the release tag.

## Releases

Pushing to `main` runs [release-please](https://github.com/googleapis/release-please) (`release-type: node`). The starting version is `0.1.0` in `package.json` and `.release-please-manifest.json`. Conventional Commits drive the changelog and GitHub releases.

## Demo notes

This starter is a learning demo, not a production control plane:

- Workflow start, status, event, WebSocket, and health routes are unauthenticated.
- Treat instance IDs as capabilities; do not expose the Worker publicly without auth.
- Approval timeouts and other workflow failures now surface as an error state in the UI so you can start again.
- The daily cron creates workflow instances with no extra auth or rate limit.

## Learn More

- [Cloudflare Workflows Documentation](https://developers.cloudflare.com/workflows)
- [Durable Objects Documentation](https://developers.cloudflare.com/durable-objects)
- [Workers Documentation](https://developers.cloudflare.com/workers)
