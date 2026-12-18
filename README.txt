ZOMBIE SURVIVAL — PAQUETE MULTIJUGADOR (FASE SALAS)

ESTRUCTURA
- index.html: juego original + menú para crear/unirse a salas.
- server/package.json y server/server.js: servidor Socket.IO para Render.

GITHUB PAGES
1. Sube index.html a la raíz del repositorio de GitHub Pages.

RENDER
1. Root Directory: server
2. Runtime: Node
3. Build Command: npm install
4. Start Command: npm start

IMPORTANTE
Esta versión implementa conexión, salas privadas de 6 caracteres, límite de 2 jugadores, actualización de la sala e inicio sincronizado. Al iniciar, ambos clientes abren el juego, pero el mundo de juego (posiciones, zombis, disparos, vida, XP y mejoras) todavía no está sincronizado entre jugadores. Eso requiere la siguiente fase de programación multijugador. El juego individual original se conserva.

URL DE RENDER CONFIGURADA EN index.html:
https://zombie-survival-server-j0ng.onrender.com
