import { Player, Prisma, Team } from "@prisma/client";

export type TeamWithPlayers = Prisma.TeamGetPayload<{
  include: { players: true };
}>;

export type FormPlayer = Pick<Player, "name" | "isCapitan">;
export type FormTeam = Pick<Team, "color" | "name"> & {
  players: FormPlayer[];
};

export interface TeamState {
  teams: TeamWithPlayers[];
}

export interface TeamSlice extends TeamState {
  createTeam: (team: FormTeam) => void;
  updateTeamBalance: (teamId: number, count: number) => void;
  updateTeamAuction: (
    gameId: number,
    teamId: number,
    newInAuction: number
  ) => void;
  deleteTeam: (teamId: number) => void;
  restartTeam: (teamId: number) => void;
  resetTeamsAuction: () => void;
}

export interface TeamSocketEvents {
  init: (teams: TeamWithPlayers[]) => void;
  createTeam: (team: FormTeam) => void;
  createdTeam: (team: TeamWithPlayers) => void;
  updateTeamBalance: (teamId: number, count: number) => void;
  updatedTeamBalance: (teamId: number, count: number) => void;
  updateTeamAuction: (
    gameId: number,
    teamId: number,
    newInAuction: number
  ) => void;
  updatedTeamAuction: (teamId: number, newInAuction: number) => void;
  deleteTeam: (teamId: number) => void;
  deletedTeam: (teamId: number) => void;
  restartTeam: (teamId: number) => void;
  restartedTeam: (team: TeamWithPlayers) => void;
  resetTeamsAuction: () => void;
  resetedTeamsAuction: () => void;
}
