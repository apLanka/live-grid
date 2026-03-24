# LiveGrid Load Tests

This directory contains k6 load test scripts for testing the LiveGrid system performance.

## Prerequisites

```bash
# Install k6
brew install k6  # macOS
# or
sudo apt-get install k6  # Ubuntu/Debian
```

## Running Tests

### WebSocket Connection Ramp Test

Tests the system's ability to handle 10,000 concurrent WebSocket connections:

```bash
# With default settings (localhost)
k6 run load-tests/websocket-ramp.js

# With custom environment
WS_URL=wss://your-api.com/leaderboard k6 run load-tests/websocket-ramp.js
```

### Score Event Flood Test

Tests the system's ability to handle 1,000 score submissions per second:

```bash
# With default settings (localhost)
k6 run load-tests/score-flood.js

# With custom environment
API_URL=https://your-api.com k6 run load-tests/score-flood.js
```

## Test Configuration

The tests can be customized using environment variables:

| Variable  | Default                           | Description        |
| --------- | --------------------------------- | ------------------ |
| `WS_URL`  | `ws://localhost:3000/leaderboard` | WebSocket endpoint |
| `API_URL` | `http://localhost:3000`           | REST API endpoint  |

## Running Specific Scenarios

### Quick Smoke Test

```bash
k6 run --vus 100 --duration 30s load-tests/websocket-ramp.js
```

### Full 10K Connection Test

```bash
k6 run --vus 10000 --duration 10m load-tests/websocket-ramp.js
```

### High Throughput Test

```bash
k6 run --vus 200 --duration 5m load-tests/score-flood.js
```

## Results

Test results are automatically saved to:

- `load-tests/results/websocket-ramp-summary.json`
- `load-tests/results/score-flood-summary.json`

These files are gitignored to avoid committing test results.

## Metrics Collected

### WebSocket Ramp Test

- Connection success rate
- Message delivery latency (p50, p95, p99)
- Active connection count

### Score Flood Test

- HTTP POST success rate
- HTTP response latency (p50, p95, p99)
- Score events processed per second
- Kafka consumer lag (via Prometheus)

## Target Thresholds

| Metric                         | Target           |
| ------------------------------ | ---------------- |
| Concurrent WS connections      | 10,000 sustained |
| WS connection success rate     | > 99.9%          |
| Score-to-client p99 latency    | < 50ms           |
| Kafka consumer lag at peak     | < 500ms          |
| Redis ZADD p99                 | < 5ms            |
| POST /scores p99 HTTP response | < 100ms          |
