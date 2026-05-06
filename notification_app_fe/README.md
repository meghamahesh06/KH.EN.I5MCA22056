# Notification App Frontend

A responsive Next.js + Material UI application for the campus notification platform.

## Pages

- `/notifications` — All notifications with unread/read distinction and type filtering
- `/priority` — Priority Inbox with configurable top-N and type filter

## Setup

```bash
npm install
npm run dev
```

App runs on [http://localhost:3000](http://localhost:3000).

## API

Connects to `http://20.207.122.201/evaluation-service/notifications`.

Supports query params:
- `type` — filter by `placement`, `result`, or `event`
- `limit` — limit number of results

## Features

- Responsive layout (mobile + desktop)
- MUI sidebar navigation
- Unread vs read visual distinction (bold, colored border, dot)
- Click any notification to mark it as read
- Auto-refresh every 30 seconds
- Priority Inbox: configurable top-N slider (5–25), shows priority score per notification
- Robust error handling with user-facing alerts
