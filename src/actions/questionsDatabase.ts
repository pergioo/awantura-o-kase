"use server";
import { Answer, Category, Question } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { CategoryWithQuestionsWithAnswers } from "@/features/game/types";
import { shuffledTab } from "@/lib/shuffleTab";

type CreateCategory = Omit<Category, "createdAt" | "updatedAt" | "id">;
type CreateQuestion = Omit<Question, "createdAt" | "updatedAt" | "id">;
type CreateAnswer = Omit<Answer, "createdAt" | "updatedAt" | "id">;

const createQuestionsDatabase = async (
  categoriesString: string,
  password: string
) => {
  if (password !== "awok") throw new Error("Złe hasło.");

  const categories: CategoryWithQuestionsWithAnswers[] =
    JSON.parse(categoriesString);
  await prisma.$transaction(async (tx) => {
    const flatCategories = categories.map(
      ({ title }): CreateCategory => ({
        title,
      })
    );
    const createdCategories = await tx.category.createManyAndReturn({
      data: flatCategories,
      select: {
        id: true,
        title: true,
      },
    });

    const categoryMap = new Map(createdCategories.map((c) => [c.title, c.id]));
    const flatQuestions = categories.flatMap((category): CreateQuestion[] =>
      category.questions.map((question) => {
        const categoryId = categoryMap.get(category.title);
        if (!categoryId) throw new Error("Błąd w tworzeniu pytań.");
        return {
          title: question.title,
          categoryId,
        };
      })
    );
    const createdQuestions = await tx.question.createManyAndReturn({
      data: flatQuestions,
      select: {
        id: true,
        title: true,
      },
    });

    const questionMap = new Map(createdQuestions.map((q) => [q.title, q.id]));
    const flatAnswers = categories.flatMap((category): CreateAnswer[] =>
      category.questions.flatMap((question): CreateAnswer[] =>
        question.answers.map((answer) => {
          const questionId = questionMap.get(question.title);
          if (!questionId) throw new Error("Błąd w tworzeniu odpowiedzi.");
          return {
            value: answer.value,
            isCorrect: answer.isCorrect,
            questionId,
          };
        })
      )
    );
    await tx.answer.createMany({
      data: shuffledTab(flatAnswers),
    });
  });
};

const deleteQuestionsDatabase = async (password: string) => {
  if (password !== "awok") throw new Error("Złe hasło.");
  await prisma.$transaction([
    prisma.question.deleteMany(),
    prisma.category.deleteMany(),
    prisma.answer.deleteMany(),
  ]);
};

export { createQuestionsDatabase, deleteQuestionsDatabase };
