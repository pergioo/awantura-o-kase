import { TeamSlice } from "@/features/team/types";
import { sockets } from "@/lib/socket";
import { createStore } from "@/store/createStore";

const socket = sockets.teams;

const useTeamState = createStore<TeamSlice>({
  state: (set) => {
    socket.on("init", (teams) => {
      set(() => ({
        teams,
      }));
    });

    socket.on("createdTeam", (team) => {
      set((state) => ({
        teams: [...state.teams, team],
      }));
    });

    socket.on("deletedTeam", (teamId) => {
      set((state) => ({
        teams: state.teams.filter((t) => t.id !== teamId),
      }));
    });

    socket.on("updatedTeamBalance", (teamId, count) => {
      set((state) => ({
        teams: state.teams.map((t) =>
          t.id === teamId ? { ...t, balance: t.balance + count } : t
        ),
      }));
    });

    socket.on("updatedTeamAuction", (teamId, newInAuction) => {
      set((state) => ({
        teams: state.teams.map((t) =>
          t.id === teamId
            ? {
                ...t,
                inAuction: newInAuction,
                balance: t.balance + t.inAuction - newInAuction,
              }
            : t
        ),
      }));
    });

    socket.on("restartedTeam", (team) => {
      set((state) => ({
        teams: state.teams.map((t) => (t.id === team.id ? team : t)),
      }));
    });

    socket.on("resetedTeamsAuction", () => {
      set((state) => ({
        teams: state.teams.map((t) => ({ ...t, inAuction: 0 })),
      }));
    });

    return {
      teams: [],
      createTeam: (team) => {
        socket.emit("createTeam", team);
      },
      updateTeamBalance: (teamId, count) => {
        socket.emit("updateTeamBalance", teamId, count);
      },
      updateTeamAuction: (gameId, teamId, newInAuction) => {
        socket.emit("updateTeamAuction", gameId, teamId, newInAuction);
      },
      deleteTeam: (teamId) => {
        socket.emit("deleteTeam", teamId);
      },
      restartTeam: (teamId) => {
        socket.emit("restartTeam", teamId);
      },
      resetTeamsAuction: () => {
        socket.emit("resetTeamsAuction");
      },
    };
  },
});

export { useTeamState };
