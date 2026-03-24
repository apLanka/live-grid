# LiveGrid — Distributed Live Scoreboard Engine

<p align="center">
  <img src="./docs/screenshot.png" alt="LiveGrid Dashboard" width="800" />
</p>

> **"What happens when 80,000 users refresh the same leaderboard at the same time?"**

LiveGrid is a production-grade, distributed real-time leaderboard engine that solves the **thundering herd problem** at scale — sustained 10,000+ concurrent WebSocket connections with p99 score-to-client latency under 50ms.

---

## Architecture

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

| Layer                  | Technology                  |
| ---------------------- | --------------------------- |
| API & Consumer         | NestJS (TypeScript)         |
| Event Bus              | Apache Kafka                |
| Live Leaderboard Store | Redis Sorted Sets           |
| Persistent Store       | PostgreSQL                  |
| Client                 | React + Vite + Tailwind CSS |
| Containerization       | Docker / Docker Compose     |
| Orchestration          | Kubernetes                  |
| Observability          | Prometheus + Grafana        |
| Load Testing           | k6                          |

---

## Performance

| Metric                                 | Target                |
| -------------------------------------- | --------------------- |
| Concurrent WebSocket connections       | 10,000+ sustained     |
| Score-to-client delivery latency (p99) | < 50ms                |
| Kafka consumer lag at peak             | < 500ms               |
| Redis ZADD p99                         | < 5ms                 |
| POST /scores p99 HTTP response         | < 100ms               |
| Live leaderboard DB queries            | **Zero** (Redis-only) |

---

## Quick Start

### Prerequisites

- Docker & Docker Compose
- Node.js 20+
- npm 9+

### Run Locally

```bash
# Clone the repository
git clone https://github.com/your-username/live-grid.git
cd live-grid

# Copy environment variables
cp .env.example .env

# Start all services (Kafka, Redis, PostgreSQL, Prometheus, Grafana)
docker-compose up -d

# Install dependencies
npm install

# Start the API
npm run dev --workspace=apps/api

# Start the web app
npm run dev --workspace=apps/web
```

### Services

| Service    | URL                                 |
| ---------- | ----------------------------------- |
| API        | http://localhost:3000               |
| Web App    | http://localhost:5173               |
| Prometheus | http://localhost:9090               |
| Grafana    | http://localhost:3001 (admin/admin) |

### Produce Test Scores

```bash
npx ts-node scripts/produce-scores.ts
```

---

## Project Structure

```
live-grid/
├── apps/
│   ├── api/          # NestJS backend (Kafka consumer, WebSocket gateway, REST API)
│   └── web/          # React frontend (live leaderboard UI with Tailwind CSS)
├── infra/
│   ├── k8s/          # Kubernetes manifests (Deployments, StatefulSets, HPA, Ingress)
│   ├── prometheus/   # Prometheus scrape config
│   └── grafana/      # Grafana dashboards and provisioning
├── scripts/          # Developer utilities (score producer)
├── load-tests/       # k6 load testing scripts
└── docs/             # Project documentation
```

---

## Key Features

- **Real-time WebSocket updates** — Instant score broadcasts to all connected clients via Socket.IO
- **Redis Sorted Sets** — O(log N) leaderboard operations at any scale
- **Event-driven architecture** — Decoupled score ingestion via Apache Kafka
- **Zero DB on live reads** — Leaderboard served entirely from Redis
- **Fan-out broadcasting** — Efficient WebSocket message distribution
- **Persistent audit log** — PostgreSQL storage for score history
- **Kubernetes-ready** — StatefulSets, HPA, and Ingress configurations
- **Observability** — Prometheus metrics and Grafana dashboards
- **Load tested** — k6 scripts for WebSocket and HTTP stress testing

---

## Environment Variables

| Variable                     | Default | Description                   |
| ---------------------------- | ------- | ----------------------------- |
| `KAFKA_CONSUMER_CONCURRENCY` | 1       | Parallel Kafka partitions     |
| `KAFKA_SESSION_TIMEOUT`      | 30000   | Consumer session timeout (ms) |
| `REDIS_MAX_CONNECTIONS`      | 50      | Redis connection pool         |
| `REDIS_COMMAND_TIMEOUT`      | 5000    | Redis command timeout (ms)    |
| `FANOUT_BATCH_WINDOW_MS`     | 50      | WebSocket batch window (ms)   |

---

## API Reference

| Endpoint                   | Method | Description             |
| -------------------------- | ------ | ----------------------- |
| `/api/scores`              | POST   | Submit a new score      |
| `/api/leaderboard/live`    | GET    | Get current leaderboard |
| `/api/leaderboard/history` | GET    | Get score history       |
| `/metrics`                 | GET    | Prometheus metrics      |
| WebSocket `/leaderboard`   | WS     | Real-time updates       |

---

## License

MIT
