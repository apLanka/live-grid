# LiveGrid — Project Specification Document

**Version:** 1.0  
**Date:** 2026-03-23  
**Status:** Draft

---

## 1. Overview

LiveGrid is a **distributed, real-time leaderboard engine** designed to handle massive coordinated read pressure — the "thundering herd" problem where tens of thousands of users simultaneously refresh a shared ranking view after a score update.

The system targets applications with ranked user data: gaming platforms, fantasy sports, trading leaderboards, hackathon dashboards, and any competitive context where rankings are mission-critical to the user experience.

---

## 2. Problem Statement

Any application with player/user rankings faces a common scaling bottleneck: **coordinated read pressure under write events**. When a game ends or a score updates, every connected user refreshes simultaneously. A naive `SQL ORDER BY score LIMIT 100` query collapses under this load.

The two common failure modes are:

| Failure Mode | Description | Impact |
|---|---|---|
| Over-caching | Caching leaderboard aggressively | Users see stale, incorrect rankings |
| No caching | Querying the DB on every read | Database overload and cascading failures |

LiveGrid eliminates both failure modes through a purpose-built, layered data architecture.

---

## 3. Goals

### 3.1 Functional Goals

- Accept score update events from upstream producers in real time
- Maintain an always-fresh ranked leaderboard in memory
- Push leaderboard updates to all connected clients immediately after any score change
- Persist all score events to a durable audit log for historical queries
- Expose a read API for historical and point-in-time leaderboard data

### 3.2 Non-Functional Goals

| Goal | Target |
|---|---|
| Concurrent WebSocket connections | 10,000+ sustained |
| Score-to-client delivery latency (p99) | < 50ms |
| Live leaderboard read latency | Microseconds (from Redis) |
| Database queries on live reads | **Zero** |
| Event durability | Kafka replay capability |

---

## 4. Intentional Design Tradeoffs

> **Consistency Model: Near-Realtime, not Strong Consistency**

LiveGrid adopts **eventual consistency with a 1–2 second propagation lag** rather than strong consistency. This is a deliberate architectural decision, not a limitation.

**Rationale:**
- Strong consistency at scale (80k users, thousands of writes/sec) requires distributed locking, transaction coordination, and write serialization — increasing infrastructure cost by approximately **10×**.
- A 1–2 second lag is imperceptible to end users in a competitive gaming or sports context.
- Near-realtime at p99 < 50ms is what users actually need and expect.

---

## 5. Scope

### 5.1 In Scope

- Score event ingestion via Kafka
- Redis Sorted Set leaderboard maintenance
- WebSocket-based fan-out to connected React clients
- PostgreSQL audit log for persistent score history
- Observability pipeline (Prometheus + Grafana)
- Docker / Kubernetes deployment configuration
- Load testing with k6

### 5.2 Out of Scope

- User authentication and authorization (assumed to be handled upstream)
- Score computation / game logic (LiveGrid only consumes score events)
- Client application beyond the React demo frontend
- Multi-region / geo-distributed deployment (v1)

---

## 6. Technology Stack

| Layer | Technology | Justification |
|---|---|---|
| API & Consumer | NestJS (TypeScript) | Modular, production-grade Node.js framework |
| Event Bus | Apache Kafka | Decoupling, durability, replay, backpressure handling |
| Live Leaderboard Store | Redis Sorted Sets | O(log N) writes/reads; purpose-built for ranked data |
| Persistent Store | PostgreSQL | Reliable relational store for audit trail and history |
| Client | React (TypeScript) | Reactive UI, WebSocket integration |
| Containerization | Docker | Consistent environment packaging |
| Orchestration | Kubernetes | Production-grade horizontal scaling |
| Observability | Prometheus + Grafana | Metrics scraping and visualization |
| Load Testing | k6 | Realistic WebSocket load simulation |

---

## 7. Key Entities

### Score Event (Kafka Message)

```json
{
  "userId": "string",
  "username": "string",
  "score": "number",
  "timestamp": "ISO8601",
  "eventId": "uuid"
}
```

### Leaderboard Entry (Redis / API Response)

```json
{
  "rank": "number",
  "userId": "string",
  "username": "string",
  "score": "number"
}
```

---

## 8. API Surface

### 8.1 WebSocket Gateway

| Event | Direction | Description |
|---|---|---|
| `leaderboard:update` | Server → Client | Broadcast on any score change |
| `leaderboard:subscribe` | Client → Server | Request live leaderboard subscription |

### 8.2 REST API

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/leaderboard/live` | Current top-N from Redis |
| `GET` | `/leaderboard/history` | Historical data from PostgreSQL |
| `POST` | `/scores` | Publish a score event to Kafka |

---

## 9. Performance Benchmarks

| Metric | Result |
|---|---|
| Concurrent WebSocket Connections | 10,000 sustained |
| p99 Score-to-Client Latency | < 50ms |
| Live Leaderboard DB Queries | 0 (Redis-only) |
| Load Testing Tool | k6 |

---

## 10. Observability Requirements

- **Prometheus** scrapes NestJS application metrics
- **Grafana** dashboards tracking:
  - Event ingestion lag (Kafka consumer offset lag)
  - Fan-out latency per broadcast
  - Active WebSocket connection count
  - Redis operation duration

---

## 11. Deployment

- **Docker Compose** for local development (all services)
- **Kubernetes** for production deployment with horizontal pod autoscaling on the NestJS consumer/gateway

---

## 12. Technical Decisions Log

| Decision | Chosen | Rejected | Why |
|---|---|---|---|
| Leaderboard store | Redis Sorted Sets | PostgreSQL ORDER BY | O(log N) vs O(N log N) at scale |
| Event delivery | Kafka | Direct API call | Decoupling, replay, backpressure handling |
| Client updates | WebSockets | HTTP Polling | 60× less overhead than 1s polling at 10k clients |
| Consistency model | Near-realtime (1–2s) | Strong consistency | 10× infra cost for zero user benefit |
