// index.js (Node.js + Express + Socket.io)
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*", // in prod replace with your client origin
    methods: ["GET", "POST"]
  }
});

// In-memory message store (for demo)
let messages = [];

// Socket.io connection handling
io.on("connection", (socket) => {
  console.log(`User connected: ${socket.id}`);

  // Send current messages to the newly connected client
  socket.emit("initialMessages", messages);

  // When a client sends a message
  socket.on("sendMessage", (payload) => {
    // payload = { name, text, time }
    if (!payload || !payload.text || !payload.name) return;
    const message = {
      id: Date.now() + "-" + Math.random().toString(36).slice(2, 8),
      name: payload.name,
      text: payload.text,
      time: payload.time || new Date().toISOString()
    };
    // Store (keep only last 200 messages to avoid memory growth)
    messages.push(message);
    if (messages.length > 200) messages.shift();

    // Broadcast to all clients
    io.emit("newMessage", message);
  });

  // Optional: handle clearing chat (admin feature example)
  socket.on("clearMessages", () => {
    messages = [];
    io.emit("cleared");
  });

  socket.on("disconnect", (reason) => {
    console.log(`User disconnected: ${socket.id} (${reason})`);
  });
});

// Simple health route
app.get("/", (req, res) => {
  res.send("Socket.io Chat Server is running");
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
