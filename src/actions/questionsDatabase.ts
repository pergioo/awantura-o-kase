"use server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { shuffledTab } from "@/lib/shuffleTab";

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

// Zwracamy komunikat zamiast rzucać: w produkcji Next ukrywa treść wyjątków.
const createQuestionsDatabase = async (
  categoriesString: string,
  password: string
) => {
  if (password !== "awok") return "Złe hasło.";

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

  // Zagnieżdżony zapis: powtórzone tytuły nie pomieszają już odpowiedzi.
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
  return null;
};

const deleteQuestionsDatabase = async (password: string) => {
  if (password !== "awok") return "Złe hasło.";
  await prisma.$transaction([
    prisma.answer.deleteMany(),
    prisma.question.deleteMany(),
    prisma.category.deleteMany(),
  ]);
  return null;
};

export { createQuestionsDatabase, deleteQuestionsDatabase };
