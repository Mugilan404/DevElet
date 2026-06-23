// socket.js
const users = {}; // socketId -> { username, room }

module.exports = (io) => {
  io.on('connection', (socket) => {
    console.log(`🟢 New user connected: ${socket.id}`);

    // Join room
    socket.on('joinRoom', ({ username, room }) => {
      users[socket.id] = { username, room };
      socket.join(room);

      // Welcome current user
      socket.emit('message', {
        user: 'System',
        text: `Welcome ${username}!`,
      });

      // Broadcast when a user connects
      socket.to(room).emit('message', {
        user: 'System',
        text: `${username} has joined the chat.`,
      });

      // Send updated user list in room
      updateRoomUsers(io, room);
    });

    // Handle chat message
    socket.on('chatMessage', (text) => {
      const user = users[socket.id];
      if (user) {
        io.to(user.room).emit('message', {
          user: user.username,
          text,
        });
      }
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      const user = users[socket.id];
      if (user) {
        socket.to(user.room).emit('message', {
          user: 'System',
          text: `${user.username} left the chat.`,
        });
        delete users[socket.id];
        updateRoomUsers(io, user.room);
      }
      console.log(`🔴 Disconnected: ${socket.id}`);
    });
  });
};

function updateRoomUsers(io, room) {
  const roomUsers = Object.values(users)
    .filter((user) => user.room === room)
    .map((u) => u.username);
  io.to(room).emit('roomUsers', roomUsers);
}
