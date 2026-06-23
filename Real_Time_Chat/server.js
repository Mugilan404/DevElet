const express = require('express');
const path = require('path');
const session = require('express-session');
const SQLiteStore = require('connect-sqlite3')(session);
const http = require('http');
const socketIO = require('socket.io');
const { getDB } = require('./models/db');

const authRoutes = require('./routes/authRoutes');
const chatRoutes = require('./routes/chatRoutes');

const app = express();
const server = http.createServer(app);
const io = socketIO(server);

// 🔧 Express middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 🧠 Session middleware
app.use(
  session({
    store: new SQLiteStore(),
    secret: 'your-secret-key',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 24 * 60 * 60 * 1000 } // 1 day
  })
);

// 📁 Serve static files
app.use(express.static(path.join(__dirname, 'public')));

// 🔗 Routes
app.use('/', authRoutes);
app.use('/', chatRoutes);

// ✅ Protect chat.html route
app.get('/chat.html', (req, res, next) => {
  if (!req.session.user) {
    return res.redirect('/login.html');
  }
  next();
});

// 🧠 API for logged-in user (if needed)
app.get('/api/profile', (req, res) => {
  if (req.session && req.session.user) {
    res.json(req.session.user);
  } else {
    res.status(401).json({ error: 'Not logged in' });
  }
});

// 🌐 WebSocket logic
const rooms = {}; // Track room -> users

io.on('connection', socket => {
  socket.on('joinRoom', ({ room, user }) => {
    socket.join(room);

    if (!rooms[room]) rooms[room] = [];
    if (!rooms[room].includes(user)) rooms[room].push(user);

    io.to(room).emit('userList', rooms[room]);

    // Broadcast system message
    io.to(room).emit('message', {
      user: 'System',
      message: `${user} has joined the room.`,
      timestamp: new Date().toISOString()
    });
  });

  socket.on('chatMessage', ({ room, message, user }) => {
    const chatMsg = {
      user: user || 'Anonymous',
      message,
      timestamp: new Date().toISOString()
    };
    io.to(room).emit('message', chatMsg);
  });

  socket.on('leaveRoom', ({ room, user }) => {
    socket.leave(room);
    if (rooms[room]) {
      rooms[room] = rooms[room].filter(u => u !== user);
      io.to(room).emit('userList', rooms[room]);
      io.to(room).emit('message', {
        user: 'System',
        message: `${user} has left the room.`,
        timestamp: new Date().toISOString()
      });
    }
  });
});

// ✅ Start the server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});

// ✅ Initialize DB connection
getDB()
  .then(() => console.log("✅ Database connected successfully."))
  .catch(err => console.error("❌ Database connection failed:", err.message));
