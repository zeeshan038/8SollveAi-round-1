const socketIo = require('socket.io');
const jwt = require('jsonwebtoken');
const User = require('../models/user');

let io;

function init(server) {
  if (io) return io; 

  io = socketIo(server, {
    cors: {
      origin: 'http://localhost:5173',
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization']
    }
  });

  io.use(async (socket, next) => {
    try {
      const auth = socket.handshake.auth || {};
      let token = auth.token;
      if (!token && socket.handshake.headers && socket.handshake.headers.authorization) {
        const parts = String(socket.handshake.headers.authorization).split(' ');
        if (parts[0] === 'Bearer') token = parts[1];
      }
      if (!token) return next(new Error('Unauthorized: no token'));

      const decoded = jwt.verify(token.trim(), process.env.JWT_SECRET);
      const user = await User.findByPk(decoded.id);
      if (!user) return next(new Error('Unauthorized: user not found'));

      socket.data.user = { id: user.id, tenantId: user.tenantId, role: user.role };

      socket.join(`tenant:${user.tenantId}`);
      socket.join(`user:${user.id}`);

      return next();
    } catch (err) {
      console.error('Socket auth error:', err.message);
      return next(new Error('Unauthorized'));
    }
  });

  io.on('connection', (socket) => {
    const u = socket.data.user;
    console.log('Socket connected:', socket.id, u ? `(user ${u.id}, tenant ${u.tenantId})` : '');

    socket.on('disconnect', () => {
      console.log('Socket disconnected:', socket.id);
    });
  });

  return io;
}

function getIO() {
  if (!io) {
    throw new Error('Socket.io not initialized. Call init(server) first.');
  }
  return io;
}

function emitToTenant(tenantId, event, payload) {
  if (!io) return;
  io.to(`tenant:${tenantId}`).emit(event, payload);
}

function emitToUser(userId, event, payload) {
  if (!io) return;
  io.to(`user:${userId}`).emit(event, payload);
}

function emitAll(event, payload) {
  if (!io) return;
  io.emit(event, payload);
}

module.exports = { init, getIO, emitToTenant, emitToUser, emitAll };
