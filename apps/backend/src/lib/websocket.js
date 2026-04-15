let io;

function init(server) {
  const { Server } = require('socket.io');
  const clientUrls = (process.env.CLIENT_URLS || 'http://localhost:5173').split(',');

  io = new Server(server, {
    cors: {
      origin: clientUrls,
      methods: ['GET', 'POST'],
    },
  });

  io.on('connection', (socket) => {
    // Backoffice / operator joins a branch room
    socket.on('join:branch', (branchId) => {
      socket.join(`branch:${branchId}`);
    });

    // Display screen joins branch display room (optionally filtered by sector)
    socket.on('join:display', ({ branchId, sectorId }) => {
      socket.join(`display:${branchId}`);
      if (sectorId) socket.join(`display:${branchId}:sector:${sectorId}`);
    });

    // Operator joins their resource room
    socket.on('join:resource', (resourceId) => {
      socket.join(`resource:${resourceId}`);
    });

    socket.on('disconnect', () => {});
  });

  return io;
}

function getIO() {
  if (!io) throw new Error('Socket.io not initialized');
  return io;
}

// Emit ticket called event to branch room and display room
function emitTicketCalled(branchId, payload) {
  if (!io) return;
  io.to(`branch:${branchId}`).emit('ticket:called', payload);
  io.to(`display:${branchId}`).emit('ticket:called', payload);
}

// Emit queue update to branch room
function emitQueueUpdate(branchId, payload) {
  if (!io) return;
  io.to(`branch:${branchId}`).emit('queue:update', payload);
}

// Emit new ticket to branch room
function emitTicketNew(branchId, payload) {
  if (!io) return;
  io.to(`branch:${branchId}`).emit('ticket:new', payload);
}

module.exports = { init, getIO, emitTicketCalled, emitQueueUpdate, emitTicketNew };
