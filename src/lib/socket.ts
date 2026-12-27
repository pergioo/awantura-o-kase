import { io, Socket } from "socket.io-client";

import { GameSocketEvents } from "@/features/game/types";
import { TeamSocketEvents } from "@/features/team/types";

const isBrowser = typeof window !== "undefined";
// Domyślnie ten sam host co strona - działa w sieci lokalnej bez konfiguracji.
const host =
  process.env.NEXT_PUBLIC_LOCALHOST ??
  (isBrowser ? `${window.location.protocol}//${window.location.hostname}` : "");

const newSocket = (namespace: string) =>
  io(`${host}:3001/${namespace}`, {
    path: "/api/socket",
    autoConnect: isBrowser,
  });

const sockets = {
  teams: newSocket("teams") as Socket<TeamSocketEvents, TeamSocketEvents>,
  game: newSocket("game") as Socket<GameSocketEvents, GameSocketEvents>,
};

export type SocketEvents = TeamSocketEvents & GameSocketEvents;
export { sockets };
