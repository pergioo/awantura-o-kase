"use server";

import { isAdminAuthenticated } from "@/lib/adminAuth";
import { prisma } from "@/lib/prisma";

export const fetchAllCategories = async () => await prisma.category.findMany();

export const fetchAvailableCategories = async () => {
  if (!(await isAdminAuthenticated())) {
    throw new Error("Brak autoryzacji.");
  }

  const used = await prisma.question.findMany({
    where: { Game: { some: {} } },
    select: { title: true },
  });
  const usedTitles = used.map((question) => question.title);

  const categories = await prisma.category.findMany({
    orderBy: { title: "asc" },
    select: {
      id: true,
      title: true,
      _count: {
        select: {
          questions: {
            where: {
              Game: { none: {} },
              title: { notIn: usedTitles },
            },
          },
        },
      },
    },
  });

  return categories.map((category) => ({
    id: category.id,
    title: category.title,
    remainingQuestions: category._count.questions,
  }));
};
