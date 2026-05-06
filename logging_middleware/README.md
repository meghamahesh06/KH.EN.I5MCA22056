# Logging Middleware

A TypeScript-based HTTP reverse proxy with structured JSON request/response logging.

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

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `PORT` | `3000` | Port to listen on |

## Usage

```bash
PORT=3000 npm run dev
```

All requests proxied through `localhost:3000` are logged to stdout as structured JSON.

## Log Format

```json
{
  "request": {
    "timestamp": "2024-01-01T00:00:00Z",
    "method": "GET",
    "path": "/evaluation-service/notifications",
    "headers": {},
    "query_params": {}
  },
  "response": {
    "timestamp": "2024-01-01T00:00:00Z",
    "status_code": 200,
    "duration": "120ms"
  }
}
```
