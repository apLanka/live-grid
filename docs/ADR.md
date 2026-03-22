# LiveGrid — Architecture Decision Records (ADR)

Each record documents a key architectural decision: the context, the options considered, the choice made, and the consequences.

---

## ADR-001: Leaderboard Store — Redis Sorted Sets vs. PostgreSQL ORDER BY

**Date:** 2026-03-23  
**Status:** Accepted

### Context

The live leaderboard must be read on every WebSocket broadcast — potentially thousands of times per second. We need a store that can return the top-N ranked users with minimal latency under heavy read load.

### Options Considered

| Option | Write Complexity | Read Complexity | At 100k users |
|---|---|---|---|
| **Redis Sorted Set** (ZADD / ZREVRANGE) | O(log N) | O(log N + M) | ~microseconds |
| **PostgreSQL ORDER BY score DESC LIMIT 100** | O(1) INSERT | O(N log N) full sort | ~milliseconds to seconds |
| **PostgreSQL with materialized view** | High (refresh cost) | O(1) if fresh | Stale under write pressure |

### Decision

**Redis Sorted Sets.** Purpose-built for ranked data. ZADD and ZREVRANGE are the optimal primitives: write in O(log N), read top-M in O(log N + M). At 100,000 users this is sub-millisecond.

### Consequences

- ✅ Leaderboard reads are microsecond-range regardless of user count
- ✅ Zero database queries on the live read path
- ⚠️ Redis is in-memory; data is lost on restart without AOF/RDB persistence (must be configured)
- ⚠️ Requires a separate PostgreSQL audit log for durability

---

## ADR-002: Event Delivery — Kafka vs. Direct API Call

**Date:** 2026-03-23  
**Status:** Accepted

### Context

Score update events need to move from producers (game servers, REST clients) to the NestJS consumer. We need durability, backpressure handling, and the ability to add more consumers later.

### Options Considered

| Option | Coupling | Durability | Replay | Backpressure |
|---|---|---|---|---|
| **Apache Kafka** | Decoupled | ✅ Persistent log | ✅ Yes | ✅ Consumer controls pace |
| **Direct HTTP POST** | Tight | ❌ None | ❌ No | ❌ None |
| **Redis Pub/Sub** | Semi-decoupled | ❌ Fire-and-forget | ❌ No | ❌ None |
| **RabbitMQ** | Decoupled | ✅ Persistent | Limited | ✅ Yes |

### Decision

**Apache Kafka.** The key requirements — durability (events survive consumer restarts), replay (re-process from any offset), and decoupling (producers don't know about consumers) — are all native to Kafka. Under burst load, Kafka absorbs the spike while the consumer processes at its own pace.

### Consequences

- ✅ Events are never lost even if the consumer crashes
- ✅ Can replay from any offset (e.g., rebuild Redis on failure)
- ✅ Easy to add new consumers (e.g., analytics, ML pipelines)
- ⚠️ Operational overhead: requires Zookeeper (or KRaft), multi-broker setup in production
- ⚠️ Higher local setup complexity vs. a simple REST call

---

## ADR-003: Client Update Delivery — WebSockets vs. HTTP Polling

**Date:** 2026-03-23  
**Status:** Accepted

### Context

Clients need to see rank updates within ~1 second of a score change. We need to choose how the server pushes data to 10,000+ connected browsers.

### Options Considered

| Option | Latency | Server overhead at 10k clients | Complexity |
|---|---|---|---|
| **WebSockets (Socket.IO)** | Push on event | Low — persistent connections | Medium |
| **HTTP polling (1s interval)** | Up to 1s stale | 10,000 req/s | Low |
| **Server-Sent Events (SSE)** | Push on event | Medium | Low |
| **Long polling** | Near-realtime | High | Medium |

### Decision

**WebSockets via Socket.IO.** At 10,000 clients, 1-second HTTP polling generates 10,000 requests/second — all returning the same leaderboard data. WebSockets maintain persistent TCP connections (negligible per-connection overhead) and push updates only when data actually changes. This is ~60× less server overhead.

SSE was also viable but lacks browser support for bidirectional events (the `leaderboard:subscribe` pattern) without workarounds.

### Consequences

- ✅ ~60× less server overhead compared to 1s polling at 10k clients
- ✅ Sub-50ms latency from score change to client render
- ✅ Server controls when to push (no wasted cycles on unchanged data)
- ⚠️ Requires sticky sessions or Redis adapter (via `socket.io-redis`) for multi-pod Kubernetes deployment
- ⚠️ WebSocket connections through some proxies/firewalls require explicit configuration

---

## ADR-004: Consistency Model — Near-Realtime vs. Strong Consistency

**Date:** 2026-03-23  
**Status:** Accepted

### Context

A distributed leaderboard can either guarantee that all clients see exactly the same ranking at the same instant (strong consistency), or it can tolerate a small propagation lag (eventual/near-realtime consistency).

### Options Considered

| Model | Correctness | Infrastructure cost | User impact |
|---|---|---|---|
| **Near-realtime (1–2s lag)** | Rankings converge within ~2s | Baseline | Imperceptible |
| **Strong consistency** | All clients see same state instantly | ~10× higher | Imperceptible |

### Decision

**Near-realtime (1–2 second propagation window).** The propagation window is bounded by Kafka's consumer poll interval (~10ms) + Redis write + WebSocket broadcast — typically under 50ms at p99. The 1–2 second figure accounts for burst load. User research across competitive gaming and sports betting consistently shows that sub-2-second updates are perceived as "live." Strong consistency requires distributed locking and serialized writes, increasing infrastructure cost ~10× with zero measurable user benefit.

### Consequences

- ✅ 10× lower infrastructure cost vs. strong consistency equivalent
- ✅ System remains operational under high write pressure without coordination overhead
- ⚠️ Two users watching simultaneously may see rank updates at slightly different moments
- ⚠️ Must be clearly documented so this is understood as a deliberate design choice, not a bug

---

## ADR-005: Read/Write Path Separation — Redis as Live Source of Truth

**Date:** 2026-03-23  
**Status:** Accepted

### Context

The live leaderboard is read thousands of times per second. PostgreSQL is the durable store. We need to decide whether a live read ever touches PostgreSQL.

### Decision

**Redis is the exclusive source of truth for live leaderboard reads. PostgreSQL is write-only on the live path.**

The live read path (`GET /leaderboard/live`, WebSocket broadcasts) reads only from Redis. PostgreSQL is written to asynchronously (fire-and-forget) for audit purposes and is only queried on the historical read path (`GET /leaderboard/history`).

### Consequences

- ✅ Zero database queries under normal live operation
- ✅ PostgreSQL is never a bottleneck for real-time performance
- ✅ Redis ZREVRANGE at 100k users completes in microseconds
- ⚠️ If Redis loses data (without persistence configured), the live leaderboard must be rebuilt by replaying Kafka events
- ⚠️ Redis must have AOF or RDB persistence enabled in production
