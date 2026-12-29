require('dotenv').config();

const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const itemRoutes = require('./routes/item.routes');
const dashboardRoutes = require('./routes/dashboard.routes');

const app = express();
const PORT = Number(process.env.PORT) || 5000;

function normalizeOrigin(origin) {
  return origin.trim().replace(/\/+$/, '');
}

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map(normalizeOrigin)
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // Allow requests with no Origin header (e.g., curl, health checks, server-to-server)
      if (!origin) {
        return callback(null, true);
      }

      const normalized = normalizeOrigin(origin);
      if (allowedOrigins.includes(normalized)) {
        return callback(null, true);
      }

      const corsError = new Error('Origin is not allowed by CORS policy.');
      corsError.statusCode = 403;
      return callback(corsError);
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', service: 'campus-lost-found-api' });
});

app.use('/api/items', itemRoutes);
app.use('/api/dashboard', dashboardRoutes);

// 404 handler for unknown routes
app.use((req, res) => {
  res.status(404).json({ message: 'API route not found.' });
});

// Centralized error handler — never expose stack traces or credentials
app.use((err, req, res, _next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ message: 'Invalid JSON request body.' });
  }

  if (err && err.type === 'entity.too.large') {
    return res.status(400).json({ message: 'Request body is too large.' });
  }

  if (err && err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid report ID format.' });
  }

  if (err && err.statusCode === 403) {
    return res.status(403).json({ message: 'Cross-origin request blocked.' });
  }

  console.error('Unhandled server error:', err && err.message ? err.message : 'Unknown error');
  return res.status(500).json({ message: 'An unexpected server error occurred.' });
});

async function startServer() {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Server listening on port ${PORT}`);
      console.log(`Allowed CORS origins: ${allowedOrigins.join(', ')}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err && err.message ? err.message : 'Database connection error');
    process.exit(1);
  }
}

startServer();
