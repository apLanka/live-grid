# LiveGrid — Folder Structure

> Industry-standard monorepo layout for a NestJS + React + Kafka + Redis + PostgreSQL project.

---

```
live-grid/
│
├── apps/
│   │
│   ├── api/                                    # NestJS Backend (Kafka consumer, WebSocket gateway, REST API)
│   │   ├── src/
│   │   │   ├── main.ts                         # App bootstrap, port binding, global pipes
│   │   │   ├── app.module.ts                   # Root module — imports all feature modules
│   │   │   │
│   │   │   ├── config/
│   │   │   │   ├── configuration.ts            # Typed env var factory (Kafka, Redis, DB, WS)
│   │   │   │   └── data-source.ts              # TypeORM DataSource for CLI migrations
│   │   │   │
│   │   │   ├── common/
│   │   │   │   ├── dto/
│   │   │   │   │   └── score-event.dto.ts      # Shared DTO with class-validator decorators
│   │   │   │   ├── filters/
│   │   │   │   │   └── http-exception.filter.ts# Global HTTP error handler
│   │   │   │   └── interceptors/
│   │   │   │       └── logging.interceptor.ts  # Request/response logging
│   │   │   │
│   │   │   └── modules/
│   │   │       │
│   │   │       ├── kafka/
│   │   │       │   ├── kafka.module.ts         # Kafka ClientsModule registration
│   │   │       │   └── kafka.consumer.ts       # @MessagePattern handler — validate → Redis → audit → broadcast
│   │   │       │
│   │   │       ├── leaderboard/
│   │   │       │   ├── leaderboard.module.ts
│   │   │       │   ├── leaderboard.service.ts  # Redis ZADD / ZREVRANGE operations
│   │   │       │   └── leaderboard.controller.ts # GET /leaderboard/live, POST /scores
│   │   │       │
│   │   │       ├── websocket/
│   │   │       │   ├── websocket.module.ts
│   │   │       │   └── websocket.gateway.ts    # Socket.IO gateway — connection pool, fan-out broadcast
│   │   │       │
│   │   │       ├── audit/
│   │   │       │   ├── audit.module.ts
│   │   │       │   ├── audit.service.ts        # PostgreSQL INSERT for every score event
│   │   │       │   └── entities/
│   │   │       │       └── score-event.entity.ts # TypeORM entity (score_events table)
│   │   │       │
│   │   │       └── metrics/
│   │   │           ├── metrics.module.ts
│   │   │           └── metrics.service.ts      # prom-client counters, histograms, gauges
│   │   │
│   │   ├── test/
│   │   │   ├── leaderboard.service.spec.ts     # Unit: Redis ZADD/ZREVRANGE logic
│   │   │   ├── websocket.gateway.spec.ts       # Unit: broadcast on score update
│   │   │   ├── audit.service.spec.ts           # Unit: PostgreSQL insert
│   │   │   └── app.e2e-spec.ts                 # E2E: full pipeline (Kafka → Redis → WS)
│   │   │
│   │   ├── Dockerfile                          # Multi-stage: development / build / production
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   └── web/                                    # React Frontend (Vite + TypeScript)
│       ├── src/
│       │   ├── main.tsx                        # React 18 entry point
│       │   ├── App.tsx                         # Root component + routing
│       │   │
│       │   ├── types/
│       │   │   └── index.ts                    # Shared TypeScript types (LeaderboardEntry, WsEvent)
│       │   │
│       │   ├── services/
│       │   │   └── websocket.service.ts        # Socket.IO client singleton + reconnect logic
│       │   │
│       │   ├── hooks/
│       │   │   └── useLeaderboard.ts           # Custom hook: WS subscription → ranked state
│       │   │
│       │   ├── components/
│       │   │   ├── Leaderboard.tsx             # Top-level leaderboard list component
│       │   │   ├── LeaderboardRow.tsx          # Single rank row with animation on change
│       │   │   └── ConnectionStatus.tsx        # Connected / Disconnected badge
│       │   │
│       │   └── pages/
│       │       └── Home.tsx                    # Main page — leaderboard + score submit form
│       │
│       ├── public/
│       ├── Dockerfile                          # Multi-stage: development / production (nginx)
│       ├── vite.config.ts
│       └── package.json
│
├── infra/
│   │
│   ├── k8s/                                    # Kubernetes manifests
│   │   ├── api/
│   │   │   ├── deployment.yaml                 # NestJS Deployment (2 replicas default)
│   │   │   ├── service.yaml                    # ClusterIP Service
│   │   │   └── hpa.yaml                        # HorizontalPodAutoscaler (2–10 pods, CPU 60%)
│   │   │
│   │   ├── web/
│   │   │   ├── deployment.yaml                 # React (nginx) Deployment
│   │   │   └── service.yaml
│   │   │
│   │   ├── kafka/
│   │   │   ├── statefulset.yaml                # 3-broker Kafka cluster
│   │   │   └── service.yaml
│   │   │
│   │   ├── redis/
│   │   │   ├── statefulset.yaml                # Redis with AOF persistence + PVC
│   │   │   └── service.yaml
│   │   │
│   │   ├── postgres/
│   │   │   ├── statefulset.yaml                # PostgreSQL with PVC
│   │   │   └── service.yaml
│   │   │
│   │   ├── monitoring/
│   │   │   ├── prometheus-config.yaml          # Scrape config
│   │   │   └── grafana-deployment.yaml
│   │   │
│   │   └── ingress.yaml                        # NGINX Ingress — routes /api, /ws, /
│   │
│   ├── prometheus/
│   │   └── prometheus.yml                      # Prometheus scrape targets
│   │
│   └── grafana/
│       ├── provisioning/
│       │   ├── datasources/
│       │   │   └── prometheus.yml              # Auto-configure Prometheus data source
│       │   └── dashboards/
│       │       └── dashboard.yml               # Dashboard provisioning config
│       └── dashboards/
│           └── livegrid.json                   # LiveGrid pipeline health dashboard
│
├── scripts/
│   ├── produce-scores.ts                       # CLI script: publishes N mock score events to Kafka
│   └── seed-leaderboard.ts                     # Seed Redis with 100 fake users for local dev
│
├── load-tests/
│   ├── websocket-ramp.js                       # k6: ramp to 10k WS connections, hold 5 min
│   ├── score-flood.js                          # k6: 1,000 POST /scores per second for 2 min
│   └── results/                                # (gitignored) k6 output and Grafana screenshots
│
├── docs/
│   ├── project-specification.md                # Goals, scope, stack, API surface
│   ├── architecture.md                         # System design, data flows, component breakdown
│   ├── task-breakdown.md                       # Phased implementation plan with estimates
│   ├── folder-structure.md                     # This file
│   ├── api-reference.md                        # REST endpoints and WebSocket events
│   ├── LOAD_TEST.md                            # k6 results and performance analysis
│   ├── ADR.md                                  # Architecture Decision Records
│   └── CONTRIBUTING.md                         # Dev workflow and contribution guide
│
├── .github/
│   └── workflows/
│       ├── ci.yml                              # Lint, build, unit tests on every push/PR
│       └── release.yml                         # Docker image build + push on tag
│
├── .env.example                                # All env vars with safe defaults
├── .gitignore
├── docker-compose.yml                          # Full local stack (all 8 services)
├── package.json                                # npm workspaces root
└── README.md                                   # Project overview, setup, benchmark results
```

