import type { TeamSlice } from "@/features/team/types";
import { sockets } from "@/lib/socket";
import { createStore } from "@/store/createStore";

const socket = sockets.teams;

const useTeamState = createStore<TeamSlice>({
  state: (set) => {
    socket.on("init", (teams) => set({ teams }));

    return {
      teams: [],
      createTeam: (team) => socket.emit("createTeam", team),
      updateTeamBalance: (teamId, amount) =>
        socket.emit("updateTeamBalance", teamId, amount),
      updateTeamAuction: (gameId, teamId, bid) =>
        socket.emit("updateTeamAuction", gameId, teamId, bid),
      deleteTeam: (teamId) => socket.emit("deleteTeam", teamId),
      restartTeam: (teamId) => socket.emit("restartTeam", teamId),
      resetTeamsAuction: () => socket.emit("resetTeamsAuction"),
    };
  },
});

export { useTeamState };
