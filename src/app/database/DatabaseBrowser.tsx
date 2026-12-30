"use client";

import { useMemo, useState } from "react";
import {
  Check,
  Eye,
  EyeOff,
  FolderOpen,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

import type { DatabaseCategory, DatabaseQuestion } from "./types";

type UsageFilter = "all" | "unused" | "used";

type DatabaseBrowserProps = {
  categories: DatabaseCategory[];
  isBusy: boolean;
  onDeleteCategory: (category: DatabaseCategory) => Promise<void>;
  onDeleteQuestion: (
    question: DatabaseQuestion,
    categoryTitle: string
  ) => Promise<void>;
  onGoToImport: () => void;
};

const pluralize = (count: number, one: string, few: string, many: string) => {
  const abs = Math.abs(count);
  const mod10 = abs % 10;
  const mod100 = abs % 100;
  if (abs === 1) return `${count} ${one}`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14))
    return `${count} ${few}`;
  return `${count} ${many}`;
};

const DatabaseBrowser = ({
  categories,
  isBusy,
  onDeleteCategory,
  onDeleteQuestion,
  onGoToImport,
}: DatabaseBrowserProps) => {
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(
    null
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [usageFilter, setUsageFilter] = useState<UsageFilter>("all");
  const [showAnswers, setShowAnswers] = useState(true);

  const selectedCategory = useMemo(
    () =>
      selectedCategoryId === null
        ? null
        : (categories.find((category) => category.id === selectedCategoryId) ??
          null),
    [categories, selectedCategoryId]
  );

  const totalQuestions = useMemo(
    () =>
      categories.reduce((sum, category) => sum + category.questions.length, 0),
    [categories]
  );

  const scopedQuestions = useMemo(() => {
    const sourceCategories = selectedCategory ? [selectedCategory] : categories;
    return sourceCategories.flatMap((category) =>
      category.questions.map((question) => ({
        categoryId: category.id,
        categoryTitle: category.title,
        question,
      }))
    );
  }, [categories, selectedCategory]);

  const usedInScopeCount = useMemo(
    () => scopedQuestions.filter((item) => item.question.isUsed).length,
    [scopedQuestions]
  );

  const effectiveUsageFilter: UsageFilter =
    usedInScopeCount === 0 ? "all" : usageFilter;

  const filteredQuestions = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    return scopedQuestions.filter(({ categoryTitle, question }) => {
      if (effectiveUsageFilter === "unused" && question.isUsed) return false;
      if (effectiveUsageFilter === "used" && !question.isUsed) return false;
      if (!normalizedQuery) return true;

      return (
        question.title.toLowerCase().includes(normalizedQuery) ||
        categoryTitle.toLowerCase().includes(normalizedQuery) ||
        question.answers.some((answer) =>
          answer.value.toLowerCase().includes(normalizedQuery)
        )
      );
    });
  }, [scopedQuestions, searchQuery, effectiveUsageFilter]);

  if (!categories.length) {
    return (
      <section className="panel w-full gap-3 py-12">
        <FolderOpen className="size-10 text-muted-foreground" />
        <div className="space-y-1">
          <h2 className="text-lg font-bold">Baza pytań jest pusta</h2>
          <p className="text-sm text-muted-foreground">
            Dodaj kategorie i pytania z JSON, aby móc je przeglądać i nimi
            zarządzać.
          </p>
        </div>
        <Button onClick={onGoToImport}>
          <Plus className="size-4" />
          Dodaj pytania z JSON
        </Button>
      </section>
    );
  }

  return (
    <div className="grid w-full items-start gap-4 lg:grid-cols-[300px_1fr]">
      <aside
        aria-label="Lista kategorii"
        className="flex flex-col gap-2 rounded-xl border bg-card p-3 lg:sticky lg:top-4 lg:max-h-[calc(100dvh-2rem)]"
      >
        <div className="flex items-center justify-between px-1">
          <h2 className="label">Kategorie ({categories.length})</h2>
        </div>

        <div className="flex flex-col gap-1 overflow-y-auto pr-0.5">
          <button
            type="button"
            onClick={() => setSelectedCategoryId(null)}
            className={cn(
              "flex w-full cursor-pointer items-center justify-between rounded-lg border px-3 py-2 text-left text-sm transition-colors",
              selectedCategory === null
                ? "border-primary bg-primary/15 font-semibold text-foreground"
                : "border-transparent hover:bg-accent/50"
            )}
          >
            <span className="truncate">Wszystkie kategorie</span>
            <span className="ml-2 shrink-0 text-xs text-muted-foreground tabular-nums">
              {totalQuestions}
            </span>
          </button>

          {categories.map((category) => {
            const isSelected = selectedCategory?.id === category.id;
            const usedCount = category.questions.filter(
              (question) => question.isUsed
            ).length;

            return (
              <div
                key={category.id}
                className={cn(
                  "flex items-center gap-1 rounded-lg border transition-colors",
                  isSelected
                    ? "border-primary bg-primary/15"
                    : "border-transparent hover:bg-accent/50"
                )}
              >
                <button
                  type="button"
                  onClick={() => setSelectedCategoryId(category.id)}
                  className="flex min-w-0 flex-1 cursor-pointer flex-col px-3 py-2 text-left"
                >
                  <span
                    className={cn(
                      "truncate text-sm",
                      isSelected ? "font-semibold" : "font-medium"
                    )}
                  >
                    {category.title}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {pluralize(
                      category.questions.length,
                      "pytanie",
                      "pytania",
                      "pytań"
                    )}
                    {usedCount > 0 &&
                      ` · ${pluralize(usedCount, "użyte", "użyte", "użytych")}`}
                  </span>
                </button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  disabled={isBusy}
                  onClick={() => onDeleteCategory(category)}
                  aria-label={`Usuń kategorię ${category.title}`}
                  title={`Usuń kategorię ${category.title}`}
                  className="mr-1.5 text-muted-foreground hover:bg-destructive/15 hover:text-destructive"
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            );
          })}
        </div>
      </aside>

      <section aria-label="Lista pytań" className="flex min-w-0 flex-col gap-3">
        <div className="flex flex-col gap-3 rounded-xl border bg-card p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold">
                {selectedCategory ? selectedCategory.title : "Wszystkie pytania"}
              </h2>
              <p className="text-xs text-muted-foreground">
                Wyświetlono {filteredQuestions.length} z{" "}
                {pluralize(
                  scopedQuestions.length,
                  "pytania",
                  "pytań",
                  "pytań"
                )}
                {usedInScopeCount > 0 &&
                  ` · ${pluralize(usedInScopeCount, "użyte", "użyte", "użytych")} w grze`}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setShowAnswers((prev) => !prev)}
              >
                {showAnswers ? (
                  <>
                    <EyeOff className="size-4" />
                    Ukryj odpowiedzi
                  </>
                ) : (
                  <>
                    <Eye className="size-4" />
                    Pokaż odpowiedzi
                  </>
                )}
              </Button>
              {selectedCategory && (
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  disabled={isBusy}
                  onClick={() => onDeleteCategory(selectedCategory)}
                >
                  <Trash2 className="size-4" />
                  Usuń kategorię
                </Button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-52 flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Szukaj po treści pytania lub odpowiedzi…"
                aria-label="Szukaj pytań"
                className="pr-8 pl-9"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Wyczyść wyszukiwanie"
                  className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer rounded p-0.5 text-muted-foreground hover:text-foreground"
                >
                  <X className="size-4" />
                </button>
              )}
            </div>

            {usedInScopeCount > 0 && (
              <div
                role="group"
                aria-label="Filtr wykorzystania pytań"
                className="flex items-center gap-1 rounded-md border p-0.5"
              >
                {(
                  [
                    ["all", "Wszystkie"],
                    ["unused", "Nowe"],
                    ["used", "Użyte"],
                  ] as const
                ).map(([value, label]) => (
                  <Button
                    key={value}
                    type="button"
                    size="sm"
                    variant={
                      effectiveUsageFilter === value ? "default" : "ghost"
                    }
                    className="h-7 px-2.5 text-xs"
                    onClick={() => setUsageFilter(value)}
                  >
                    {label}
                  </Button>
                ))}
              </div>
            )}
          </div>
        </div>

        {!filteredQuestions.length ? (
          <div className="panel py-10">
            <p className="font-semibold">
              {scopedQuestions.length === 0
                ? "Ta kategoria nie ma żadnych pytań."
                : "Brak pytań pasujących do wybranych filtrów."}
            </p>
            {searchQuery || effectiveUsageFilter !== "all" ? (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="mt-2"
                onClick={() => {
                  setSearchQuery("");
                  setUsageFilter("all");
                }}
              >
                Wyczyść filtry
              </Button>
            ) : null}
          </div>
        ) : (
          <ol className="flex flex-col gap-3">
            {filteredQuestions.map(({ categoryTitle, question }, index) => (
              <li
                key={question.id}
                className="flex flex-col gap-3 rounded-xl border bg-card p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                      <span className="font-mono text-muted-foreground">
                        #{index + 1}
                      </span>
                      {!selectedCategory && (
                        <span className="rounded-md bg-secondary px-2 py-0.5 font-medium text-secondary-foreground">
                          {categoryTitle}
                        </span>
                      )}
                      {question.isUsed && (
                        <span className="rounded-md border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 font-medium text-amber-300">
                          Użyte w grze
                        </span>
                      )}
                    </div>
                    <p className="font-semibold leading-snug">
                      {question.title}
                    </p>
                  </div>

                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={isBusy}
                    onClick={() => onDeleteQuestion(question, categoryTitle)}
                    aria-label={`Usuń pytanie: ${question.title}`}
                    className="shrink-0 text-muted-foreground hover:bg-destructive/15 hover:text-destructive"
                  >
                    <Trash2 className="size-4" />
                    <span className="hidden sm:inline">Usuń</span>
                  </Button>
                </div>

                {showAnswers && (
                  <ol className="grid gap-2 sm:grid-cols-2">
                    {question.answers.map((answer, answerIndex) => (
                      <li
                        key={answer.id}
                        className={cn(
                          "flex items-center gap-2.5 rounded-lg border px-3 py-2 text-sm",
                          answer.isCorrect
                            ? "border-green-500/60 bg-green-600/20 font-semibold text-foreground"
                            : "bg-secondary/60 text-muted-foreground"
                        )}
                      >
                        <span
                          className={cn(
                            "font-bold",
                            answer.isCorrect
                              ? "text-green-400"
                              : "text-primary/80"
                          )}
                        >
                          {String.fromCharCode(65 + answerIndex)}
                        </span>
                        <span className="min-w-0 flex-1">{answer.value}</span>
                        {answer.isCorrect && (
                          <Check
                            className="size-4 shrink-0 text-green-400"
                            aria-label="poprawna odpowiedź"
                          />
                        )}
                      </li>
                    ))}
                  </ol>
                )}
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
};

export { DatabaseBrowser, pluralize };
