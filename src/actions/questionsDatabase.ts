"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { isAdminAuthenticated } from "@/lib/adminAuth";
import { prisma } from "@/lib/prisma";
import { shuffledTab } from "@/lib/shuffleTab";
import type { DatabaseCategory } from "@/app/database/types";

const UNAUTHORIZED_MESSAGE = "Brak autoryzacji. Zaloguj się ponownie.";

const schema = z
  .array(
    z.object({
      title: z.string().trim().min(1),
      questions: z
        .array(
          z.object({
            title: z.string().trim().min(1),
            answers: z
              .array(
                z.object({ value: z.string().min(1), isCorrect: z.boolean() })
              )
              .min(2)
              .refine(
                (answers) => answers.filter((a) => a.isCorrect).length === 1,
                "Każde pytanie musi mieć dokładnie jedną poprawną odpowiedź."
              ),
          })
        )
        .min(1),
    })
  )
  .min(1);

const getQuestionsDatabase = async (): Promise<DatabaseCategory[]> => {
  if (!(await isAdminAuthenticated())) {
    throw new Error(UNAUTHORIZED_MESSAGE);
  }

  const categories = await prisma.category.findMany({
    orderBy: { title: "asc" },
    include: {
      questions: {
        orderBy: { id: "asc" },
        include: {
          answers: { orderBy: { id: "asc" } },
          _count: { select: { Game: true } },
        },
      },
    },
  });

  const usedTitles = new Set(
    categories.flatMap((category) =>
      category.questions
        .filter((question) => question._count.Game > 0)
        .map((question) => question.title)
    )
  );

  return categories.map((category) => ({
    id: category.id,
    title: category.title,
    questions: category.questions.map((question) => ({
      id: question.id,
      title: question.title,
      isUsed: question._count.Game > 0 || usedTitles.has(question.title),
      answers: question.answers.map((answer) => ({
        id: answer.id,
        value: answer.value,
        isCorrect: answer.isCorrect,
      })),
    })),
  }));
};

const createQuestionsDatabase = async (categoriesString: string) => {
  if (!(await isAdminAuthenticated())) return UNAUTHORIZED_MESSAGE;

  let json: unknown;
  try {
    json = JSON.parse(categoriesString);
  } catch {
    return "To nie jest poprawny JSON.";
  }
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    const { path, message } = parsed.error.issues[0];
    return `Błąd w ${path.join(".")}: ${message}`;
  }

  await prisma.$transaction(async (tx) => {
    for (const { title, questions } of parsed.data) {
      const category =
        (await tx.category.findFirst({ where: { title } })) ??
        (await tx.category.create({ data: { title } }));
      for (const question of questions) {
        await tx.question.create({
          data: {
            title: question.title,
            categoryId: category.id,
            answers: { create: shuffledTab(question.answers) },
          },
        });
      }
    }
  });
  revalidatePath("/database");
  return null;
};

const deleteCategory = async (categoryId: number) => {
  if (!(await isAdminAuthenticated())) return UNAUTHORIZED_MESSAGE;
  if (!Number.isInteger(categoryId) || categoryId <= 0)
    return "Nieprawidłowe ID kategorii.";

  const error = await prisma.$transaction(async (tx) => {
    const existing = await tx.category.findUnique({
      where: { id: categoryId },
      select: { id: true },
    });
    if (!existing) return "Kategoria nie istnieje.";

    const questions = await tx.question.findMany({
      where: { categoryId },
      select: { id: true },
    });
    if (questions.length) {
      await tx.answer.deleteMany({
        where: { questionId: { in: questions.map((question) => question.id) } },
      });
      await tx.question.deleteMany({ where: { categoryId } });
    }
    await tx.category.delete({ where: { id: categoryId } });
    return null;
  });

  if (!error) revalidatePath("/database");
  return error;
};

const deleteQuestion = async (questionId: number) => {
  if (!(await isAdminAuthenticated())) return UNAUTHORIZED_MESSAGE;
  if (!Number.isInteger(questionId) || questionId <= 0)
    return "Nieprawidłowe ID pytania.";

  const error = await prisma.$transaction(async (tx) => {
    const existing = await tx.question.findUnique({
      where: { id: questionId },
      select: { id: true },
    });
    if (!existing) return "Pytanie nie istnieje.";

    await tx.answer.deleteMany({ where: { questionId } });
    await tx.question.delete({ where: { id: questionId } });
    return null;
  });

  if (!error) revalidatePath("/database");
  return error;
};

const deleteQuestionsDatabase = async () => {
  if (!(await isAdminAuthenticated())) return UNAUTHORIZED_MESSAGE;
  await prisma.$transaction([
    prisma.answer.deleteMany(),
    prisma.question.deleteMany(),
    prisma.category.deleteMany(),
  ]);
  revalidatePath("/database");
  return null;
};

export {
  getQuestionsDatabase,
  createQuestionsDatabase,
  deleteCategory,
  deleteQuestion,
  deleteQuestionsDatabase,
};
