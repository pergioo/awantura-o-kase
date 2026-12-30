import type { Prisma } from "@prisma/client";

export type GameWithCategoryQuestion = Prisma.GameGetPayload<{
  include: {
    category: true;
    question: { include: { answers: true } };
  };
}>;

export type CategoryWithQuestionsWithAnswers = Prisma.CategoryGetPayload<{
  include: { questions: { include: { answers: true } } };
}>;

export type CategoryDraw = {
  key: number;
  winner: string;
  categories: string[];
};

export interface GameState {
  game: GameWithCategoryQuestion | null;
  draw: CategoryDraw | null;
  animateAnswerReveal: boolean;
  instantReveal: boolean;
  clockOffset: number;
  connected: boolean;
  error: string | null;
}

export interface GameSlice extends GameState {
  initGame: () => void;
  updatePot: (gameId: number, pot: number) => void;
  drawCategory: (gameId: number, categoryId?: number) => void;
  initPot: (gameId: number) => void;
  drawQuestion: (gameId: number) => void;
  runAnswering: (gameId: number) => void;
  showAnswers: (gameId: number, answered: boolean) => void;
  toggleTimer: (gameId: number) => void;
  revealAnswer: (gameId: number, animate: boolean) => void;
  finishRound: (
    gameId: number,
    options: { winnerId?: number; passPot?: boolean }
  ) => void;
  resetGame: () => void;
  clearError: () => void;
}

export interface GameSocketEvents {
  game: (game: GameWithCategoryQuestion | null, serverNow: number) => void;
  categoryDrawn: (winner: string, categories: string[]) => void;
  gameReset: () => void;
  errorMessage: (message: string) => void;
  initGame: () => void;
  updatePot: (gameId: number, pot: number) => void;
  drawCategory: (gameId: number, categoryId?: number) => void;
  initPot: (gameId: number) => void;
  drawQuestion: (gameId: number) => void;
  runAnswering: (gameId: number) => void;
  showAnswers: (gameId: number, answered: boolean) => void;
  toggleTimer: (gameId: number) => void;
  revealAnswer: (gameId: number, animate: boolean) => void;
  revealMode: (animate: boolean) => void;
  finishRound: (
    gameId: number,
    options: { winnerId?: number; passPot?: boolean }
  ) => void;
  resetGame: () => void;
}
