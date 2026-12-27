import type { GameSlice } from "@/features/game/types";
import { sockets } from "@/lib/socket";
import { createStore } from "@/store/createStore";

const socket = sockets.game;

const useGameState = createStore<GameSlice>({
  state: (set) => {
    socket.on("connect", () => set({ connected: true }));
    socket.on("disconnect", () => set({ connected: false }));
    socket.on("game", (game, serverNow) =>
      set({ game, clockOffset: serverNow - Date.now() })
    );
    socket.on("categoryDrawn", (winner, categories) =>
      set({ draw: { key: Date.now(), winner, categories } })
    );
    socket.on("errorMessage", (error) => set({ error }));
    sockets.teams.on("errorMessage", (error) => set({ error }));

    return {
      game: null,
      draw: null,
      clockOffset: 0,
      connected: false,
      error: null,

      initGame: () => socket.emit("initGame"),
      updatePot: (gameId, pot) => socket.emit("updatePot", gameId, pot),
      drawCategory: (gameId) => socket.emit("drawCategory", gameId),
      initPot: (gameId) => socket.emit("initPot", gameId),
      drawQuestion: (gameId) => socket.emit("drawQuestion", gameId),
      runAnswering: (gameId) => socket.emit("runAnswering", gameId),
      setShowAnswers: (gameId, show) =>
        socket.emit("setShowAnswers", gameId, show),
      toggleTimer: (gameId) => socket.emit("toggleTimer", gameId),
      revealAnswer: (gameId) => socket.emit("revealAnswer", gameId),
      finishRound: (gameId, options) =>
        socket.emit("finishRound", gameId, options),
      clearError: () => set({ error: null }),
    };
  },
});

export { useGameState };
