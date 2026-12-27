import {
  drawCategory,
  drawQuestion,
  finishRound,
  getGame,
  initGame,
  initPot,
  revealAnswer,
  runAnswering,
  setShowAnswers,
  toggleTimer,
  updatePot,
} from "@/features/game/actions";
import type { Namespaces } from "@/app/api/socket/route";
import { getTeams } from "@/features/team/actions";
import { safe } from "@/lib/safeHandler";

const gameSocketEvents = ({ game, teams }: Namespaces) => {
  // Po każdej zmianie wysyłamy cały stan - ekrany nie mogą się rozjechać.
  const broadcast = async () => {
    game.emit("game", await getGame(), Date.now());
    teams.emit("init", await getTeams());
  };

  game.on("connection", async (socket) => {
    const run = <A extends unknown[]>(action: (...args: A) => Promise<unknown>) =>
      safe(socket, async (...args: A) => {
        await action(...args);
        await broadcast();
      });

    socket.on("initGame", run(initGame));
    socket.on("updatePot", run(updatePot));
    socket.on("initPot", run(initPot));
    socket.on("drawQuestion", run(drawQuestion));
    socket.on("runAnswering", run(runAnswering));
    socket.on("setShowAnswers", run(setShowAnswers));
    socket.on("toggleTimer", run(toggleTimer));
    socket.on("revealAnswer", run(revealAnswer));
    socket.on("finishRound", run(finishRound));
    socket.on(
      "drawCategory",
      run(async (gameId: number) => {
        const { winner, categories } = await drawCategory(gameId);
        game.emit("categoryDrawn", winner, categories);
      })
    );

    await safe(socket, async () => {
      socket.emit("game", await getGame(), Date.now());
    })();
  });
};

export { gameSocketEvents };
