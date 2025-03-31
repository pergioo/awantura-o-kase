import { NextResponse } from "next/server";
import { Namespace, Server } from "socket.io";
import { createServer } from "http";
import { Server as NetServer } from "http";

import { SocketEvents } from "@/lib/socket";
import { teamSocketEvents } from "@/features/team/sockets";
import { gameSocketEvents } from "@/features/game/sockets";
import { TeamSocketEvents } from "@/features/team/types";
import { GameSocketEvents } from "@/features/game/types";

let io: Server<SocketEvents, SocketEvents> | null = null;

interface Namespaces {
  teams: Namespace<TeamSocketEvents, TeamSocketEvents>;
  game: Namespace<GameSocketEvents, GameSocketEvents>;
}

const GET = () => {
  if (!io) {
    console.log("🎉 Server started!");

    const httpServer: NetServer = createServer();
    io = new Server(httpServer, {
      path: "/api/socket",
      cors: {
        origin: "*",
      },
    });

    const namespaces: Namespaces = {
      teams: io.of("/teams"),
      game: io.of("/game"),
    };
    teamSocketEvents(namespaces);
    gameSocketEvents(namespaces);

    httpServer.listen(3001, "0.0.0.0", () =>
      console.log("🚀 WebSocket started on port 3001")
    );
  }
  return new NextResponse();
};

export type { Namespaces };
export { GET };
