import express from 'express';
import { createProxyMiddleware } from 'http-proxy-middleware';

interface RequestLog {
  timestamp: string;
  method: string;
  path: string;
  headers: Record<string, string>;
  body?: any;
  queryParams?: Record<string, string>;
}

interface ResponseLog {
  timestamp: string;
  statusCode: number;
  duration: string;
}

interface LogEntry {
  request: RequestLog;
  response: ResponseLog;
}

const app = express();
const port = 3000;

// Middleware to log requests
app.use((req, res, next) => {
  const start = Date.now();
  const requestLog: RequestLog = {
    timestamp: new Date().toISOString(),
    method: req.method,
    path: req.path,
    headers: req.headers as Record<string, string>,
    queryParams: req.query as Record<string, string>,
  };

  // Capture body if present
  let body: any = undefined;
  if (req.body) {
    body = req.body;
  }
  requestLog.body = body;

  // Log response when finished
  res.on('finish', () => {
    const duration = `${Date.now() - start}ms`;
    const responseLog: ResponseLog = {
      timestamp: new Date().toISOString(),
      statusCode: res.statusCode,
      duration,
    };

    const logEntry: LogEntry = {
      request: requestLog,
      response: responseLog,
    };

    console.log(JSON.stringify(logEntry, null, 2));
  });

  next();
});

// Proxy to the backend
app.use('/api', createProxyMiddleware({
  target: 'http://localhost:3001', // Assuming backend runs on 3001
  changeOrigin: true,
}));

// Proxy to the external API
app.use('/evaluation-service', createProxyMiddleware({
  target: 'http://20.207.122.201',
  changeOrigin: true,
}));

app.listen(port, () => {
  console.log(`Logging proxy running on port ${port}`);
});