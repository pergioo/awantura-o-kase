import { Answer, Category, Game, Prisma, Question } from "@prisma/client";

export type GameWithCategoryQuestionInclude = {
  include: {
    category: true;
    question: {
      include: {
        answers: true;
      };
    };
  };
};

export type GameWithCategoryQuestion =
  Prisma.GameGetPayload<GameWithCategoryQuestionInclude>;

export type CategoryWithQuestionsWithAnswers = Prisma.CategoryGetPayload<{
  include: {
    questions: {
      include: {
        answers: true;
      };
    };
  };
}>;

export type QuestionWithAnswers = Prisma.QuestionGetPayload<{
  include: {
    answers: true;
  };
}>;

export type QuestionObject = {
  a: Answer;
  b: Answer;
  c: Answer;
  d: Answer;
};

export interface GameState {
  drawingCategories: Category[];
  game: GameWithCategoryQuestion | null;
  isCorrectAnswer: boolean;
}

export interface GameSlice extends GameState {
  updatePot: (gameId: number, pot: number) => void;
  initGame: () => void;
  drawCategory: (gameId: number) => void;
  initPot: (gameId: number) => void;
  drawQuestion: (gameId: number, categoryId: number) => void;
  runAnswering: (gameId: number, showAnswers: boolean) => void;
  toggleTimer: (gameId: number) => void;
  showCorrectAnswer: () => void;
  resetGame: (gameId: number, passPot?: boolean) => void;
}

export interface GameSocketEvents {
  settedGame: (game: GameWithCategoryQuestion | null) => void;
  updatePot: (gameId: number, pot: number) => void;
  updatedPot: (pot: number) => void;
  initGame: () => void;
  drawCategory: (gameId: number) => void;
  drawedCategory: (winCategory: Category, restCategories: Category[]) => void;
  initPot: (gameId: number) => void;
  drawQuestion: (gameId: number, categoryId: number) => void;
  drawedQuestion: (question: Question) => void;
  runAnswering: (gameId: number, showAnswers: boolean) => void;
  runnedAnswering: (game: Game, answers: Answer[] | undefined) => void;
  toggleTimer: (gameId: number) => void;
  toggledTimer: (game: Game) => void;
  showedCorrectAnswer: () => void;
  resetGame: (gameId: number, passPot: boolean) => void;
  resetedGame: (game: GameWithCategoryQuestion) => void;
}
