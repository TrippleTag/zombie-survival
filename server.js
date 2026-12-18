const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*", methods: ["GET", "POST"] } });
const rooms = new Map();

function generateCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code;
  do { code = Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join(""); }
  while (rooms.has(code));
  return code;
}
function roomInfo(code) {
  const room = rooms.get(code);
  return { code, players: room.players.size, maxPlayers: 2, host: room.host };
}
function leaveRoom(socket) {
  const code = socket.data.room;
  if (!code) return;
  const room = rooms.get(code);
  delete socket.data.room;
  if (!room) return;
  room.players.delete(socket.id);
  socket.leave(code);
  if (room.players.size === 0) { rooms.delete(code); return; }
  io.to(code).emit("player:left", socket.id);
  if (room.host === socket.id) room.host = room.players.values().next().value;
  io.to(code).emit("room:update", roomInfo(code));
}

io.on("connection", socket => {
  console.log("Jugador conectado:", socket.id);

  socket.on("room:create", callback => {
    leaveRoom(socket);
    const code = generateCode();
    rooms.set(code, { host: socket.id, players: new Set([socket.id]), positions: new Map(), started: false });
    socket.join(code);
    socket.data.room = code;
    if (typeof callback === "function") callback({ success: true, ...roomInfo(code) });
    io.to(code).emit("room:update", roomInfo(code));
  });

  socket.on("room:join", (rawCode, callback) => {
    const code = String(rawCode || "").trim().toUpperCase();
    const room = rooms.get(code);
    if (!room) return typeof callback === "function" && callback({ success: false, error: "La sala no existe." });
    if (room.players.size >= 2) return typeof callback === "function" && callback({ success: false, error: "La sala está llena." });
    if (room.started) return typeof callback === "function" && callback({ success: false, error: "La partida ya ha comenzado." });
    leaveRoom(socket);
    room.players.add(socket.id);
    socket.join(code);
    socket.data.room = code;
    if (typeof callback === "function") callback({ success: true, ...roomInfo(code) });
    io.to(code).emit("room:update", roomInfo(code));
  });

  socket.on("room:start", (data, callback) => {
    const code = socket.data.room;
    const room = code && rooms.get(code);
    if (!room) return typeof callback === "function" && callback({ success: false, error: "No estás en una sala." });
    if (room.host !== socket.id) return typeof callback === "function" && callback({ success: false, error: "Solo el anfitrión puede iniciar." });
    if (room.players.size !== 2) return typeof callback === "function" && callback({ success: false, error: "Necesitáis 2 jugadores para empezar." });
    room.started = true;
    room.positions.clear();
    io.to(code).emit("game:start", {
      mode: data && data.mode === "nightmare" ? "nightmare" : "normal",
      players: [...room.players]
    });
    if (typeof callback === "function") callback({ success: true });
  });

  socket.on("player:move", raw => {
    const code = socket.data.room;
    const room = code && rooms.get(code);
    if (!room || !room.started || !room.players.has(socket.id)) return;
    if (!raw || !Number.isFinite(raw.x) || !Number.isFinite(raw.y)) return;
    const position = { x: Math.max(15, Math.min(785, raw.x)), y: Math.max(15, Math.min(505, raw.y)) };
    room.positions.set(socket.id, position);
    socket.to(code).emit("player:moved", { id: socket.id, ...position });
  });

  socket.on("room:leave", () => leaveRoom(socket));
  socket.on("disconnect", () => {
    leaveRoom(socket);
    console.log("Jugador desconectado:", socket.id);
  });
});

app.get("/", (req, res) => res.send("Zombie Survival Multiplayer ONLINE"));
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log("Servidor activo en puerto", PORT));
