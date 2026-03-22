# LiveGrid — Task Breakdown Document

**Version:** 1.0  
**Date:** 2026-03-23  
**Status:** Draft

---

## Overview

This document breaks the LiveGrid project into phases, each composed of discrete, independently deliverable tasks. Each task includes an estimated effort, dependencies, and a clear definition of done.

**Total Estimated Effort:** ~14–19 days (solo developer)

---

## Phase Summary

| Phase | Name | Est. Effort | Goal |
|---|---|---|---|
| 0 | Project Setup & Infrastructure | 1–2 days | Repo, tooling, local dev environment |
| 1 | Kafka Event Pipeline | 2–3 days | Score events flowing through Kafka |
| 2 | Redis Leaderboard Store | 2–3 days | Redis Sorted Set as live leaderboard |
| 3 | WebSocket Gateway & Fan-out | 2–3 days | Real-time push to React clients |
| 4 | PostgreSQL Audit Log | 1–2 days | Durable score history |
| 5 | React Frontend | 2–3 days | Live leaderboard UI |
| 6 | Observability | 1–2 days | Prometheus + Grafana dashboards |
| 7 | Kubernetes & Deployment | 1–2 days | K8s manifests, HPA, ingress |
| 8 | Load Testing & Tuning | 1–2 days | k6 tests, p99 < 50ms validation |

---

## Phase 0 — Project Setup & Infrastructure

**Goal:** Working local development environment with all services running.

| # | Task | Est. | Depends On | Definition of Done |
|---|---|---|---|---|
| 0.1 | Initialize monorepo structure | 0.5d | — | `/apps/api`, `/apps/web`, `/infra` folders created |
| 0.2 | Set up NestJS project (`apps/api`) | 0.5d | 0.1 | `npm run start:dev` returns 200 on `/health` |
| 0.3 | Set up React project (`apps/web`) | 0.5d | 0.1 | `npm run dev` shows blank React app |
| 0.4 | Docker Compose: Kafka + Zookeeper | 0.5d | 0.1 | `docker-compose up` starts Kafka broker; `kafka-topics` CLI accessible |
| 0.5 | Docker Compose: Redis | 0.25d | 0.4 | `redis-cli ping` returns `PONG` from container |
| 0.6 | Docker Compose: PostgreSQL | 0.25d | 0.4 | `psql` connects to DB from container |
| 0.7 | Docker Compose: NestJS + React | 0.5d | 0.2, 0.3, 0.4 | Full stack spins up with single `docker-compose up` |
| 0.8 | ESLint, Prettier, tsconfig setup | 0.25d | 0.2 | `npm run lint` passes; strict TypeScript enabled |
| 0.9 | Basic CI pipeline (GitHub Actions) | 0.5d | 0.8 | Lint + build pass on every push |

---

## Phase 1 — Kafka Event Pipeline

**Goal:** Score update events flow from a producer through Kafka to the NestJS consumer.

| # | Task | Est. | Depends On | Definition of Done |
|---|---|---|---|---|
| 1.1 | Create Kafka topic `score-events` | 0.25d | 0.4 | Topic visible via `kafka-topics --list` |
| 1.2 | NestJS: Kafka consumer module setup | 0.5d | 0.2, 1.1 | NestJS connects to Kafka broker on startup; logged confirmation |
| 1.3 | Define `ScoreEvent` DTO & validation | 0.25d | 0.2 | `class-validator` rejects malformed events |
| 1.4 | NestJS: Kafka message handler | 0.5d | 1.2, 1.3 | `@MessagePattern('score-events')` handler logs received messages |
| 1.5 | Score producer script (for testing) | 0.5d | 1.1 | CLI script publishes 100 mock score events to Kafka |
| 1.6 | Dead letter queue for invalid events | 0.5d | 1.4 | Malformed events routed to `score-events-dlq` topic |
| 1.7 | Unit tests: DTO validation | 0.25d | 1.3 | All edge cases covered (missing fields, wrong types) |
| 1.8 | Integration test: Kafka → consumer | 0.5d | 1.4 | Test publishes event; handler receives and logs it correctly |

---

## Phase 2 — Redis Leaderboard Store

**Goal:** Every consumed score event updates the Redis Sorted Set; top-N can be read in microseconds.

| # | Task | Est. | Depends On | Definition of Done |
|---|---|---|---|---|
| 2.1 | NestJS: Redis client module (`ioredis`) | 0.25d | 0.5 | Redis connection established; ping returns `PONG` |
| 2.2 | `LeaderboardService`: `ZADD` on score event | 0.5d | 1.4, 2.1 | Score event triggers `ZADD leaderboard <score> <userId>` |
| 2.3 | `LeaderboardService`: `ZREVRANGE` top-N | 0.25d | 2.2 | Returns ranked array `[{rank, userId, username, score}]` |
| 2.4 | REST endpoint: `GET /leaderboard/live` | 0.5d | 2.3 | Returns JSON top-100 from Redis; Postman verified |
| 2.5 | REST endpoint: `POST /scores` (→ Kafka) | 0.5d | 1.4 | POST body validated; event published to Kafka topic |
| 2.6 | Handle score tie-breaking rule | 0.25d | 2.2 | Ties broken by event timestamp (first to reach score ranks higher) |
| 2.7 | Unit tests: `LeaderboardService` | 0.5d | 2.3 | ZADD, ZREVRANGE logic tested with mocked Redis |
| 2.8 | Integration test: event → Redis read | 0.5d | 2.3 | Publish event → call `GET /leaderboard/live` → verify rank |

