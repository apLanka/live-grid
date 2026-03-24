# LiveGrid — Load Test Results

**Date:** TBD (run after implementation)  
**Tool:** [k6](https://k6.io)  
**Environment:** Kubernetes cluster / local Docker Compose

---

## Test Scenarios

### Scenario 1 — WebSocket Connection Ramp (`websocket-ramp.js`)

Simulates 10,000 concurrent users connecting to the WebSocket gateway and subscribing to live leaderboard updates.

```
Ramp-up:  0 → 10,000 connections over 5 minutes
Hold:     10,000 connections for 5 minutes
Ramp-down: 10,000 → 0 over 2 minutes
```

**Metrics captured:**

- WebSocket connection success rate
- p50 / p95 / p99 leaderboard event delivery latency
- Server memory and CPU usage (from Grafana)
- Active WebSocket connection count (from Prometheus `ws_connections_active`)

---

### Scenario 2 — Score Event Flood (`score-flood.js`)

Simulates simultaneous score updates flooding the write pipeline.

```
Ramp-up: 0 → 1,000 POST /scores per second over 1 minute
Hold:    1,000 req/s for 2 minutes
```

**Metrics captured:**

- Kafka consumer lag (`kafka_consumer_lag_ms`)
- Redis ZADD operation latency (`redis_op_duration_ms`)
- Fan-out broadcast latency (`fanout_latency_ms` p99)
- API response times (p50, p95, p99)

---

## Target Performance Thresholds

| Metric                           | Target           | Pass / Fail |
| -------------------------------- | ---------------- | ----------- |
| Concurrent WS connections        | 10,000 sustained | ⬜ TBD      |
| WS connection success rate       | > 99.9%          | ⬜ TBD      |
| Score-to-client p99 latency      | < 50ms           | ⬜ TBD      |
| Kafka consumer lag at peak       | < 500ms          | ⬜ TBD      |
| Redis ZADD p99                   | < 5ms            | ⬜ TBD      |
| `POST /scores` p99 HTTP response | < 100ms          | ⬜ TBD      |
| Live leaderboard DB queries      | 0                | ⬜ TBD      |

---

## Results

> **Results will be populated after load tests are run.**

### Run 1 — Baseline

| Metric              | Result | Threshold | Status |
| ------------------- | ------ | --------- | ------ |
| Peak WS connections | —      | 10,000    | ⬜     |
| Score-to-client p50 | — ms   | —         | ⬜     |
| Score-to-client p99 | — ms   | < 50ms    | ⬜     |
| Kafka consumer lag  | — ms   | < 500ms   | ⬜     |
| Redis ZADD p99      | — ms   | < 5ms     | ⬜     |

**k6 output:** _(attach screenshot or copy k6 summary here)_

**Grafana screenshot:** _(attach `results/run1-grafana.png`)_

---

### Run 2 — Post-tuning

_(Fill in after applying consumer concurrency / connection pool tuning)_

---

## Tuning Notes

| Bottleneck Found | Tuning Applied | Result |
| ---------------- | -------------- | ------ |
| —                | —              | —      |

---

## Tuning Configuration

The following environment variables can be tuned for performance:

### Kafka Consumer

| Variable                     | Default | Description                    |
| ---------------------------- | ------- | ------------------------------ |
| `KAFKA_CONSUMER_CONCURRENCY` | 1       | Parallel partitions to consume |
| `KAFKA_SESSION_TIMEOUT`      | 30000   | Consumer session timeout (ms)  |
| `KAFKA_HEARTBEAT_INTERVAL`   | 3000    | Heartbeat interval (ms)        |

### Redis

| Variable                | Default | Description             |
| ----------------------- | ------- | ----------------------- |
| `REDIS_MAX_CONNECTIONS` | 50      | Max connections in pool |
| `REDIS_CONNECT_TIMEOUT` | 10000   | Connection timeout (ms) |
| `REDIS_COMMAND_TIMEOUT` | 5000    | Command timeout (ms)    |

### WebSocket

| Variable                 | Default | Description                      |
| ------------------------ | ------- | -------------------------------- |
| `FANOUT_BATCH_WINDOW_MS` | 50      | Batch window for broadcasts (ms) |

---

## How to Run

```bash
# Install k6
brew install k6

# Run WebSocket ramp test
k6 run load-tests/websocket-ramp.js

# Run score flood test
k6 run load-tests/score-flood.js

# Run with custom VUs and duration
k6 run --vus 10000 --duration 5m load-tests/websocket-ramp.js

# Run with custom API URL
API_URL=http://localhost:3000 k6 run load-tests/score-flood.js
```

Save results to `load-tests/results/` (gitignored).
