const { getDB } = require('../models/db');
const messageModel = require('../models/messageModel');

let rooms = new Set(); // To keep track of active rooms
const users = {}; // socketId => { name, room }

function handleSocket(io, socket) {
  console.log('🔌 New connection:', socket.id);

  // Join a room
  socket.on('joinRoom', async ({ name, room }) => {
    users[socket.id] = { name, room };
    socket.join(room);
    rooms.add(room);

    // Notify others
    socket.to(room).emit('message', {
      user: 'System',
      text: `${name} has joined the room.`,
      sentAt: new Date()
    });

    // Send updated users list
    const roomUsers = getUsersInRoom(room);
    io.to(room).emit('roomUsers', roomUsers);

    // Send room list
    io.emit('roomList', Array.from(rooms));

    // Send chat history
    const history = await messageModel.getMessagesByRoom(room);
    socket.emit('chatHistory', history);
  });

  // Message received
  socket.on('message', async ({ user, room, text }) => {
    const sentAt = new Date();
    const msg = { user, room, text, sentAt };

    await messageModel.saveMessage(user, room, text, sentAt);
    io.to(room).emit('message', msg);
  });

  // Leave room
  socket.on('leaveRoom', () => {
    const user = users[socket.id];
    if (user) {
      const { name, room } = user;
      socket.leave(room);

      delete users[socket.id];

      socket.to(room).emit('message', {
        user: 'System',
        text: `${name} has left the room.`,
        sentAt: new Date()
      });

      const roomUsers = getUsersInRoom(room);
      io.to(room).emit('roomUsers', roomUsers);

      if (roomUsers.length === 0) {
        rooms.delete(room);
        io.emit('roomList', Array.from(rooms));
      }
    }
  });

  // On disconnect
  socket.on('disconnect', () => {
    const user = users[socket.id];
    if (user) {
      const { name, room } = user;
      socket.leave(room);
      delete users[socket.id];

      socket.to(room).emit('message', {
        user: 'System',
        text: `${name} disconnected.`,
        sentAt: new Date()
      });

      const roomUsers = getUsersInRoom(room);
      io.to(room).emit('roomUsers', roomUsers);

      if (roomUsers.length === 0) {
        rooms.delete(room);
        io.emit('roomList', Array.from(rooms));
      }
    }

    console.log('❌ Disconnected:', socket.id);
  });
}

// Helper
function getUsersInRoom(room) {
  return Object.values(users)
    .filter((user) => user.room === room)
    .map((user) => user.name);
}

module.exports = { handleSocket };
