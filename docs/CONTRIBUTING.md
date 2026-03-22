# LiveGrid — Contributing Guide

---

## Prerequisites

- Node.js 20+
- Docker & Docker Compose
- npm 9+

---

## Local Setup

```bash
# 1. Clone the repo
git clone https://github.com/your-username/live-grid.git
cd live-grid

# 2. Copy environment variables
cp .env.example .env

# 3. Start supporting infrastructure (Kafka, Redis, PostgreSQL)
npm run infrastructure:up

# 4. Install all workspace dependencies
npm install

# 5. Start the API (hot-reload)
npm run dev:api

# 6. Start the web app (hot-reload)
npm run dev:web
```

To start everything including Prometheus and Grafana:

```bash
npm run stack:up
```

---

## Branch Strategy

| Branch | Purpose |
|---|---|
| `main` | Production-ready, protected. PRs only. |
| `develop` | Integration branch. Merge feature branches here first. |
| `feature/<name>` | New features |
| `fix/<name>` | Bug fixes |
| `chore/<name>` | Tooling, docs, refactors |

---

## Commit Messages

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(scope): <short description>

Examples:
feat(leaderboard): add ZADD GT flag to prevent score rollback
fix(kafka): handle malformed event payload without crashing
chore(docker): update Kafka image to 7.5.0
docs(adr): add ADR-005 for read/write separation
test(websocket): add unit tests for broadcast fan-out
```

---

## Running Tests

```bash
# Unit tests (API)
npm run test:api

# Unit tests with coverage
cd apps/api && npm run test:cov

# End-to-end tests (requires infrastructure running)
npm run test:e2e
```

---

## Code Style

- **Formatter:** Prettier (auto-applied on save if using VS Code)
- **Linter:** ESLint with `@typescript-eslint`
- Run before committing: `npm run lint`

---

## Running a Load Test

```bash
# Ensure the full stack is running
npm run stack:up

# Produce mock score events
npm run produce

# Run the WebSocket ramp test
k6 run load-tests/websocket-ramp.js
```

See [`LOAD_TEST.md`](./LOAD_TEST.md) for full instructions.

---

## PR Checklist

Before opening a pull request:

- [ ] `npm run lint` passes
- [ ] New unit tests added for changed logic
- [ ] `npm run test:api` passes
- [ ] No secrets or `.env` files committed
- [ ] PR description explains **what** changed and **why**
