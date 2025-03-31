import {
  createTeam,
  deleteTeam,
  getTeams,
  resetTeamsAuction,
  restartTeam,
  updateTeamAuction,
  updateTeamBalance,
} from "@/features/team/actions";
import { TeamWithPlayers } from "@/features/team/types";
import { Namespaces } from "@/app/api/socket/route";

const teamSocketEvents = ({ game, teams }: Namespaces) => {
  teams.on("connection", async (socket) => {
    console.log("✅ New connect to /teams");

    teams.emit("init", await getTeams());

    socket.on("createTeam", async (team) => {
      const newTeam: TeamWithPlayers = await createTeam(team);
      teams.emit("createdTeam", newTeam);
    });

    socket.on("deleteTeam", async (teamId) => {
      await deleteTeam(teamId);
      teams.emit("deletedTeam", teamId);
    });

    socket.on("updateTeamBalance", async (teamId, count) => {
      await updateTeamBalance(teamId, count);
      teams.emit("updatedTeamBalance", teamId, count);
    });

    socket.on("updateTeamAuction", async (gameId, teamId, newInAuction) => {
      const pot = await updateTeamAuction(gameId, teamId, newInAuction);
      game.emit("updatedPot", pot);
      teams.emit("updatedTeamAuction", teamId, newInAuction);
    });

    socket.on("restartTeam", async (teamId) => {
      const updatedTeam = await restartTeam(teamId);
      teams.emit("restartedTeam", updatedTeam);
    });

    socket.on("resetTeamsAuction", async () => {
      await resetTeamsAuction();
      teams.emit("resetedTeamsAuction");
    });

    socket.on("disconnect", () => {
      console.log("❌ /teams disconected");
    });
  });
};

export { teamSocketEvents };
