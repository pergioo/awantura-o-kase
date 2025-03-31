import {
  updatePot,
  drawCategory,
  initPot,
  drawQuestion,
  runAnswering,
  toggleTimer,
  resetGame,
  initGame,
  getGame,
} from "@/features/game/actions";
import { Namespaces } from "@/app/api/socket/route";
import { getTeams } from "@/features/team/actions";

const gameSocketEvents = ({ game, teams }: Namespaces) => {
  game.on("connection", async (socket) => {
    console.log("✅ New connect to /game");

    game.emit("settedGame", await getGame());

    socket.on("updatePot", async (gameId, pot) => {
      const res = await updatePot(gameId, pot);
      game.emit("updatedPot", res.pot);
    });

    socket.on("initGame", async () => {
      const createdGame = await initGame();
      game.emit("settedGame", createdGame);
    });

    socket.on("drawCategory", async (gameId) => {
      const res = await drawCategory(gameId);
      game.emit("drawedCategory", res.winner, res.rest);
    });

    socket.on("initPot", async (gameId) => {
      const { pot } = await initPot(gameId);
      const updatedTeams = await getTeams();
      teams?.emit("init", updatedTeams);
      game.emit("updatedPot", pot);
    });

    socket.on("drawQuestion", async (gameId, categoryId) => {
      const question = await drawQuestion(gameId, categoryId);
      game.emit("drawedQuestion", question);
    });

    socket.on("runAnswering", async (gameId, showAnswers) => {
      const res = await runAnswering(gameId, showAnswers);
      game.emit("runnedAnswering", res.game, res.answers);
    });

    socket.on("toggleTimer", async (gameId) => {
      const updatedGame = await toggleTimer(gameId);
      game.emit("toggledTimer", updatedGame);
    });

    socket.on("resetGame", async (gameId, passPot) => {
      const updatedGame = await resetGame(gameId, passPot);
      game.emit("settedGame", updatedGame);
    });

    socket.on("disconnect", () => {
      console.log("❌ /game disconected");
    });
  });
};

export { gameSocketEvents };
