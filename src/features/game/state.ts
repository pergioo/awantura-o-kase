import { GameSlice } from "@/features/game/types";
import { sockets } from "@/lib/socket";
import { createStore } from "@/store/createStore";

const socket = sockets.game;

const useGameState = createStore<GameSlice>({
  state: (set) => {
    socket.on("settedGame", (game) => {
      if (game)
        set(() => ({
          game,
          isCorrectAnswer: false,
        }));
    });

    socket.on("updatedPot", (pot) => {
      set((state) => {
        if (!state.game) return state;
        return {
          game: {
            ...state.game,
            pot,
          },
        };
      });
    });

    socket.on("drawedCategory", (winCategory, restCategories) => {
      set((state) => {
        if (!state.game) return state;
        return {
          game: {
            ...state.game,
            category: winCategory,
            categoryId: winCategory.id,
          },
          drawingCategories: restCategories,
        };
      });
    });

    socket.on("drawedQuestion", (question) => {
      set((state) => {
        if (!state.game) return state;
        return {
          game: {
            ...state.game,
            question: {
              ...question,
              answers: [],
            },
          },
        };
      });
    });

    socket.on("runnedAnswering", (game, answers) => {
      set((state) => {
        if (!state.game || !state.game.question) return state;
        const newGame = {
          ...state.game,
          ...game,
        };
        if (!answers) return { game: newGame };
        return {
          game: {
            ...newGame,
            question: {
              ...state.game.question,
              answers,
            },
          },
        };
      });
    });

    socket.on("toggledTimer", (game) => {
      set((state) => {
        if (!state.game) return state;
        return {
          game: {
            ...state.game,
            ...game,
          },
        };
      });
    });

    socket.on("showedCorrectAnswer", () => {
      set(() => ({
        isCorrectAnswer: true,
      }));
    });

    return {
      drawingCategories: [],
      game: null,
      isCorrectAnswer: false,

      initGame: () => {
        socket.emit("initGame");
      },
      updatePot: (gameId, pot) => {
        socket.emit("updatePot", gameId, pot);
      },
      drawCategory: (gameId) => {
        socket.emit("drawCategory", gameId);
      },
      initPot: (gameId) => {
        socket.emit("initPot", gameId);
      },
      drawQuestion: (gameId, categoryId) => {
        socket.emit("drawQuestion", gameId, categoryId);
      },
      runAnswering: (gameId, showAnswers) => {
        socket.emit("runAnswering", gameId, showAnswers);
      },
      toggleTimer: (gameId) => {
        socket.emit("toggleTimer", gameId);
      },
      showCorrectAnswer: () => {
        socket.emit("showedCorrectAnswer");
      },
      resetGame: (gameId, passPot = false) => {
        socket.emit("resetGame", gameId, passPot);
      },
    };
  },
});

export { useGameState };
