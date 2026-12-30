"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  Database,
  ExternalLink,
  LogOut,
  Pause,
  Pencil,
  Play,
  RotateCcw,
  SkipForward,
  Volume2,
  X,
} from "lucide-react";
import { useShallow } from "zustand/react/shallow";

import { logoutAdmin } from "@/actions/adminAuth";
import { fetchAvailableCategories } from "@/actions/allCategories";
import { GuidedRound } from "@/components/GuidedRound";
import { Status } from "@/components/Status";
import { Timer } from "@/components/Timer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useGameState } from "@/store";
import { answerTracks, tracks, type Track } from "@/lib/tracks";
import { useAudio } from "@/lib/useAudio";
import { INIT_BALANCE } from "@/lib/constans";
import { formatNumber } from "@/lib/utils";

import { AdminTeams } from "./AdminTeams";

type CategoryOption = {
  id: number;
  title: string;
  remainingQuestions: number;
};

const AdminPanel = () => {
  const router = useRouter();
  const game = useGameState((state) => state.game);
  const actions = useGameState(
    useShallow((state) => ({
      initGame: state.initGame,
      updatePot: state.updatePot,
      drawCategory: state.drawCategory,
      drawQuestion: state.drawQuestion,
      runAnswering: state.runAnswering,
      showAnswers: state.showAnswers,
      toggleTimer: state.toggleTimer,
      revealAnswer: state.revealAnswer,
      finishRound: state.finishRound,
      resetGame: state.resetGame,
    })),
  );

  const audio = useAudio();
  const [editingPot, setEditingPot] = useState(false);
  const [potInput, setPotInput] = useState("");
  const [editingCategory, setEditingCategory] = useState(false);
  const [categoryOptions, setCategoryOptions] = useState<CategoryOption[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(false);
  const [selectedCategoryId, setSelectedCategoryId] = useState("");
  const [isSpinning, setIsSpinning] = useState(false);
  const [showNewTeam, setShowNewTeam] = useState(false);
  const teamsSectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isSpinning) return;
    const timeout = setTimeout(() => setIsSpinning(false), 17000);
    return () => clearTimeout(timeout);
  }, [isSpinning]);

  useEffect(() => {
    if (game?.question) setEditingCategory(false);
  }, [game?.question]);

  const openPotEdit = () => {
    if (!game) return;
    setEditingCategory(false);
    setPotInput(String(game.pot));
    setEditingPot(true);
  };

  const openCategoryEdit = async () => {
    if (!game || game.question || isSpinning) return;
    setEditingPot(false);
    setSelectedCategoryId("");
    setEditingCategory(true);
    setLoadingCategories(true);
    try {
      const options = await fetchAvailableCategories();
      setCategoryOptions(options);
    } catch {
      setCategoryOptions([]);
    } finally {
      setLoadingCategories(false);
    }
  };

  const handlePotChange = (event: FormEvent) => {
    event.preventDefault();
    if (!game || potInput === "") return;
    actions.updatePot(game.id, Number(potInput));
    setEditingPot(false);
  };

  const handleCategoryDraw = (categoryId?: number) => {
    if (!game) return;
    audio.play(tracks.drawing);
    audio.playLater(tracks.category, 16000);
    actions.drawCategory(game.id, categoryId);
    setIsSpinning(true);
  };

  const handleForcedCategorySubmit = (event: FormEvent) => {
    event.preventDefault();
    const id = Number(selectedCategoryId);
    if (!game || !Number.isInteger(id) || id <= 0) return;
    setEditingCategory(false);
    handleCategoryDraw(id);
  };

  const handleRunAnswer = () => {
    if (!game) return;
    audio.play(answerTracks[Math.floor(Math.random() * answerTracks.length)]);
    actions.runAnswering(game.id);
  };

  const handleRedrawQuestion = () => {
    if (!game || !confirm("Wylosować inne pytanie? Czas zacznie się od nowa."))
      return;
    audio.pause();
    actions.drawQuestion(game.id);
  };

  const handleShowHints = () => {
    if (!game) return;
    if (!game.showAnswers && game.answerEndTimestamp && !game.answerRevealed)
      audio.play(answerTracks[Math.floor(Math.random() * answerTracks.length)]);
    actions.showAnswers(game.id, false);
  };

  const handleAnswered = () => {
    if (!game) return;
    audio.pause();
    actions.showAnswers(game.id, true);
  };

  const handleToggleTimer = () => {
    if (!game) return;
    if (game.isAnswerTime) audio.pause();
    else audio.resume();
    actions.toggleTimer(game.id);
  };

  const handleReveal = (animate: boolean) => {
    if (!game) return;
    audio.pause();
    actions.revealAnswer(game.id, animate);
  };

  const finish = (
    message: string,
    options: { winnerId?: number; passPot?: boolean },
  ) => {
    if (!game || !confirm(message)) return;
    audio.pause();
    actions.finishRound(game.id, options);
  };

  const handleResetGame = () => {
    if (
      !confirm(
        `Zresetować całą grę?\n\nWyzeruje to pulę, historię rund (wszystkie pytania wrócą do puli) oraz przywróci budżet każdej drużyny do ${formatNumber(INIT_BALANCE)} PLN.`,
      )
    )
      return;
    audio.pause();
    setIsSpinning(false);
    setEditingPot(false);
    setEditingCategory(false);
    try {
      for (let i = sessionStorage.length - 1; i >= 0; i--) {
        const key = sessionStorage.key(i);
        if (key?.startsWith("leader-")) sessionStorage.removeItem(key);
      }
    } catch {}
    actions.resetGame();
  };

  const handleLogout = async () => {
    audio.pause();
    await logoutAdmin();
    router.refresh();
  };

  const handleTrackClick = (track: Track) => {
    if (audio.isPlaying && audio.track?.id === track.id) audio.pause();
    else audio.play(track);
  };

  const handleScrollToAddTeam = () => {
    setShowNewTeam(true);
    teamsSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const canResume = !!game?.answerSecondsLeft;
  const canToggleTimer = !!game && (game.isAnswerTime || canResume);

  return (
    <main className="view">
      <audio {...audio.audioProps} />
      <Status />

      <header className="sticky top-0 z-40 flex w-full flex-wrap items-center justify-between gap-3 rounded-b-xl border bg-card/95 px-4 py-3 backdrop-blur">
        <div className="flex flex-wrap items-center gap-4">
          <div className="min-w-0">
            <p className="label">Pula</p>
            {editingPot && game ? (
              <form
                onSubmit={handlePotChange}
                className="mt-0.5 flex items-center gap-1"
              >
                <Input
                  type="number"
                  min={0}
                  step={1}
                  autoFocus
                  value={potInput}
                  onChange={(e) => setPotInput(e.target.value)}
                  aria-label="Ręczna korekta puli"
                  className="h-8 w-28 text-sm font-bold tabular-nums"
                />
                <Button
                  type="submit"
                  size="icon-xs"
                  variant="default"
                  aria-label="Zapisz pulę"
                >
                  <Check className="size-3.5" />
                </Button>
                <Button
                  type="button"
                  size="icon-xs"
                  variant="ghost"
                  onClick={() => setEditingPot(false)}
                  aria-label="Anuluj korektę puli"
                >
                  <X className="size-3.5" />
                </Button>
              </form>
            ) : (
              <div className="flex items-center gap-1.5">
                <p className="text-xl font-extrabold text-primary tabular-nums sm:text-2xl">
                  {formatNumber(game?.pot ?? 0)} PLN
                </p>
                {game && (
                  <Button
                    type="button"
                    size="icon-xs"
                    variant="ghost"
                    onClick={openPotEdit}
                    aria-label="Ręczna korekta puli"
                    title="Ręczna korekta puli"
                    className="text-muted-foreground"
                  >
                    <Pencil className="size-3.5" />
                  </Button>
                )}
              </div>
            )}
          </div>

          <div className="border-l pl-4">
            <p className="label">Kategoria</p>
            {editingCategory && game && !game.question ? (
              <form
                onSubmit={handleForcedCategorySubmit}
                className="mt-0.5 flex items-center gap-1"
              >
                <select
                  autoFocus
                  value={selectedCategoryId}
                  disabled={loadingCategories}
                  onChange={(e) => setSelectedCategoryId(e.target.value)}
                  aria-label="Ustaw wylosowaną kategorię"
                  className="h-8 max-w-52 rounded-md border border-input bg-background px-2 text-xs text-foreground outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] disabled:opacity-50"
                >
                  <option value="">
                    {loadingCategories ? "Ładowanie…" : "Wybierz kategorię…"}
                  </option>
                  {categoryOptions.map((category) => (
                    <option
                      key={category.id}
                      value={category.id}
                      disabled={category.remainingQuestions === 0}
                    >
                      {category.title} (
                      {category.remainingQuestions === 0
                        ? "brak pytań"
                        : category.remainingQuestions}
                      )
                    </option>
                  ))}
                </select>
                <Button
                  type="submit"
                  size="icon-xs"
                  variant="default"
                  disabled={!selectedCategoryId || isSpinning}
                  aria-label="Ustaw i odpal losowanie kategorii"
                  title="Ustaw i odpal losowanie"
                >
                  <Check className="size-3.5" />
                </Button>
                <Button
                  type="button"
                  size="icon-xs"
                  variant="ghost"
                  onClick={() => setEditingCategory(false)}
                  aria-label="Anuluj wybór kategorii"
                >
                  <X className="size-3.5" />
                </Button>
              </form>
            ) : (
              <div className="flex items-center gap-1.5">
                <p className="max-w-44 truncate text-sm font-bold sm:max-w-52">
                  {game?.category?.title ?? "—"}
                </p>
                {game && !game.question && !isSpinning && (
                  <Button
                    type="button"
                    size="icon-xs"
                    variant="ghost"
                    onClick={openCategoryEdit}
                    aria-label="Ustaw wylosowaną kategorię"
                    title="Ustaw wylosowaną kategorię (z animacją)"
                    className="text-muted-foreground"
                  >
                    <Pencil className="size-3.5" />
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Timer className="text-2xl sm:text-3xl" />
          {canToggleTimer && (
            <Button
              type="button"
              size="icon"
              variant="secondary"
              onClick={handleToggleTimer}
              aria-label={game?.isAnswerTime ? "Pauza czasu" : "Wznów czas"}
              title={game?.isAnswerTime ? "Pauza czasu" : "Wznów czas"}
            >
              {game?.isAnswerTime ? (
                <Pause className="size-4" />
              ) : (
                <Play className="size-4" />
              )}
            </Button>
          )}
          {game?.question && game.answerEndTimestamp && !game.answerRevealed && (
            <Button
              type="button"
              size="icon"
              variant="outline"
              onClick={handleRunAnswer}
              aria-label="Zrestartuj czas"
              title="Zrestartuj czas"
            >
              <RotateCcw className="size-4" />
            </Button>
          )}
        </div>

        <Button
          type="button"
          size="sm"
          variant={audio.isPlaying ? "default" : "secondary"}
          onClick={audio.isPlaying ? audio.pause : audio.resume}
          disabled={!audio.track}
        >
          {audio.isPlaying ? (
            <Pause className="size-4" />
          ) : (
            <Play className="size-4" />
          )}
          {audio.track?.label ?? "Cisza"}
        </Button>
      </header>

      <div className="grid w-full items-start gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-col gap-4">
          {!game ? (
            <section className="panel gap-4 py-12">
              <div className="space-y-1">
                <h1 className="text-2xl font-extrabold">Panel prowadzącego</h1>
                <p className="text-sm text-muted-foreground">
                  Utwórz nową grę, aby losować kategorie i prowadzić licytacje.
                </p>
              </div>
              <Button size="lg" onClick={actions.initGame}>
                <Play className="size-4" />
                Rozpocznij nową grę
              </Button>
            </section>
          ) : (
            <GuidedRound
              game={game}
              isSpinning={isSpinning}
              onDrawCategory={() => handleCategoryDraw()}
              onStartTime={handleRunAnswer}
              onToggleTime={handleToggleTimer}
              onShowHints={handleShowHints}
              onAnswered={handleAnswered}
              onRedrawQuestion={handleRedrawQuestion}
              onReveal={handleReveal}
              onFinish={finish}
              onAddTeamClick={handleScrollToAddTeam}
            />
          )}
        </div>

        <aside className="flex min-w-0 flex-col gap-4">
          <div ref={teamsSectionRef}>
            <AdminTeams
              showNewForm={showNewTeam}
              onToggleNewForm={setShowNewTeam}
            />
          </div>

          <section
            aria-label="Dźwięki"
            className="flex flex-col gap-2.5 rounded-xl border bg-card p-3.5"
          >
            <h2 className="flex items-center gap-1.5 text-sm font-bold">
              <Volume2 className="size-4 text-primary" />
              Dźwięki
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {Object.values(tracks).map((track) => {
                const active = audio.isPlaying && audio.track?.id === track.id;
                return (
                  <Button
                    key={track.id}
                    type="button"
                    size="sm"
                    variant={active ? "default" : "secondary"}
                    className="h-7 px-2.5 text-xs"
                    onClick={() => handleTrackClick(track)}
                  >
                    {track.label}
                  </Button>
                );
              })}
            </div>
            <div className="flex flex-wrap gap-1.5 border-t pt-2">
              {answerTracks.map((track) => {
                const active = audio.isPlaying && audio.track?.id === track.id;
                return (
                  <Button
                    key={track.id}
                    type="button"
                    size="sm"
                    variant={active ? "default" : "outline"}
                    className="h-7 px-2.5 text-xs"
                    onClick={() => handleTrackClick(track)}
                  >
                    {track.label}
                  </Button>
                );
              })}
            </div>
          </section>

          <section
            aria-label="Zarządzanie grą"
            className="flex flex-col gap-2.5 rounded-xl border bg-card p-3.5"
          >
            <h2 className="text-sm font-bold">Zarządzanie grą</h2>
            <div className="grid grid-cols-2 gap-1.5">
              <Button size="sm" variant="outline" asChild>
                <Link href="/" target="_blank" rel="noreferrer">
                  <ExternalLink className="size-3.5" />
                  Ekran graczy
                </Link>
              </Button>
              <Button size="sm" variant="outline" asChild>
                <Link href="/database">
                  <Database className="size-3.5" />
                  Baza pytań
                </Link>
              </Button>
            </div>
            <div className="flex flex-col gap-1.5 border-t pt-2">
              {game && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="justify-start text-xs text-muted-foreground"
                  onClick={() =>
                    finish(
                      "Przejść do następnej rundy? Obecna pula przepadnie.",
                      {},
                    )
                  }
                >
                  <SkipForward className="size-3.5" />
                  Pomiń rundę (bez puli)
                </Button>
              )}
              <Button
                type="button"
                size="sm"
                variant="destructive"
                className="justify-start text-xs"
                onClick={handleResetGame}
              >
                <RotateCcw className="size-3.5" />
                Resetuj całą grę
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className="justify-start text-xs text-muted-foreground"
                onClick={handleLogout}
              >
                <LogOut className="size-3.5" />
                Wyloguj
              </Button>
            </div>
          </section>
        </aside>
      </div>
    </main>
  );
};

export { AdminPanel };
