import { makeRequest, navigateTo, socket, gameHasEnded } from "../app.js";

export default function renderGameOverScreen(data) {
  const app = document.getElementById("app");
  app.innerHTML = `
    <div id="game-over">
      <h1>Game Over</h1>
      <h2 id="game-result">${data.message}</h2>
      <p id="point-contain">Points: </p>
      <button id="restart-button">Restart game</button>
    </div>
  `;
  if (gameHasEnded) return;

  const pointContain = document.getElementById('point-contain');
  const restartButton = document.getElementById("restart-button");


  const getPlayerPoints = async (id) => {
  const data = await makeRequest(`/api/players/${id}`);
  pointContain.textContent = 'Points: ' + data.points;
};

  getPlayerPoints(socket.id);

  restartButton.addEventListener("click", async () => {
    await makeRequest("/api/game/start", "POST");
  });

  // Keep the socket.on listener for game start event
  socket.on("startGame", (role) => {
    if (gameHasEnded) return;
    navigateTo("/game", { nickname: data.nickname, role });
  });



}
