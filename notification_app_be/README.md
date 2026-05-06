# Notification App Backend — Priority Inbox

Implements a Priority Inbox that surfaces the top N most important unread notifications using a combination of **type weight** and **recency**.

## Priority Algorithm

**Score = weight + (1 / age_in_seconds)**

| Type      | Weight |
|-----------|--------|
| placement | 3      |
| result    | 2      |
| event     | 1      |

Recency is added as a continuous decay term so newer notifications of the same type always rank above older ones.

## Setup

```bash
npm install
npm run build
npm start
```

Or for development:

```bash
npm run dev
```

## API

- `GET /api/priority`: Returns the top 10 priority notifications.