---

## Phase 3 — WebSocket Gateway & Fan-out

**Goal:** Every Redis write triggers an immediate WebSocket broadcast to all connected clients.

| # | Task | Est. | Depends On | Definition of Done |
|---|---|---|---|---|
| 3.1 | NestJS: `@WebSocketGateway` setup | 0.5d | 0.2 | WebSocket server starts; `wscat` can connect |
| 3.2 | `leaderboard:subscribe` event handler | 0.25d | 3.1 | Client sends subscribe; server adds to room |
| 3.3 | Fan-out: broadcast on Redis write | 0.75d | 2.2, 3.2 | After `ZADD`, server emits `leaderboard:update` to all subscribers with fresh top-100 |
| 3.4 | Connection pooling & lifecycle management | 0.5d | 3.1 | Disconnects are cleaned up; no memory leaks over long sessions |
| 3.5 | Heartbeat / ping-pong keep-alive | 0.25d | 3.4 | Idle connections stay alive; stale ones are pruned |
| 3.6 | Unit tests: WebSocket gateway | 0.5d | 3.3 | Mock socket client receives broadcast on score update |
| 3.7 | Manual integration test: end-to-end | 0.5d | 3.3 | Post score → Redis updates → browser console shows `leaderboard:update` |

---

## Phase 4 — PostgreSQL Audit Log

**Goal:** Every score event is durably written to PostgreSQL for historical queries.

| # | Task | Est. | Depends On | Definition of Done |
|---|---|---|---|---|
| 4.1 | Design `score_events` table schema | 0.25d | 0.6 | Schema: `id, user_id, username, score, created_at`; indexed on `(user_id, created_at)` |
| 4.2 | Database migration setup (TypeORM) | 0.25d | 0.2, 4.1 | `npm run migration:run` creates table |
| 4.3 | `AuditService`: insert on each event | 0.5d | 1.4, 4.2 | Every Kafka message triggers a PostgreSQL `INSERT` |
| 4.4 | REST endpoint: `GET /leaderboard/history` | 0.5d | 4.3 | Returns paginated score history per user from PostgreSQL |
| 4.5 | Ensure DB is never hit on live reads | 0.25d | 2.4, 4.3 | Profile `GET /leaderboard/live`; zero DB queries in logs |
| 4.6 | Unit tests: `AuditService` | 0.25d | 4.3 | Insert logic tested with mocked TypeORM repository |

---

## Phase 5 — React Frontend

**Goal:** A live-updating leaderboard UI that connects via WebSocket and re-renders on each `leaderboard:update` event.

| # | Task | Est. | Depends On | Definition of Done |
|---|---|---|---|---|
| 5.1 | Design component tree | 0.25d | — | `<App>` → `<Leaderboard>` → `<LeaderboardRow>` sketched |
| 5.2 | WebSocket hook (`useLeaderboard`) | 0.5d | 3.3 | Hook connects, subscribes, returns live ranked array |
| 5.3 | `<Leaderboard>` component | 0.5d | 5.2 | Renders top-100 with rank, username, score |
| 5.4 | Rank change animations | 0.5d | 5.3 | Row slides/highlights on rank change using CSS transitions |
| 5.5 | Connection status indicator | 0.25d | 5.2 | Shows "Connected / Disconnected" badge |
| 5.6 | Reconnection logic | 0.25d | 5.2 | Auto-reconnects with exponential backoff on disconnect |
| 5.7 | Score submission form (dev tool) | 0.5d | 2.5 | Form POSTs to `/scores`; entry appears in live board |
| 5.8 | Responsive layout & styling | 0.5d | 5.3 | Works on desktop and mobile widths |

---

## Phase 6 — Observability

**Goal:** Prometheus metrics exposed; Grafana dashboards show pipeline health in real time.

| # | Task | Est. | Depends On | Definition of Done |
|---|---|---|---|---|
| 6.1 | Add `prom-client` to NestJS | 0.25d | 0.2 | `/metrics` endpoint returns Prometheus text format |
| 6.2 | Instrument: `kafka_consumer_lag` | 0.25d | 1.4, 6.1 | Metric visible in Prometheus UI |
| 6.3 | Instrument: `fanout_latency_ms` (histogram) | 0.25d | 3.3, 6.1 | p50/p95/p99 fan-out latency tracked |
| 6.4 | Instrument: `websocket_connections_active` (gauge) | 0.25d | 3.4, 6.1 | Connection count visible in Prometheus |
| 6.5 | Instrument: `redis_op_duration_ms` | 0.25d | 2.2, 6.1 | ZADD and ZREVRANGE timing tracked |
| 6.6 | Docker Compose: Prometheus scrape config | 0.25d | 0.7, 6.1 | Prometheus successfully scrapes NestJS `/metrics` |
| 6.7 | Docker Compose: Grafana setup | 0.25d | 6.6 | Grafana starts; Prometheus added as data source |
| 6.8 | Grafana dashboard: pipeline health | 0.5d | 6.7 | Dashboard with panels: ingestion lag, fan-out p99, active connections |

