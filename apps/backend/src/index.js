require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const ws = require('./lib/websocket');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const server = http.createServer(app);

// Init WebSocket
ws.init(server);

// CORS
const allowedOrigins = (process.env.CLIENT_URLS || 'http://localhost:5173').split(',');
app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json());

// ─── Routes ──────────────────────────────────────────────────
app.use('/api/auth', require('./routes/auth'));
app.use('/api/tenants', require('./routes/tenants'));
app.use('/api/branches', require('./routes/branches'));
app.use('/api/sectors', require('./routes/sectors'));
app.use('/api/resources', require('./routes/resources'));
app.use('/api/services', require('./routes/services'));
app.use('/api/priority-levels', require('./routes/priorityLevels'));
app.use('/api/priority-rules', require('./routes/priorityRules'));
app.use('/api/special-conditions', require('./routes/specialConditions'));
app.use('/api/users', require('./routes/users'));
app.use('/api/kiosk', require('./routes/kiosk'));
app.use('/api/tickets', require('./routes/tickets'));
app.use('/api/dashboard', require('./routes/dashboard'));

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date() }));

// ─── Error handler ────────────────────────────────────────────
app.use(errorHandler);

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`\n🚀 QFLOW Backend running on http://localhost:${PORT}`);
  console.log(`📡 WebSocket ready`);
  console.log(`📖 API docs: http://localhost:${PORT}/api/health\n`);
});
