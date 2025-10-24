import { navigateTo, socket } from "../app.js";

export default function LeaderBoard() {
  const app = document.getElementById("app");
  app.innerHTML = `
      <h1 id="game-status">Esperando que inicie el juego...</h1>
      <div id="screen1">
        <h2 id="user-count">Jugadores conectados:</h2>
        <ol id="user-list">
        </ol>
      </div>
      `;

  const userList = document.getElementById('user-list');
  const usersCount = document.getElementById('user-count');
  const gameStatus = document.getElementById('game-status');

  // ACtualizar la lista de usuarios
  socket.on("userJoined", (data) => {
    usersCount.innerHTML = `Jugadores conectados: ${data?.players.length || 0 }`
    userList.innerHTML = '';
    data.players.forEach(user => {
      const userEl = document.createElement('li');
      userEl.textContent = user.nickname;
      userList.appendChild(userEl);
    });
  });

function renderLeaderboard(data) {
  data.sort((a, b) => b.points - a.points);
  userList.innerHTML = '';

  data.forEach(user => {
    const userEl = document.createElement('li');
    userEl.innerHTML = `
      <div class="info">
        <span class="nickname">${user.nickname}</span>
        <span class="role">${user.role}</span>
        <span class="points">${user.points || 0} pts</span>
      </div>
    `;
    userList.appendChild(userEl);
  });
}
// Actualizar el leaderboard cuando cambian los puntos 
socket.on("leaderboardUpdate", renderLeaderboard);
// Al iniciar el juegoo
socket.on("gameStarted", (data) => {
  gameStatus.textContent = '¡Comenzó el juego!';
  renderLeaderboard(data);
});

socket.on("endGame", ({ winner, allPlayers }) => {
  navigateTo('/final', { winner, allPlayers });
});


}
