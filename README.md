# LiveGrid — Distributed Live Scoreboard Engine

> **"What happens when 80,000 users refresh the same leaderboard at the same time?"**

LiveGrid is a production-grade, distributed real-time leaderboard engine that solves the **thundering herd problem** at scale — sustained 10,000+ concurrent WebSocket connections with p99 score-to-client latency under 50ms.

---

## Architecture at a Glance

```
Score Events → Kafka Topic → NestJS Consumer → Redis Sorted Set
                                                      ↓
                                          WebSocket Broadcast (fan-out)
                                                      ↓
                                          Connected React Clients
                                                      ↓
                                      PostgreSQL (persistent audit log)
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| API & Consumer | NestJS (TypeScript) |
| Event Bus | Apache Kafka |
| Live Leaderboard Store | Redis Sorted Sets |
| Persistent Store | PostgreSQL |
| Client | React + Vite (TypeScript) |
| Containerization | Docker / Docker Compose |
| Orchestration | Kubernetes |
| Observability | Prometheus + Grafana |
| Load Testing | k6 |

---

## Performance

| Metric | Result |
|---|---|
| Concurrent WebSocket connections | 10,000+ sustained |
| Score-to-client delivery latency (p99) | < 50ms |
| Live leaderboard DB queries | **Zero** (Redis-only) |

---

## Getting Started

### Prerequisites

- Docker & Docker Compose
- Node.js 20+
- npm 9+

### Local Development

```bash
# Clone the repository
git clone https://github.com/your-username/live-grid.git
cd live-grid

# Copy environment variables
cp .env.example .env

# Start all services
docker-compose up -d

# Install dependencies
npm install

# Start the API
npm run dev --workspace=apps/api

# Start the web app
npm run dev --workspace=apps/web
```

The API will be available at `http://localhost:3000`  
The web app will be available at `http://localhost:5173`  
Grafana dashboards at `http://localhost:3001`

### Produce Test Score Events

```bash
npx ts-node scripts/produce-scores.ts
```

---

## Project Structure

```
live-grid/
├── apps/
│   ├── api/          # NestJS backend (Kafka consumer, WebSocket gateway, REST API)
│   └── web/          # React frontend (live leaderboard UI)
├── infra/
│   ├── k8s/          # Kubernetes manifests
│   └── grafana/      # Grafana dashboard configs
├── scripts/          # Developer utilities (score producer, seed data)
├── load-tests/       # k6 load testing scripts
└── docs/             # Project documentation
```

---

## Documentation

| Document | Description |
|---|---|
| [Project Specification](./docs/project-specification.md) | Goals, scope, tech decisions |
| [Architecture](./docs/architecture.md) | System design, data flows, component breakdown |
| [Task Breakdown](./docs/task-breakdown.md) | Phased implementation plan |
| [API Reference](./docs/api-reference.md) | REST endpoints and WebSocket events |
| [Load Test Results](./docs/LOAD_TEST.md) | k6 results and performance analysis |
| [ADR](./docs/ADR.md) | Architecture Decision Records |
| [Contributing](./docs/CONTRIBUTING.md) | Dev workflow and contribution guide |

---

## Key Design Decisions

| Decision | Chosen | Why |
|---|---|---|
| Leaderboard store | Redis Sorted Sets | O(log N) reads/writes at scale |
| Event delivery | Kafka | Decoupling, replay, backpressure |
| Client updates | WebSockets | 60× less overhead than polling |
| Consistency | Near-realtime (1–2s) | 10× infra cost saved, zero user impact |

---

## License

MIT
