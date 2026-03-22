# LiveGrid — Architecture Document

**Version:** 1.0  
**Date:** 2026-03-23  
**Status:** Draft

---

## 1. System Overview

LiveGrid is a distributed, real-time leaderboard engine built around a **event-driven pipeline** architecture. It separates concerns cleanly across five layers: event ingestion, stream processing, live state management, persistent storage, and client delivery.

The central design principle is **read/write separation**: writes flow through Kafka → Redis; reads never touch the database on the live path.

---

## 2. High-Level Architecture Diagram

```
                         ┌─────────────────────────────────────────────────────┐
                         │                   LiveGrid System                   │
                         │                                                     │
  Score Producers        │  ┌───────────┐    ┌─────────────┐   ┌───────────┐  │
  (Game Servers,   ──────┼─▶│   Kafka   │───▶│   NestJS    │──▶│   Redis   │  │
   REST API, etc.)       │  │  Topic    │    │  Consumer   │   │ Sorted Set│  │
                         │  └───────────┘    └──────┬──────┘   └─────┬─────┘  │
                         │                          │                 │        │
                         │                          │ Write           │ Read   │
                         │                          ▼                 ▼        │
                         │                   ┌────────────┐  ┌──────────────┐ │
                         │                   │ PostgreSQL │  │  WebSocket   │ │
                         │                   │ Audit Log  │  │   Gateway    │ │
                         │                   └────────────┘  └──────┬───────┘ │
                         │                                          │         │
                         └──────────────────────────────────────────┼─────────┘
                                                                     │ Fan-out
                                                     ┌───────────────┼───────────────┐
                                                     ▼               ▼               ▼
                                               React Client   React Client   React Client
```

---

## 3. Data Flow

### 3.1 Write Path (Score Update)

```
[Score Event Published]
        │
        ▼
[Kafka Topic: score-events]         ← Durable, replayable queue
        │
        ▼
[NestJS Kafka Consumer]             ← Deserialize, validate, transform
        │
        ├──────────────────────────▶ [Redis ZADD]     ← Update sorted set (O log N)
        │
        └──────────────────────────▶ [PostgreSQL INSERT] ← Persist audit record
```

### 3.2 Read Path — Live Leaderboard (Zero DB Queries)

```
[WebSocket Client Request / Score Update Trigger]
        │
        ▼
[NestJS WebSocket Gateway]
        │
        ▼
[Redis ZREVRANGE 0 99]              ← Top-100 in microseconds
        │
        ▼
[Broadcast to all subscribed clients via WebSocket fan-out]
```

### 3.3 Read Path — Historical Queries

```
[REST GET /leaderboard/history]
        │
        ▼
[NestJS Controller]
        │
        ▼
[PostgreSQL Query]                  ← Historical audit log (only path that hits DB)
        │
        ▼
[JSON HTTP Response]
```

---

## 4. Component Descriptions

### 4.1 Event Ingestion — Apache Kafka

| Property | Detail |
|---|---|
| Role | Async event bus between score producers and the NestJS consumer |
| Topic | `score-events` |
| Key benefit | Decoupling; producers don't know about consumers. Events are durable and replayable. |
| Partitioning | By `userId` to ensure ordered processing per user |
| Retention | Configurable (default: 7 days) for replay capability |

**Why Kafka over a direct API call?**  
A direct POST to the NestJS service creates tight coupling and no backpressure handling. Under load spikes Kafka absorbs the burst and lets the consumer process at its own pace without dropping events.

---

### 4.2 Stream Processor — NestJS Consumer

| Property | Detail |
|---|---|
| Role | Kafka consumer, leaderboard updater, WebSocket broadcaster, audit writer |
| Framework | NestJS with `@nestjs/microservices` Kafka transport |
| Concurrency | Multiple consumer instances possible (Kubernetes horizontal scaling) |
| Responsibilities | Deserialize events, write to Redis, write to PostgreSQL, trigger fan-out |

The NestJS service is the **single point of coordination** — it owns the Redis write logic and the WebSocket broadcast lifecycle.

---

### 4.3 Live Leaderboard Store — Redis Sorted Sets

| Property | Detail |
|---|---|
| Role | Source of truth for the live leaderboard view |
| Data structure | `ZADD leaderboard <score> <userId>` |
| Read operation | `ZREVRANGE leaderboard 0 99 WITHSCORES` |
| Write complexity | O(log N) |
| Read complexity | O(log N + M) where M = result size |
| At 100k users | Microsecond-range latency |

**Why Redis Sorted Sets over PostgreSQL ORDER BY?**

| | Redis ZADD/ZREVRANGE | PostgreSQL ORDER BY |
|---|---|---|
| Write complexity | O(log N) | O(1) INSERT + index update |
| Read complexity | O(log N + M) | O(N log N) full sort |
| At 100k users | ~microseconds | ~milliseconds to seconds |
| Memory | In-memory, bounded | Disk I/O dependent |

---

### 4.4 Fan-out Layer — WebSocket Gateway