---

## Module Responsibilities Summary

| Module | Location | Responsibility |
|---|---|---|
| `KafkaModule` | `api/modules/kafka` | Connect to Kafka broker; deserialize and validate score events |
| `LeaderboardModule` | `api/modules/leaderboard` | Redis ZADD writes, ZREVRANGE reads, REST endpoints |
| `WebSocketModule` | `api/modules/websocket` | Socket.IO gateway, connection pooling, fan-out broadcast |
| `AuditModule` | `api/modules/audit` | PostgreSQL INSERT for every score event (audit trail) |
| `MetricsModule` | `api/modules/metrics` | prom-client gauges, histograms; `/metrics` endpoint |
| `useLeaderboard` | `web/hooks` | WebSocket subscription hook; returns reactive ranked array |
| `websocket.service` | `web/services` | Socket.IO client with reconnect and exponential backoff |

---

## Key File Relationships

```
kafka.consumer.ts
    ├── calls → leaderboard.service.ts   (ZADD to Redis)
    ├── calls → audit.service.ts         (INSERT to PostgreSQL)
    └── calls → websocket.gateway.ts     (broadcast to clients)

leaderboard.controller.ts
    ├── calls → leaderboard.service.ts   (ZREVRANGE live read)
    └── emits → kafka client             (POST /scores → topic)

useLeaderboard.ts (React hook)
    ├── uses  → websocket.service.ts     (Socket.IO client)
    └── feeds → Leaderboard.tsx          (renders ranked list)
```
