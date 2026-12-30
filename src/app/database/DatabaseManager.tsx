"use client";

import { useMemo, useRef, useState } from "react";
import { Database, Lock, Plus, RefreshCw } from "lucide-react";

import {
  createQuestionsDatabase,
  deleteCategory,
  deleteQuestion,
  deleteQuestionsDatabase,
  getQuestionsDatabase,
} from "@/actions/questionsDatabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

import { DatabaseBrowser, pluralize } from "./DatabaseBrowser";
import { DatabaseImport } from "./DatabaseImport";
import type { DatabaseCategory, DatabaseQuestion } from "./types";

type View = "browse" | "import";
type StatusState = { message: string; isError?: boolean } | null;

const DatabaseManager = ({
  initialCategories,
}: {
  initialCategories: DatabaseCategory[];
}) => {
  const [categories, setCategories] =
    useState<DatabaseCategory[]>(initialCategories);
  const [activeView, setActiveView] = useState<View>("browse");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<StatusState>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const passwordInputRef = useRef<HTMLInputElement>(null);

  const stats = useMemo(() => {
    const totalQuestions = categories.reduce(
      (sum, category) => sum + category.questions.length,
      0
    );
    const usedQuestions = categories.reduce(
      (sum, category) =>
        sum + category.questions.filter((question) => question.isUsed).length,
      0
    );
    return {
      categoriesCount: categories.length,
      totalQuestions,
      unusedQuestions: totalQuestions - usedQuestions,
    };
  }, [categories]);

  const setStatusMessage = (message: string, isError = false) =>
    setStatus({ message, isError });

  const refreshDatabase = async (silent = false) => {
    setIsRefreshing(true);
    try {
      const fresh = await getQuestionsDatabase();
      setCategories(fresh);
      if (!silent) setStatusMessage("Odświeżono bazę pytań.");
    } catch {
      if (!silent)
        setStatusMessage("Nie udało się odświeżyć bazy. Sprawdź logi serwera.", true);
    } finally {
      setIsRefreshing(false);
    }
  };

  const requirePassword = () => {
    if (password) return true;
    setStatusMessage("Wpisz hasło, aby wykonać tę operację.", true);
    passwordInputRef.current?.focus();
    return false;
  };

  const runMutation = async (
    action: () => Promise<string | null>,
    busyMessage: string,
    successMessage: string
  ) => {
    setIsBusy(true);
    setStatusMessage(busyMessage);
    try {
      const error = await action();
      if (error) {
        setStatusMessage(error, true);
        if (error === "Złe hasło.") passwordInputRef.current?.focus();
        return false;
      }
      await refreshDatabase(true);
      setStatusMessage(successMessage);
      return true;
    } catch {
      setStatusMessage("Nie udało się. Sprawdź logi serwera.", true);
      return false;
    } finally {
      setIsBusy(false);
    }
  };

  const handleImport = async (json: string) => {
    if (!requirePassword()) return false;
    return runMutation(
      () => createQuestionsDatabase(json, password),
      "Zapisywanie…",
      "Dodano pytania."
    );
  };

  const handleDeleteAll = async () => {
    if (!requirePassword()) return;
    if (!confirm("Usunąć WSZYSTKIE kategorie i pytania?")) return;
    await runMutation(
      () => deleteQuestionsDatabase(password),
      "Usuwanie bazy…",
      "Baza pytań została usunięta."
    );
  };

  const handleDeleteCategory = async (category: DatabaseCategory) => {
    if (!requirePassword()) return;
    const count = category.questions.length;
    const confirmation =
      count > 0
        ? `Usunąć kategorię „${category.title}” wraz z ${count === 1 ? "1 pytaniem" : `${count} pytaniami`}?`
        : `Usunąć pustą kategorię „${category.title}”?`;
    if (!confirm(confirmation)) return;
    await runMutation(
      () => deleteCategory(category.id, password),
      "Usuwanie kategorii…",
      `Usunięto kategorię „${category.title}”.`
    );
  };

  const handleDeleteQuestion = async (
    question: DatabaseQuestion,
    categoryTitle: string
  ) => {
    if (!requirePassword()) return;
    if (!confirm(`Usunąć pytanie z kategorii „${categoryTitle}”?\n\n„${question.title}”`))
      return;
    await runMutation(
      () => deleteQuestion(question.id, password),
      "Usuwanie pytania…",
      "Usunięto pytanie."
    );
  };

  return (
    <main className="view">
      <header className="flex w-full flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold">Baza pytań</h1>
          <p className="text-xs text-muted-foreground">
            {pluralize(
              stats.categoriesCount,
              "kategoria",
              "kategorie",
              "kategorii"
            )}{" "}
            ·{" "}
            {pluralize(stats.totalQuestions, "pytanie", "pytania", "pytań")}
            {stats.totalQuestions > 0 &&
              stats.unusedQuestions !== stats.totalQuestions &&
              ` (${pluralize(stats.unusedQuestions, "nowe", "nowe", "nowych")})`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="tablist"
            aria-label="Widoki bazy pytań"
            className="flex items-center gap-1 rounded-lg border bg-card p-1"
          >
            <Button
              type="button"
              role="tab"
              aria-selected={activeView === "browse"}
              size="sm"
              variant={activeView === "browse" ? "default" : "ghost"}
              onClick={() => setActiveView("browse")}
            >
              <Database className="size-4" />
              Przeglądaj bazę
            </Button>
            <Button
              type="button"
              role="tab"
              aria-selected={activeView === "import"}
              size="sm"
              variant={activeView === "import" ? "default" : "ghost"}
              onClick={() => setActiveView("import")}
            >
              <Plus className="size-4" />
              Dodaj z JSON
            </Button>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isBusy || isRefreshing}
            onClick={() => refreshDatabase(false)}
          >
            <RefreshCw
              className={cn("size-4", isRefreshing && "animate-spin")}
            />
            Odśwież
          </Button>
        </div>
      </header>

      <div className="flex w-full flex-wrap items-center gap-3 rounded-xl border bg-card px-4 py-3">
        <div className="relative flex min-w-56 flex-1 items-center sm:max-w-xs">
          <Lock className="pointer-events-none absolute left-3 size-4 text-muted-foreground" />
          <Input
            ref={passwordInputRef}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Hasło (do dodawania i usuwania)"
            aria-label="Hasło"
            className="pl-9"
          />
        </div>
        <p
          aria-live="polite"
          className={cn(
            "min-h-5 flex-1 text-sm",
            status?.isError ? "text-destructive" : "text-muted-foreground"
          )}
        >
          {status?.message ??
            "Wpisz hasło, aby dodawać lub usuwać kategorie i pytania."}
        </p>
      </div>

      {activeView === "browse" ? (
        <DatabaseBrowser
          categories={categories}
          isBusy={isBusy}
          onDeleteCategory={handleDeleteCategory}
          onDeleteQuestion={handleDeleteQuestion}
          onGoToImport={() => setActiveView("import")}
        />
      ) : (
        <DatabaseImport
          isBusy={isBusy}
          onImport={handleImport}
          onDeleteAll={handleDeleteAll}
          onStatus={setStatusMessage}
        />
      )}
    </main>
  );
};

export { DatabaseManager };