| Property | Detail |
|---|---|
| Role | Push updated leaderboard to all connected clients |
| Protocol | WebSocket (ws://) |
| Framework | NestJS `@WebSocketGateway` with connection pooling |
| Trigger | Every successful Redis write |
| Connection limit | 10,000+ sustained connections tested |

**Why WebSockets over HTTP Polling?**

| | WebSockets | 1-second HTTP Polling |
|---|---|---|
| At 10,000 clients | ~10k persistent TCP connections | ~10k HTTP req/s to server |
| Overhead | Persistent connection, minimal frames | Full HTTP header overhead per request |
| Latency | Push on event (near-instant) | Up to 1 second stale |
| Server load | ~60× lower than polling equivalent | High |

---

### 4.5 Persistent Store — PostgreSQL

| Property | Detail |
|---|---|
| Role | Durable audit log; NOT a live-read path |
| Schema | `score_events(id, user_id, username, score, created_at)` |
| Access pattern | Write-only on live path; read-only for historical queries |
| Indexing | `(user_id, created_at)` for efficient history lookups |

PostgreSQL is **completely isolated from the live read path**. Zero queries hit Postgres during normal leaderboard operations.

---

### 4.6 Client — React

| Property | Detail |
|---|---|
| Role | Display real-time leaderboard with live updates |
| Protocol | WebSocket subscription |
| Update trigger | Server-push on `leaderboard:update` event |
| Rendering | Optimistic rank list with smooth transitions |

---

### 4.7 Observability — Prometheus + Grafana

| Metric | Description |
|---|---|
| `kafka_consumer_lag` | Events waiting to be processed |
| `fanout_latency_ms` | Time from Redis write to WebSocket broadcast |
| `websocket_connections_active` | Current live connection count |
| `redis_op_duration_ms` | Redis write/read operation timing |
| `postgres_write_duration_ms` | Audit log write latency |

Prometheus scrapes the NestJS `/metrics` endpoint. Grafana dashboards provide visual real-time health.

---

## 5. Consistency Model

```
Score Event Published
        │
        ▼
Kafka receives event           T+0ms
        │
        ▼
NestJS Consumer processes      T+~10ms (consumer poll interval)
        │
        ▼
Redis updated                  T+~11ms
        │
        ▼
WebSocket broadcast sent       T+~12ms
        │
        ▼
Client receives update         T+~50ms (p99, including network)
```

**Propagation window: 1–2 seconds** (accounting for Kafka consumer group lag under burst load).  
This is the deliberate consistency tradeoff: strong consistency would require distributed locking and serialized writes, increasing infrastructure cost by ~10× for no measurable user benefit.

---

## 6. Deployment Architecture

```
┌─────────────────────────── Kubernetes Cluster ─────────────────────────────┐
│                                                                             │
│  ┌─────────────────────┐   ┌──────────────────────┐                        │
│  │  NestJS Deployment  │   │  Redis StatefulSet   │                        │
│  │  (HPA: 2–10 pods)  │   │  (single or cluster) │                        │
│  └─────────────────────┘   └──────────────────────┘                        │
│                                                                             │
│  ┌─────────────────────┐   ┌──────────────────────┐                        │
│  │  Kafka StatefulSet  │   │  PostgreSQL          │                        │
│  │  (3 brokers)        │   │  StatefulSet         │                        │
│  └─────────────────────┘   └──────────────────────┘                        │
│                                                                             │
│  ┌─────────────────────────────────────────────────┐                       │
│  │  Prometheus + Grafana (monitoring namespace)    │                       │
│  └─────────────────────────────────────────────────┘                       │
└─────────────────────────────────────────────────────────────────────────────┘
```

**Local Development:** Docker Compose spins up all services (Kafka, Zookeeper, Redis, PostgreSQL, NestJS, React) with a single `docker-compose up`.

**Production:** Kubernetes with Horizontal Pod Autoscaler on the NestJS deployment, triggered by CPU/connection-count metrics.

---

## 7. Scalability Considerations

| Bottleneck | Mitigation |
|---|---|
| Kafka consumer throughput | Add consumer instances (same consumer group, different pods) |
| WebSocket fan-out at >100k clients | Shard into multiple gateway pods; use Redis Pub/Sub for cross-pod broadcast |
| Redis memory | Set TTL on stale entries; use Redis Cluster for horizontal sharding |
| PostgreSQL write throughput | Batch inserts; read replica for historical queries |

---

## 8. Security Boundaries

- Kafka topics: internal cluster network only, not exposed externally
- Redis: internal cluster network only; no public access
- PostgreSQL: internal cluster network only
- WebSocket Gateway: the only externally exposed service (via ingress/load balancer)
- REST API: exposed via ingress with rate limiting recommended

---

## 9. Key Architectural Decisions Summary

| Decision | Chosen | Rejected | Why |
|---|---|---|---|
| Leaderboard store | Redis Sorted Sets | PostgreSQL ORDER BY | O(log N) vs O(N log N) at scale |
| Event delivery | Kafka | Direct API call | Decoupling, replay, backpressure handling |
| Client updates | WebSockets | HTTP Polling | 60× less overhead than 1s polling at 10k clients |
| Consistency model | Near-realtime (1–2s) | Strong consistency | 10× infra cost for zero user benefit |
| Live read source | Redis only | PostgreSQL | Zero DB queries on hot path |
