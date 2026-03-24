# LiveGrid UI Specification

Use this document as a prompt for AI UI generation tools like v0.dev, Bolt.new, or similar.

---

## Project Context

**Project Name**: LiveGrid - Distributed Live Scoreboard Engine
**Tech Stack**: React 18, TypeScript, Vite, Tailwind CSS, Socket.IO
**Backend**: NestJS with WebSocket, Kafka, Redis, PostgreSQL

---

## Current UI Pages

### 1. Home Page (Main Leaderboard)

**Purpose**: Display real-time leaderboard with live score updates

**Components Required**:

- Header with app logo/title and navigation
- Leaderboard table/list showing:
  - Rank number (1st, 2nd, 3rd highlighted)
  - Username
  - Score (formatted with commas)
  - Visual indicator when rank changes
- Score submission form (for testing):
  - User ID input
  - Username input
  - Score number input
  - Submit button with loading state
- Connection status indicator (Connected/Disconnected)
- "Waiting for updates..." empty state

**Behavior**:

- Real-time updates via WebSocket
- Rows animate/highlight when rank changes
- Auto-reconnect on disconnect

### 2. About Page

**Purpose**: Information about the project

**Components Required**:

- Project title and description
- Feature cards showing:
  - Real-time Updates
  - Scalable Architecture
  - Event Sourcing
  - Fault Tolerant
- Tech stack badges/tags

---

## UI/UX Requirements

### Layout

- Responsive design (mobile, tablet, desktop)
- Max content width centered on page
- Header with navigation

### Visual Style (Don't include colors)

- Clean, modern card-based design
- Clear typography hierarchy
- Proper spacing and alignment
- Status indicators for connection state

### Animations

- Smooth transitions for rank changes
- Loading states for buttons
- Fade-in for page loads

---

## Component Structure

```
App
├── Header
│   ├── Logo
│   ├── Navigation Links
│   └── Connection Status Badge
├── Page Content (via Router)
│   ├── Home Page
│   │   ├── Page Title
│   │   ├── Leaderboard Table
│   │   │   └── LeaderboardRow (×N)
│   │   └── Score Submit Form
│   └── About Page
│       ├── Title & Description
│       ├── Feature Cards (×4)
│       └── Tech Stack Tags
```

---

## Data Structures

### LeaderboardEntry

```typescript
interface LeaderboardEntry {
  rank: number;
  userId: string;
  username: string | null;
  score: number;
}
```

### ScoreSubmission

```typescript
interface ScoreSubmission {
  eventId: string;
  userId: string;
  username: string;
  score: number;
  timestamp: string;
}
```

---

## API Endpoints

- `GET /leaderboard/live` - Get current leaderboard
- `POST /api/scores` - Submit a score
- WebSocket: `ws://localhost:3000/leaderboard` - Real-time updates

---

## Prompts for AI Tools

### For v0.dev:

```
Build a real-time leaderboard React app for a distributed scoreboard system.

Key features:
- Live leaderboard table with rank, username, score columns
- Top 3 ranks should have special badges (gold, silver, bronze)
- Real-time updates via WebSocket (Socket.IO)
- Score submission form
- Connection status indicator
- Responsive design
- Clean card-based UI

Tech stack: React, TypeScript, Vite, Tailwind CSS
```

### For Bolt.new:

```
Create a React application for a live scoreboard/leaderboard.

Requirements:
1. Header with app name and navigation
2. Leaderboard page showing ranked players with scores
3. Form to submit new scores
4. Real-time updates display
5. Connection status indicator
6. About page with project info

Use modern, clean design with proper loading states and error handling.
```

---

## How to Use

1. Copy the relevant prompt above
2. Paste into v0.dev or Bolt.new
3. Download the generated code
4. Replace the existing `apps/web/src/` files
5. Run `npm run dev` to test
