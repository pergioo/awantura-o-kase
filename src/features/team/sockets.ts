import {
  createTeam,
  deleteTeam,
  getTeams,
  resetTeamsAuction,
  restartTeam,
  updateTeamAuction,
  updateTeamBalance,
} from "@/features/team/actions";
import { getGame } from "@/features/game/actions";
import type { Namespaces } from "@/app/api/socket/route";
import { safe } from "@/lib/safeHandler";

const teamSocketEvents = ({ game, teams }: Namespaces) => {
  teams.on("connection", async (socket) => {
    const run = <A extends unknown[]>(action: (...args: A) => Promise<unknown>) =>
      safe(socket, async (...args: A) => {
        await action(...args);
        teams.emit("init", await getTeams());
      });

    socket.on("createTeam", run(createTeam));
    socket.on("deleteTeam", run(deleteTeam));
    socket.on("updateTeamBalance", run(updateTeamBalance));
    socket.on("restartTeam", run(restartTeam));
    socket.on("resetTeamsAuction", run(resetTeamsAuction));
    socket.on(
      "updateTeamAuction",
      run(async (gameId: number, teamId: number, bid: number) => {
        await updateTeamAuction(gameId, teamId, bid);
        game.emit("game", await getGame(), Date.now());
      })
    );

    await safe(socket, async () => {
      socket.emit("init", await getTeams());
    })();
  });
};

export { teamSocketEvents };
