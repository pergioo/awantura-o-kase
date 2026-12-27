import { z } from "zod";

import type { FormTeam } from "@/features/team/types";
import { INIT_BALANCE } from "@/lib/constans";
import { prisma } from "@/lib/prisma";
import { GameError } from "@/lib/errors";

// Celowo bez "use server": te funkcje wywołuje tylko serwer socketów.

const teamSchema = z.object({
  name: z.string().trim().min(2),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  players: z.array(
    z.object({ name: z.string().trim().min(1), isCapitan: z.boolean() })
  ),
});

const getTeams = () =>
  prisma.team.findMany({
    orderBy: { createdAt: "asc" },
    include: { players: true },
  });

const createTeam = async (form: FormTeam) => {
  const parsed = teamSchema.safeParse(form);
  if (!parsed.success) throw new GameError("Niepoprawne dane drużyny.");
  const { name, color, players } = parsed.data;

  await prisma.team.create({
    data: {
      name,
      color,
      balance: INIT_BALANCE,
      inAuction: 0,
      players: { create: players },
    },
  });
};

/** Ręczna korekta budżetu (może być ujemna). */
const updateTeamBalance = (id: number, amount: number) =>
  prisma.$transaction(async (tx) => {
    if (!Number.isInteger(amount)) throw new GameError("Niepoprawna kwota.");
    const team = await tx.team.findUnique({ where: { id } });
    if (!team) throw new GameError("Nie ma takiej drużyny.");
    if (team.balance + amount < 0)
      throw new GameError("Budżet nie może spaść poniżej zera.");
    await tx.team.update({
      where: { id },
      data: { balance: { increment: amount } },
    });
  });

/** Ustawia łączną stawkę drużyny w licytacji. */
const updateTeamAuction = (gameId: number, id: number, bid: number) =>
  prisma.$transaction(async (tx) => {
    if (!Number.isInteger(bid) || bid < 0)
      throw new GameError("Stawka musi być liczbą całkowitą, minimum 0.");
    const team = await tx.team.findUnique({ where: { id } });
    const game = await tx.game.findUnique({ where: { id: gameId } });
    if (!team) throw new GameError("Nie ma takiej drużyny.");
    if (!game || game.finished)
      throw new GameError("Ta runda już się skończyła.");

    const diff = bid - team.inAuction;
    if (diff > team.balance)
      throw new GameError(
        `${team.name} może postawić najwyżej ${team.balance + team.inAuction}.`
      );
    if (game.pot + diff < 0)
      throw new GameError("Pula nie może spaść poniżej zera.");

    await tx.team.update({
      where: { id },
      data: { inAuction: bid, balance: { decrement: diff } },
    });
    await tx.game.update({
      where: { id: gameId },
      data: { pot: { increment: diff } },
    });
  });

const deleteTeam = async (id: number) => {
  await prisma.team.delete({ where: { id } });
};

const restartTeam = async (id: number) => {
  await prisma.team.update({
    where: { id },
    data: { balance: INIT_BALANCE, inAuction: 0 },
  });
};

/** Zamyka licytację - postawione pieniądze zostają w puli. */
const resetTeamsAuction = async () => {
  await prisma.team.updateMany({ data: { inAuction: 0 } });
};

export {
  getTeams,
  createTeam,
  deleteTeam,
  updateTeamBalance,
  updateTeamAuction,
  restartTeam,
  resetTeamsAuction,
};
