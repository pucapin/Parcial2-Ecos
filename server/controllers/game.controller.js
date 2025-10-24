const playersDb = require("../db/players.db");
const {
  emitEvent,
  emitToSpecificClient,
} = require("../services/socket.service");

//unirse al juego
const joinGame = async (req, res) => {
  try {
    const { nickname, socketId } = req.body;
    playersDb.addPlayer(nickname, socketId);

    const gameData = playersDb.getGameData();
    emitEvent("userJoined", gameData);

    res.status(200).json({ success: true, players: gameData.players });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
//iniciar el juego
const startGame = async (req, res) => {
  try {
    const playersWithRoles = playersDb.assignPlayerRoles();
    const allPlayers = playersDb.getAllPlayers();
    emitEvent("gameStarted", allPlayers);
    playersWithRoles.forEach((player) => {
      emitToSpecificClient(player.id, "startGame", player.role, player.points);
    });


    res.status(200).json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const resetGame = async (req, res) => {
  try {
    const players = await playersDb.getAllPlayers();
    players.forEach(player => {
      player.points = 0;
    });
    players.forEach(player => {
      emitToSpecificClient(player.id, "resetGame", { nickname: player.nickname, role: player.role, players: players});
    });
    emitEvent("resettedGame");
    res.json({ success: true });
  } catch (err) {
    console.error('Error in resetGame:', err);
    res.status(500).json({ success: false, error: err.message });
  }
}


const updateBoardPoints = (playerId, newPoints) => {
  const player = playersDb.updatePoints(playerId, newPoints);
  if (!player) return;

  const allPlayers = playersDb.getAllPlayers();
  emitEvent("leaderboardUpdate", allPlayers);
};

const checkForWinner = () => {
  const allPlayers = playersDb.getAllPlayers();
  const winner = allPlayers.find((p) => p.points >= 100);
  console.log(winner)
  if(!winner) return;

  emitEvent("endGame", {
    winner: winner.nickname,
    allPlayers: allPlayers
  });
}


const notifyMarco = async (req, res) => {
  try {
    const { socketId } = req.body;

    const rolesToNotify = playersDb.findPlayersByRole([
      "polo",
      "polo-especial",
    ]);

    rolesToNotify.forEach((player) => {
      emitToSpecificClient(player.id, "notification", {
        message: "Marco!!!",
        userId: socketId,
      });
    });

    res.status(200).json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const notifyPolo = async (req, res) => {
  try {
    const { socketId } = req.body;

    const rolesToNotify = playersDb.findPlayersByRole("marco");

    rolesToNotify.forEach((player) => {
      emitToSpecificClient(player.id, "notification", {
        message: "Polo!!",
        userId: socketId,
      });
    });

    res.status(200).json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const selectPolo = async (req, res) => {
  try {
    const { socketId, poloId } = req.body;

    const myUser = playersDb.findPlayerById(socketId);
    const poloSelected = playersDb.findPlayerById(poloId);
    const allPlayers = playersDb.getAllPlayers();
    const specialPolo = playersDb.findPlayersByRole("polo-especial")[0];
    console.log(specialPolo)

    if (poloSelected.role === "polo-especial") {

      
      updateBoardPoints(myUser.id, 50);

      updateBoardPoints(specialPolo.id, -10);
      console.log("After updating special polo:");
      console.log(playersDb.findPlayerById(specialPolo.id));

      checkForWinner();

      allPlayers.forEach((player) => {
        emitToSpecificClient(player.id, "notifyGameOver", {
          message: `El marco ${myUser.nickname} ha ganado, ${poloSelected.nickname} ha sido capturado`,
        });
      });

    } else {
      updateBoardPoints(myUser.id, -10);
      updateBoardPoints(specialPolo.id, 10);

      checkForWinner();


      allPlayers.forEach((player) => {
        emitToSpecificClient(player.id, "notifyGameOver", {
          message: `El marco ${myUser.nickname} ha perdido`,
        });
      });
    }

    res.status(200).json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  joinGame,
  startGame,
  notifyMarco,
  notifyPolo,
  selectPolo,
  resetGame
};
