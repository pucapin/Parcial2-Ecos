const playersDb = require("../db/players.db");

const getPlayers = async (req, res) => {
  try {
    const players = playersDb.getAllPlayers();
    res.status(200).json(players);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getPlayer = async (req, res) => {
  const { socketId } = req.params;
  console.log("Looking for player:", socketId);
console.log("All current players:", playersDb.getAllPlayers());

  try {
    const player = playersDb.findPlayerById(socketId);
    if (!player) {
      return res.status(404).json({ error: "Player not found" });
    }
    res.status(200).json(player);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  getPlayers,
  getPlayer
};
