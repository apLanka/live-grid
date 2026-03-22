# LiveGrid — API Reference

**Version:** 1.0  
**Base URL:** `http://localhost:3000`  
**WebSocket Namespace:** `ws://localhost:3000/leaderboard`

---

## REST Endpoints

### `GET /leaderboard/live`

Returns the current top-N leaderboard from Redis. **Zero database queries.**

**Query Parameters**

| Param | Type | Default | Description |
|---|---|---|---|
| `limit` | `number` | `100` | Number of entries to return (max 500) |

**Response `200 OK`**

```json
{
  "source": "redis",
  "data": [
    { "rank": 1, "userId": "usr_abc", "username": "PlayerOne", "score": 9850 },
    { "rank": 2, "userId": "usr_def", "username": "PlayerTwo", "score": 9720 },
    { "rank": 3, "userId": "usr_ghi", "username": "PlayerThree", "score": 9400 }
  ]
}
```

---

### `POST /scores`

Publishes a score event to the Kafka topic. The event is processed asynchronously — the response confirms the event was queued, not necessarily processed yet.

**Request Body**

```json
{
  "userId": "usr_abc",
  "username": "PlayerOne",
  "score": 9850
}
```

| Field | Type | Required | Description |
|---|---|---|---|
| `userId` | `string` | ✅ | Unique identifier for the user |
| `username` | `string` | ✅ | Display name shown on leaderboard |
| `score` | `number` | ✅ | Score value (must be ≥ 0) |

**Response `201 Created`**

```json
{
  "eventId": "3f2a1b7c-9e84-4d2f-a1b3-0c9f8e7d6a5b",
  "status": "queued"
}
```

> **Note:** Scores only move upward. If a submitted score is lower than the user's current score in Redis, it is silently ignored (`ZADD GT` flag).

---

### `GET /leaderboard/history`

Returns paginated score history for a specific user from PostgreSQL.

**Query Parameters**

| Param | Type | Required | Description |
|---|---|---|---|
| `userId` | `string` | ✅ | User to retrieve history for |
| `page` | `number` | — | Page number (default: 1) |
| `limit` | `number` | — | Results per page (default: 50, max: 200) |

**Response `200 OK`**

```json
{
  "userId": "usr_abc",
  "username": "PlayerOne",
  "page": 1,
  "limit": 50,
  "total": 143,
  "data": [
    { "score": 9850, "timestamp": "2026-03-23T02:47:12Z", "eventId": "..." },
    { "score": 9720, "timestamp": "2026-03-23T02:40:05Z", "eventId": "..." }
  ]
}
```

---

### `GET /leaderboard/health`

Simple liveness probe.

**Response `200 OK`**

```json
{
  "status": "ok",
  "timestamp": "2026-03-23T02:47:12Z"
}
```

---

### `GET /metrics`

Prometheus metrics endpoint. Scraped automatically by Prometheus in Docker Compose and Kubernetes.

**Response**: Prometheus text format (content-type: `text/plain; version=0.0.4`)

---

## WebSocket Events

**Connection URL:** `ws://localhost:3000/leaderboard`  
**Protocol:** Socket.IO v4

---

### Client → Server

#### `leaderboard:subscribe`

Subscribe to live leaderboard updates. After subscribing, the client will receive a `leaderboard:update` broadcast on every score change.

```js
socket.emit('leaderboard:subscribe');
```

No payload required.

---

### Server → Client

#### `leaderboard:update`

Emitted to all subscribed clients whenever a score event has been processed and Redis has been updated.

**Payload**

```json
[
  { "rank": 1, "userId": "usr_abc", "username": "PlayerOne", "score": 9850 },
  { "rank": 2, "userId": "usr_def", "username": "PlayerTwo", "score": 9720 }
]
```

> The full top-100 list is sent on every update. Clients should replace their local state entirely, not merge.

---

## Error Responses

All REST endpoints return errors in this format:

```json
{
  "statusCode": 400,
  "timestamp": "2026-03-23T02:47:12Z",
  "path": "/scores",
  "message": {
    "statusCode": 400,
    "error": "Bad Request",
    "message": ["score must be a positive number", "userId must be a string"]
  }
}
```

| Code | Meaning |
|---|---|
| `400` | Validation error — check request body |
| `404` | Resource not found |
| `429` | Rate limited (if rate limiting is configured) |
| `500` | Internal server error |

---

## Kafka Events (Internal)

### Topic: `score-events`

Published by `POST /scores`. Consumed by `KafkaConsumer`.

```json
{
  "eventId": "uuid",
  "userId": "string",
  "username": "string",
  "score": "number",
  "timestamp": "ISO8601"
}
```

### Topic: `score-events-dlq`

Dead letter queue. Receives events that fail validation in the consumer.
