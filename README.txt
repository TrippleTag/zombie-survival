ZOMBIE SURVIVAL - MULTIJUGADOR FASE 1

ESTA VERSION CONSERVA EL JUEGO ORIGINAL Y AÑADE:
- Salas privadas de 2 jugadores mediante código.
- Dos personajes visibles en ambas pantallas.
- Cada jugador controla únicamente su propio personaje.
- La posición se sincroniza en tiempo real mediante Socket.IO.
- Si un jugador abandona la sala, su personaje desaparece del otro cliente.

IMPORTANTE: esta es la primera fase de multijugador. El mundo de juego todavía NO es compartido: zombis, oleadas, armas, proyectiles, experiencia, monedas y vida se calculan por separado en cada navegador. Esta entrega sincroniza los personajes y sus movimientos, no toda la simulación.

PUBLICACIÓN
1. Sube el contenido de la carpeta zombie-survival (index.html y server/) a tu repositorio.
2. GitHub Pages debe servir el index.html desde la raíz o desde la carpeta que hayas configurado.
3. Render debe desplegar la carpeta server. Si el servicio ya apunta a server/, basta con actualizar el repositorio y esperar al redeploy.
4. La URL del backend configurada en index.html es:
   https://zombie-survival-server-j0ng.onrender.com

Para probarlo, abre el juego en dos navegadores/dispositivos, crea una sala en uno, introduce el código en el otro e inicia desde el anfitrión.
