import { Game } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { ROUND_COST } from "@/lib/constans";
import { drawNumbers } from "@/lib/drawNumbers";
import { GameWithCategoryQuestionInclude } from "@/features/game/types";
import { shuffleTab } from "@/lib/shuffleTab";

const gameWithCategoryQuestion: GameWithCategoryQuestionInclude = {
  include: {
    category: true,
    question: {
      include: {
        answers: true,
      },
    },
  },
};

const getGame = async () =>
  await prisma.game.findFirst({
    where: {
      finished: false,
    },
    include: {
      ...gameWithCategoryQuestion.include,
    },
  });

const initGame = async (initPot = 0) =>
  await prisma.game.create({
    data: {
      pot: initPot,
      isAnswerTime: false,
      showAnswers: false,
      finished: false,
    },
    include: {
      ...gameWithCategoryQuestion.include,
    },
  });

const updatePot = async (gameId: number, pot: number) =>
  await prisma.game.update({
    where: {
      id: gameId,
    },
    data: {
      pot,
    },
    select: {
      pot: true,
    },
  });

const drawCategory = async (gameId: number) =>
  await prisma.$transaction(async (tx) => {
    const categories = await tx.category.findMany({
      select: { id: true },
    });

    const candidatesCount = Math.min(categories.length, 10);
    const candidatesIndexes = drawNumbers(
      0,
      categories.length - 1,
      candidatesCount
    );
    const ids = candidatesIndexes.map((index) => categories[index].id);
    const drawedCategories = await tx.category.findMany({
      where: {
        id: {
          in: ids,
        },
      },
    });

    const winnerIndex = Math.floor(Math.random() * candidatesCount);
    const winner = drawedCategories[winnerIndex];
    const rest = drawedCategories.splice(winnerIndex, 1);

    await tx.game.update({
      where: { id: gameId },
      data: {
        categoryId: winner.id,
      },
    });

    return {
      winner,
      rest,
    };
  });

const initPot = async (gameId: number) =>
  await prisma.$transaction(async (tx) => {
    const eligibleTeamsWhere = {
      balance: { gt: ROUND_COST },
    };

    const teamsCount = await tx.team.count({
      where: eligibleTeamsWhere,
      orderBy: {
        createdAt: "asc",
      },
    });

    const pot = teamsCount * ROUND_COST;

    const updatedGame = await tx.game.update({
      where: {
        id: gameId,
      },
      data: {
        pot: {
          increment: pot,
        },
      },
      select: {
        pot: true,
      },
    });

    await tx.team.updateMany({
      where: eligibleTeamsWhere,
      data: {
        balance: {
          decrement: ROUND_COST,
        },
        inAuction: {
          increment: ROUND_COST,
        },
      },
    });

    return { pot: updatedGame.pot };
  });

const drawQuestion = async (gameId: number, categoryId: number) =>
  await prisma.$transaction(async (tx) => {
    const category = await tx.category.findUnique({
      where: { id: categoryId },
      select: {
        questions: {
          select: {
            id: true,
          },
        },
      },
    });
    if (!category) throw new Error("Taka kategoria nie istnieje.");
    const { questions } = category;
    const drawedQuestionId =
      questions[Math.round(Math.random() * questions.length)].id;
    const drawedQuestion = await tx.question.findUnique({
      where: { id: drawedQuestionId },
    });
    if (!drawedQuestion) throw new Error("Takie pytanie nie istnieje.");

    await tx.game.update({
      where: { id: gameId },
      data: {
        questionId: drawedQuestion.id,
      },
    });

    return drawedQuestion;
  });

const runAnswering = async (gameId: number, showAnswers: boolean) =>
  await prisma.$transaction(async (tx) => {
    const currentDate = new Date();
    currentDate.setMinutes(currentDate.getMinutes() + 1);
    const game = await tx.game.update({
      where: {
        id: gameId,
      },
      data: {
        isAnswerTime: true,
        showAnswers,
        answerEndTimestamp: currentDate,
      },
    });
    if (!game) throw new Error("Taka gra nie istnieje");
    if (!game.questionId)
      throw new Error("Nie ma w tej grze wybranej kategorii.");
    if (showAnswers) {
      const answers = await tx.question.findUnique({
        where: {
          id: game.questionId,
        },
        select: {
          answers: true,
        },
      });
      if (!answers) throw new Error("Nie ma takiego pytania.");
      shuffleTab(answers.answers);
      return { game, answers: answers.answers };
    }
    return { game };
  });

const toggleTimer = async (gameId: number) =>
  await prisma.$transaction(async (tx) => {
    const game = await tx.game.findUnique({ where: { id: gameId } });
    if (!game) throw new Error("Gra nie istnieje.");
    let response: Game;

    if (!game.answerEndTimestamp)
      throw new Error("Odpowiedź nie wystartowała.");
    if (game.isAnswerTime) {
      const answerDate = new Date(game.answerEndTimestamp);
      const currentDate = new Date();
      const leftTime = Math.floor(
        (answerDate.getTime() - currentDate.getTime()) / 1000
      );

      response = await tx.game.update({
        where: {
          id: gameId,
        },
        data: {
          isAnswerTime: false,
          answerSecondsLeft: leftTime,
        },
      });
    } else {
      if (!game.answerSecondsLeft) throw new Error("Runda dalej trwa.");
      const answerDate = new Date();
      answerDate.setSeconds(answerDate.getSeconds() + game.answerSecondsLeft);

      response = await tx.game.update({
        where: {
          id: gameId,
        },
        data: {
          isAnswerTime: true,
          answerEndTimestamp: answerDate,
          answerSecondsLeft: null,
        },
      });
    }

    return response;
  });

const resetGame = async (gameId: number, passPot: boolean) => {
  const oldGame = await prisma.game.update({
    where: {
      id: gameId,
    },
    data: {
      finished: true,
    },
    select: {
      pot: true,
    },
  });
  if (!oldGame) throw new Error("Gra nie istnieje.");

  return await initGame(passPot ? oldGame.pot : undefined);
};

export {
  getGame,
  initGame,
  updatePot,
  drawCategory,
  initPot,
  drawQuestion,
  runAnswering,
  toggleTimer,
  resetGame,
};
