import type { GameSlice } from "@/features/game/types";
import { sockets } from "@/lib/socket";
import { createStore } from "@/store/createStore";

const socket = sockets.game;

const useGameState = createStore<GameSlice>({
  state: (set) => {
    socket.on("connect", () => set({ connected: true }));
    socket.on("disconnect", () => set({ connected: false }));
    socket.on("game", (game, serverNow) =>
      set((state) => ({
        game,
        clockOffset: serverNow - Date.now(),
        animateAnswerReveal: !!(
          !state.instantReveal &&
          game?.answerRevealed &&
          state.game &&
          state.game.id === game.id &&
          state.game.questionId === game.questionId &&
          (!state.game.answerRevealed || state.animateAnswerReveal)
        ),
      }))
    );
    socket.on("revealMode", (animate) => set({ instantReveal: !animate }));
    socket.on("categoryDrawn", (winner, categories) =>
      set({ draw: { key: Date.now(), winner, categories } })
    );
    socket.on("gameReset", () =>
      set({ draw: null, animateAnswerReveal: false, instantReveal: false })
    );
    socket.on("errorMessage", (error) => set({ error }));
    sockets.teams.on("errorMessage", (error) => set({ error }));

    return {
      game: null,
      draw: null,
      animateAnswerReveal: false,
      instantReveal: false,
      clockOffset: 0,
      connected: false,
      error: null,

      initGame: () => socket.emit("initGame"),
      updatePot: (gameId, pot) => socket.emit("updatePot", gameId, pot),
      drawCategory: (gameId, categoryId) =>
        categoryId !== undefined
          ? socket.emit("drawCategory", gameId, categoryId)
          : socket.emit("drawCategory", gameId),
      initPot: (gameId) => socket.emit("initPot", gameId),
      drawQuestion: (gameId) => socket.emit("drawQuestion", gameId),
      runAnswering: (gameId) => socket.emit("runAnswering", gameId),
      showAnswers: (gameId, answered) =>
        socket.emit("showAnswers", gameId, answered),
      toggleTimer: (gameId) => socket.emit("toggleTimer", gameId),
      revealAnswer: (gameId, animate) =>
        socket.emit("revealAnswer", gameId, animate),
      finishRound: (gameId, options) =>
        socket.emit("finishRound", gameId, options),
      resetGame: () => socket.emit("resetGame"),
      clearError: () => set({ error: null }),
    };
  },
});

export { useGameState };
