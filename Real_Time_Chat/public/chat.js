const socket = io();

// DOM Elements
const messageForm = document.getElementById('messageForm');
const messageInput = document.getElementById('messageInput');
const messagesDiv = document.getElementById('messages');
const roomListDiv = document.getElementById('roomList');
const userListDiv = document.getElementById('userList');
const currentRoomTitle = document.getElementById('currentRoom');

// ✅ Get room name from URL or default to 'general'
const urlParams = new URLSearchParams(window.location.search);
let currentRoom = urlParams.get('room') || 'general';
let currentUser = '';

// Show initial room name in UI
currentRoomTitle.textContent = `Room: ${currentRoom}`;

// 👤 Fetch user profile to get current user's name
fetch('/api/profile')
  .then(res => res.json())
  .then(data => {
    currentUser = data.name || 'Anonymous';
    joinRoom(currentRoom);
  })
  .catch(() => {
    alert('Session expired. Redirecting to login.');
    window.location.href = '/login.html';
  });

// ✉️ Send message
messageForm.addEventListener('submit', e => {
  e.preventDefault();
  const msg = messageInput.value.trim();
  if (!msg) return;

  socket.emit('chatMessage', {
    room: currentRoom,
    user: currentUser,
    message: msg
  });

  messageInput.value = '';
  messageInput.focus();
});

// 📥 Receive message
socket.on('message', msg => {
  appendMessage(msg);
});

// 📋 Update room list
socket.on('roomList', rooms => {
  roomListDiv.innerHTML = '';
  rooms.forEach(room => {
    const btn = document.createElement('button');
    btn.className = 'btn btn-outline-light btn-sm w-100 text-start mb-2';
    btn.textContent = room;
    btn.onclick = () => {
      if (room !== currentRoom) switchRoom(room);
    };
    roomListDiv.appendChild(btn);
  });
});

// 👥 Update active users
socket.on('userList', users => {
  userListDiv.innerHTML = '';
  users.forEach(u => {
    const div = document.createElement('div');
    div.textContent = u;
    div.className = 'text-light';
    userListDiv.appendChild(div);
  });
});

// 🔁 Switch rooms
function switchRoom(newRoom) {
  socket.emit('leaveRoom', { room: currentRoom, user: currentUser });
  currentRoom = newRoom;
  joinRoom(currentRoom);
}

// ➕ Join a room
function joinRoom(room) {
  socket.emit('joinRoom', { room, user: currentUser });
  clearMessages();
  currentRoomTitle.textContent = `Room: ${room}`;
}

// 🧾 Append message to chat
function appendMessage({ user, message }) {
  const sender = user || 'System';
  const div = document.createElement('div');
  div.classList.add('mb-2', 'p-2', 'rounded');

  if (sender === currentUser) {
    div.classList.add('bg-primary', 'text-white', 'ms-auto');
  } else {
    div.classList.add('bg-light');
  }

  div.style.maxWidth = '70%';
  div.innerHTML = `<strong>${sender}:</strong> ${message}`;
  messagesDiv.appendChild(div);
  messagesDiv.scrollTop = messagesDiv.scrollHeight;
}


// 🗑️ Clear chat window
function clearMessages() {
  messagesDiv.innerHTML = '';
}
