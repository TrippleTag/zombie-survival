const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const rooms = new Map();

function generateCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code;

  do {
    code = Array.from(
      { length: 6 },
      () => chars[Math.floor(Math.random() * chars.length)]
    ).join("");
  } while (rooms.has(code));

  return code;
}

function roomInfo(code) {
  const room = rooms.get(code);
  return {
    code,
    players: room.players.size,
    maxPlayers: 2,
    host: room.host
  };
}

io.on("connection", socket => {
  console.log("Jugador conectado:", socket.id);

  socket.on("room:create", callback => {
    const code = generateCode();

    rooms.set(code, {
      host: socket.id,
      players: new Set([socket.id]),
      started: false
    });

    socket.join(code);
    socket.data.room = code;

    if (typeof callback === "function") {
      callback({ success: true, ...roomInfo(code) });
    }

    io.to(code).emit("room:update", roomInfo(code));
  });

  socket.on("room:join", (rawCode, callback) => {
    const code = String(rawCode || "").trim().toUpperCase();
    const room = rooms.get(code);

    if (!room) {
      if (typeof callback === "function") callback({ success: false, error: "La sala no existe." });
      return;
    }

    if (room.players.size >= 2) {
      if (typeof callback === "function") callback({ success: false, error: "La sala está llena." });
      return;
    }

    if (room.started) {
      if (typeof callback === "function") callback({ success: false, error: "La partida ya ha comenzado." });
      return;
    }

    room.players.add(socket.id);
    socket.join(code);
    socket.data.room = code;

    if (typeof callback === "function") {
      callback({ success: true, ...roomInfo(code) });
    }

    io.to(code).emit("room:update", roomInfo(code));
  });

  socket.on("room:leave", () => leaveRoom(socket));

  socket.on("disconnect", () => {
    leaveRoom(socket);
    console.log("Jugador desconectado:", socket.id);
  });
});

function leaveRoom(socket) {
  const code = socket.data.room;
  if (!code) return;

  const room = rooms.get(code);
  if (!room) {
    delete socket.data.room;
    return;
  }

  room.players.delete(socket.id);
  socket.leave(code);
  delete socket.data.room;

  if (room.players.size === 0) {
    rooms.delete(code);
    return;
  }

  if (room.host === socket.id) {
    room.host = room.players.values().next().value;
  }

  io.to(code).emit("room:update", roomInfo(code));
}

app.get("/", (req, res) => {
  res.send("Zombie Survival Multiplayer ONLINE");
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log("Servidor activo en puerto", PORT);
});