---

## Phase 7 — Kubernetes & Deployment

**Goal:** All services deployable to a Kubernetes cluster with autoscaling on the NestJS pods.

| # | Task | Est. | Depends On | Definition of Done |
|---|---|---|---|---|
| 7.1 | Dockerfiles for NestJS & React | 0.5d | 0.7 | `docker build` produces optimized production images |
| 7.2 | K8s: NestJS Deployment + Service | 0.5d | 7.1 | `kubectl apply` starts NestJS pods; service reachable |
| 7.3 | K8s: Kafka StatefulSet (3 brokers) | 0.5d | 0.4 | Kafka cluster healthy; `kubectl get pods` shows `Running` |
| 7.4 | K8s: Redis StatefulSet + PVC | 0.25d | 0.5 | Redis pod running with persistent volume |
| 7.5 | K8s: PostgreSQL StatefulSet + PVC | 0.25d | 0.6 | PostgreSQL pod running; data persists across restarts |
| 7.6 | K8s: Horizontal Pod Autoscaler (NestJS) | 0.5d | 7.2 | HPA scales pods 2→10 based on CPU; verified with load |
| 7.7 | K8s: Ingress + TLS for WebSocket | 0.5d | 7.2 | `wss://` connections routed correctly through ingress controller |
| 7.8 | K8s: Prometheus & Grafana | 0.25d | 6.6, 7.2 | Prometheus scrapes cluster; Grafana dashboards load |
| 7.9 | Kubernetes secrets for env vars | 0.25d | 7.2 | DB creds, Redis URL stored as K8s `Secret`, not env files |

---

## Phase 8 — Load Testing & Tuning

**Goal:** Validate that the system sustains 10,000 concurrent WebSocket connections at p99 < 50ms. Document results.

| # | Task | Est. | Depends On | Definition of Done |
|---|---|---|---|---|
| 8.1 | Write k6 script: WebSocket connection ramp | 0.5d | 3.3 | Script ramps to 10k connections, holds for 5 mins |
| 8.2 | Write k6 script: score event flood | 0.5d | 2.5 | Script publishes 1,000 score events/sec for 2 mins |
| 8.3 | Baseline load test run | 0.5d | 8.1, 8.2 | Results captured; identify bottlenecks |
| 8.4 | Tune: Kafka consumer concurrency | 0.25d | 8.3 | Consumer thread count optimized; lag < 100ms at peak |
| 8.5 | Tune: Redis connection pool size | 0.25d | 8.3 | `ioredis` pool tuned; no connection timeouts under load |
| 8.6 | Tune: WebSocket broadcast batching | 0.5d | 8.3 | If fan-out is bottleneck: batch updates within 50ms window |
| 8.7 | Final load test run & capture results | 0.5d | 8.4, 8.5, 8.6 | p99 < 50ms confirmed; 10k connections sustained; screenshots saved |
| 8.8 | Document results in `LOAD_TEST.md` | 0.25d | 8.7 | k6 output, Grafana screenshots, configuration notes written up |

---

## Dependency Graph (High-Level)

```
Phase 0 (Setup)
    │
    ├──▶ Phase 1 (Kafka)
    │         │
    │         └──▶ Phase 2 (Redis) ──▶ Phase 4 (PostgreSQL)
    │                   │
    │                   └──▶ Phase 3 (WebSocket) ──▶ Phase 5 (React)
    │
    └──▶ Phase 6 (Observability) ──┐
                                   └──▶ Phase 7 (Kubernetes)
                                                │
                                                └──▶ Phase 8 (Load Testing)
```

---

## Milestone Checklist

| Milestone | Phases Complete | Deliverable |
|---|---|---|
| **M1: Local pipeline working** | 0, 1, 2 | Score event → Kafka → Redis → `GET /leaderboard/live` |
| **M2: Real-time push working** | 3, 5 | Browser sees live rank changes without refresh |
| **M3: Full stack complete** | 4, 6 | Audit log writing; Grafana dashboard live |
| **M4: Production-ready** | 7, 8 | K8s deployed; p99 < 50ms confirmed under 10k connections |

---

## Risk Register

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Kafka setup complexity (local) | Medium | High | Use Confluent's Docker image; copy proven `docker-compose.yml` |
| WebSocket fan-out memory leak at scale | Medium | High | Implement connection pool cleanup + heartbeat early (Phase 3.4) |
| Redis data loss on restart | Low | Medium | Enable AOF persistence in Redis config from Phase 0 |
| k6 not reaching 10k connections on single machine | Medium | Medium | Distribute k6 workers or use k6 Cloud for final test |
| PostgreSQL becoming bottleneck | Low | Low | Batch writes or use async queue before DB insert |
