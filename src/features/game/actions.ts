import { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { ANSWER_SECONDS, INIT_BALANCE, ROUND_COST } from "@/lib/constans";
import { GameError } from "@/lib/errors";

const include = {
  category: true,
  question: { include: { answers: { orderBy: { id: "asc" } } } },
} satisfies Prisma.GameInclude;

const getGame = () =>
  prisma.game.findFirst({
    where: { finished: false },
    orderBy: { id: "desc" },
    include,
  });

const createGame = (tx: Prisma.TransactionClient, pot = 0) =>
  tx.game.create({
    data: { pot, isAnswerTime: false, showAnswers: false, finished: false },
  });

const findActiveGame = async (tx: Prisma.TransactionClient, gameId: number) => {
  const game = await tx.game.findUnique({ where: { id: gameId } });
  if (!game || game.finished)
    throw new GameError("Ta runda już się skończyła.");
  return game;
};

const unusedQuestions = async (tx: Prisma.TransactionClient) => {
  const used = await tx.question.findMany({
    where: { Game: { some: {} } },
    select: { title: true },
  });
  return {
    Game: { none: {} },
    title: { notIn: used.map((question) => question.title) },
  } satisfies Prisma.QuestionWhereInput;
};

const initGame = () =>
  prisma.$transaction(async (tx) => {
    const active = await tx.game.findFirst({ where: { finished: false } });
    if (!active) await createGame(tx);
  });

const updatePot = (gameId: number, pot: number) =>
  prisma.$transaction(async (tx) => {
    if (!Number.isInteger(pot) || pot < 0)
      throw new GameError("Pula musi być liczbą całkowitą, minimum 0.");
    await findActiveGame(tx, gameId);
    await tx.game.update({ where: { id: gameId }, data: { pot } });
  });

const drawCategory = (gameId: number, categoryId?: number | null) =>
  prisma.$transaction(async (tx) => {
    const game = await findActiveGame(tx, gameId);
    if (game.questionId)
      throw new GameError("Pytanie jest już wylosowane w tej rundzie.");

    const categories = await tx.category.findMany();
    const available = await tx.category.findMany({
      where: { questions: { some: await unusedQuestions(tx) } },
    });
    if (!available.length)
      throw new GameError("Brak kategorii z niewykorzystanymi pytaniami.");

    let winner = available[Math.floor(Math.random() * available.length)];
    if (categoryId != null) {
      if (!Number.isInteger(categoryId) || categoryId <= 0)
        throw new GameError("Nieprawidłowe ID kategorii.");
      const selected = available.find((category) => category.id === categoryId);
      if (!selected)
        throw new GameError(
          "Wybrana kategoria nie istnieje lub nie ma już nowych pytań.",
        );
      winner = selected;
    }

    await tx.game.update({
      where: { id: gameId },
      data: { categoryId: winner.id },
    });

    return {
      winner: winner.title,
      categories: categories.map((category) => category.title),
    };
  });

const initPot = (gameId: number) =>
  prisma.$transaction(async (tx) => {
    const game = await findActiveGame(tx, gameId);
    if (game.entryPaid)
      throw new GameError("Wpisowe w tej rundzie zostało już pobrane.");

    const where = { balance: { gte: ROUND_COST } };
    const teamsCount = await tx.team.count({ where });
    if (!teamsCount)
      throw new GameError("Żadna drużyna nie ma środków na wpisowe.");

    await tx.team.updateMany({
      where,
      data: {
        balance: { decrement: ROUND_COST },
        inAuction: { increment: ROUND_COST },
      },
    });
    await tx.game.update({
      where: { id: gameId },
      data: { entryPaid: true, pot: { increment: teamsCount * ROUND_COST } },
    });
  });

const drawQuestion = (gameId: number) =>
  prisma.$transaction(async (tx) => {
    const game = await findActiveGame(tx, gameId);
    if (!game.categoryId) throw new GameError("Najpierw wylosuj kategorię.");
    if (game.answerRevealed)
      throw new GameError("Odpowiedź jest już odkryta - zakończ rundę.");

    const questions = await tx.question.findMany({
      where: { categoryId: game.categoryId, ...(await unusedQuestions(tx)) },
      select: { id: true },
    });
    if (!questions.length)
      throw new GameError("W tej kategorii nie ma już nowych pytań.");

    if (game.questionId) {
      await tx.game.create({
        data: {
          pot: 0,
          categoryId: game.categoryId,
          questionId: game.questionId,
          isAnswerTime: false,
          showAnswers: false,
          finished: true,
        },
      });
    }

    const { id } = questions[Math.floor(Math.random() * questions.length)];
    await tx.game.update({
      where: { id: gameId },
      data: {
        questionId: id,
        showAnswers: false,
        isAnswerTime: false,
        answerEndTimestamp: null,
        answerSecondsLeft: null,
      },
    });
  });

const runAnswering = (gameId: number) =>
  prisma.$transaction(async (tx) => {
    const game = await findActiveGame(tx, gameId);
    if (!game.questionId) throw new GameError("Najpierw wylosuj pytanie.");

    await tx.game.update({
      where: { id: gameId },
      data: {
        isAnswerTime: true,
        answerRevealed: false,
        answerSecondsLeft: null,
        answerEndTimestamp: new Date(Date.now() + ANSWER_SECONDS * 1000),
      },
    });
  });

// answered: the team already gave its answer, so freeze the time instead of restarting it
const showAnswers = (gameId: number, answered: boolean) =>
  prisma.$transaction(async (tx) => {
    const game = await findActiveGame(tx, gameId);
    if (!game.questionId) throw new GameError("Najpierw wylosuj pytanie.");
    if (game.showAnswers) return;
    const end = game.answerRevealed ? null : game.answerEndTimestamp;
    const stop = answered && game.isAnswerTime && end;
    const restart = !answered && end;
    await tx.game.update({
      where: { id: gameId },
      data: {
        showAnswers: true,
        ...(stop && {
          isAnswerTime: false,
          answerSecondsLeft: Math.max(
            0,
            Math.ceil((stop.getTime() - Date.now()) / 1000),
          ),
        }),
        ...(restart && {
          isAnswerTime: true,
          answerSecondsLeft: null,
          answerEndTimestamp: new Date(Date.now() + ANSWER_SECONDS * 1000),
        }),
      },
    });
  });

const toggleTimer = (gameId: number) =>
  prisma.$transaction(async (tx) => {
    const game = await findActiveGame(tx, gameId);
    if (!game.answerEndTimestamp)
      throw new GameError("Odpowiadanie jeszcze nie wystartowało.");

    if (game.isAnswerTime) {
      const left = Math.ceil(
        (game.answerEndTimestamp.getTime() - Date.now()) / 1000,
      );
      await tx.game.update({
        where: { id: gameId },
        data: { isAnswerTime: false, answerSecondsLeft: Math.max(0, left) },
      });
    } else {
      if (!game.answerSecondsLeft)
        throw new GameError("Czas już minął. Możesz go zrestartować.");
      await tx.game.update({
        where: { id: gameId },
        data: {
          isAnswerTime: true,
          answerSecondsLeft: null,
          answerEndTimestamp: new Date(
            Date.now() + game.answerSecondsLeft * 1000,
          ),
        },
      });
    }
  });

const revealAnswer = (gameId: number) =>
  prisma.$transaction(async (tx) => {
    const game = await findActiveGame(tx, gameId);
    if (!game.questionId) throw new GameError("Najpierw wylosuj pytanie.");
    await tx.game.update({
      where: { id: gameId },
      data: {
        answerRevealed: true,
        showAnswers: true,
        isAnswerTime: false,
        answerSecondsLeft: null,
        answerEndTimestamp: null,
      },
    });
  });

const finishRound = (
  gameId: number,
  { winnerId, passPot }: { winnerId?: number; passPot?: boolean },
) =>
  prisma.$transaction(async (tx) => {
    const game = await findActiveGame(tx, gameId);
    if (winnerId) {
      await tx.team.update({
        where: { id: winnerId },
        data: { balance: { increment: game.pot } },
      });
    }
    await tx.team.updateMany({ data: { inAuction: 0 } });
    await tx.game.update({ where: { id: gameId }, data: { finished: true } });
    await createGame(tx, passPot && !winnerId ? game.pot : 0);
  });

const resetGame = () =>
  prisma.$transaction(async (tx) => {
    await tx.game.deleteMany();
    await tx.team.updateMany({
      data: { balance: INIT_BALANCE, inAuction: 0 },
    });
    await createGame(tx, 0);
  });

export {
  getGame,
  initGame,
  updatePot,
  drawCategory,
  initPot,
  drawQuestion,
  runAnswering,
  showAnswers,
  toggleTimer,
  revealAnswer,
  finishRound,
  resetGame,
};
