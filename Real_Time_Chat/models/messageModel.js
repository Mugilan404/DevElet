const { getDB } = require('../models/db');

// 💬 Save a new message
async function saveMessage(userId, room, text) {
  const db = await getDB();
  const result = await db.run(
    'INSERT INTO messages (user_id, room, text, timestamp) VALUES (?, ?, ?, ?)',
    [userId, room, text, new Date().toISOString()]
  );
  return result.lastID;
}

// 📜 Get all messages from a room
async function getMessagesByRoom(room) {
  const db = await getDB();
  return db.all(
    `SELECT messages.id, messages.text, messages.timestamp, users.name as user 
     FROM messages 
     JOIN users ON messages.user_id = users.id 
     WHERE messages.room = ? 
     ORDER BY messages.timestamp ASC`,
    [room]
  );
}

module.exports = {
  saveMessage,
  getMessagesByRoom,
};
