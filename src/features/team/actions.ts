"use server";

import { FormTeam } from "@/features/team/types";
import { INIT_BALANCE } from "@/lib/constans";
import { prisma } from "@/lib/prisma";

const getTeams = async () =>
  await prisma.team.findMany({
    orderBy: { createdAt: "asc" },
    include: { players: true },
  });

const createTeam = async ({ color, name, players }: FormTeam) => {
  if (!(color && name && players)) throw new Error("Niewłaściwa treść");

  return await prisma.team.create({
    data: {
      color,
      name,
      balance: INIT_BALANCE,
      inAuction: 0,
      players: {
        create: players.map((player) => ({
          isCapitan: player.isCapitan,
          name: player.name,
        })),
      },
    },
    include: {
      players: true,
    },
  });
};

const updateTeamBalance = async (id: number, count: number) => {
  await prisma.team.update({
    where: {
      id,
    },
    data: {
      balance: {
        increment: count,
      },
    },
  });
};

const updateTeamAuction = async (
  gameId: number,
  id: number,
  newInAuction: number
) =>
  await prisma.$transaction(async (tx) => {
    const team = await tx.team.findUnique({
      where: { id },
      select: { inAuction: true },
    });
    const inAuction = team?.inAuction || 0;
    const gap = inAuction - newInAuction;

    await tx.team.update({
      where: {
        id,
      },
      data: {
        inAuction: newInAuction,
        balance: {
          increment: gap,
        },
      },
    });
    const game = await tx.game.update({
      where: { id: gameId },
      data: {
        pot: {
          decrement: gap,
        },
      },
      select: {
        pot: true,
      },
    });

    return game.pot;
  });

const deleteTeam = async (id: number) =>
  await prisma.$transaction(async (tx) => {
    if (!id) throw new Error("Niewłaściwe ID");
    const userId = await tx.team.findUnique({
      where: {
        id,
      },
      select: {
        id: true,
      },
    });
    if (userId === null) throw new Error("Nie istnieje taki team");
    await tx.team.delete({ where: { id: userId.id } });
  });

const restartTeam = async (id: number) =>
  await prisma.team.update({
    where: { id },
    data: {
      balance: INIT_BALANCE,
      inAuction: 0,
    },
    include: {
      players: true,
    },
  });

const resetTeamsAuction = async () => {
  await prisma.team.updateMany({
    where: {
      inAuction: {
        gt: 0,
      },
    },
    data: {
      inAuction: 0,
    },
  });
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
