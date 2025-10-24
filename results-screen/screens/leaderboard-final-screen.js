import { navigateTo, makeRequest } from "../app.js";

export default function FinalResults(data) {
  const app = document.getElementById("app");
  app.innerHTML = `
      <div id="screen1">
        <h1 id="winner">Winner: ${data.winner}</h1>
        <button id="order-ABC">Ordenar Alfabéticamente</button>
        <ol id="user-list">
        </ol>
        <button id="reset-btn">Reiniciar juego</button>
      </div>
        `;
  const playerList = data.allPlayers;
  const userList = document.getElementById('user-list');
  const orderABC = document.getElementById('order-ABC');
  const resetBtn = document.getElementById("reset-btn");


  function renderLeaderboard(players) {
    players.sort((a, b) => b.points - a.points);
    userList.innerHTML = '';

    players.forEach(user => {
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

  orderABC.addEventListener('click', () => {
      userList.innerHTML = '';

      playerList.sort(function (a, b) {
        if (a.nickname < b.nickname) {
          return -1;
        }
        if (a.nickname > b.nickname) {
          return 1;
        }
        return 0;
      });

      playerList.forEach(user => {
        const userEl = document.createElement('li');
        userEl.innerHTML = `
        <div class="info">
          <span class="nickname">${user.nickname}</span>
          <span class="role">${user.role}</span>
          <span class="points">${user.points || 0} pts</span>
        </div>
      `;
        userList.appendChild(userEl);
      })
      
  })

  resetBtn.addEventListener("click", async () => {
    await makeRequest("/api/game/reset", "POST");
    navigateTo('/');
    });
  renderLeaderboard(playerList);

}
