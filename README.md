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

## Performance Targets

| Metric                                 | Target                |
| -------------------------------------- | --------------------- |
| Concurrent WebSocket connections       | 10,000+ sustained     |
| Score-to-client delivery latency (p99) | < 50ms                |
| Kafka consumer lag at peak             | < 500ms               |
| Redis ZADD p99                         | < 5ms                 |
| POST /scores p99 HTTP response         | < 100ms               |
| Live leaderboard DB queries            | **Zero** (Redis-only) |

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

## Documentation

| Document                                                 | Description                                    |
| -------------------------------------------------------- | ---------------------------------------------- |
| [Project Specification](./docs/project-specification.md) | Goals, scope, tech decisions                   |
| [Architecture](./docs/architecture.md)                   | System design, data flows, component breakdown |
| [Task Breakdown](./docs/task-breakdown.md)               | Phased implementation plan                     |
| [API Reference](./docs/api-reference.md)                 | REST endpoints and WebSocket events            |
| [Load Test Results](./docs/LOAD_TEST.md)                 | k6 results and performance analysis            |
| [ADR](./docs/ADR.md)                                     | Architecture Decision Records                  |
| [Contributing](./docs/CONTRIBUTING.md)                   | Dev workflow and contribution guide            |

---

## Key Features

### Phase 0-2: Core Infrastructure

- Monorepo with NestJS API and React Web
- Docker Compose for local development
- Kafka event pipeline with DLQ support
- Redis Sorted Set for O(log N) leaderboard operations

### Phase 3: Real-time Updates

- WebSocket gateway with Socket.IO
- Pub/sub fan-out for instant client updates
- Connection pooling and heartbeat keep-alive

### Phase 4: Persistence

- PostgreSQL audit log for score history
- REST endpoints for leaderboard history queries
- Zero DB queries on live reads

### Phase 5: Frontend

- React with Vite
- Tailwind CSS for modern styling
- React Router for navigation
- Real-time leaderboard with rank change animations

### Phase 6: Observability

- Prometheus metrics endpoint (`/metrics`)
- Custom metrics: kafka_consumer_lag, fanout_latency, websocket_connections, redis_op_duration
- Grafana dashboard with pipeline health panels

### Phase 7: Kubernetes

- StatefulSets for Kafka, Redis, PostgreSQL
- Deployments with HPA for API and Web
- Ingress with WebSocket support
- Prometheus and Grafana in monitoring namespace

### Phase 8: Load Testing

- k6 WebSocket ramp test (10k connections)
- k6 score flood test (1000 req/s)
- Tunable configuration via environment variables

---

## Tuning Configuration

### Environment Variables

| Variable                     | Default | Description                   |
| ---------------------------- | ------- | ----------------------------- |
| `KAFKA_CONSUMER_CONCURRENCY` | 1       | Parallel Kafka partitions     |
| `KAFKA_SESSION_TIMEOUT`      | 30000   | Consumer session timeout (ms) |
| `REDIS_MAX_CONNECTIONS`      | 50      | Redis connection pool         |
| `REDIS_COMMAND_TIMEOUT`      | 5000    | Redis command timeout (ms)    |
| `FANOUT_BATCH_WINDOW_MS`     | 50      | WebSocket batch window (ms)   |

---

## Key Design Decisions

| Decision          | Chosen               | Why                                     |
| ----------------- | -------------------- | --------------------------------------- |
| Leaderboard store | Redis Sorted Sets    | O(log N) reads/writes at scale          |
| Event delivery    | Kafka                | Decoupling, replay, backpressure        |
| Client updates    | WebSockets           | 60× less overhead than polling          |
| Consistency       | Near-realtime (1–2s) | 10× infra cost saved, zero user impact  |
| Frontend styling  | Tailwind CSS         | Utility-first, responsive, maintainable |

---

## License

MIT
