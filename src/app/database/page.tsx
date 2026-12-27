"use client";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  createQuestionsDatabase,
  deleteQuestionsDatabase,
} from "@/actions/questionsDatabase";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";

const INTRO_QUIZ_PROMPT = `Jesteś autorem pytań do quizu wzorowanego na teleturnieju „Jeden z dziesięciu”. Będziemy tworzyć bazę pytań w JSON – po jednej kategorii w każdej wiadomości.

### TRYB PRACY
1. Na TĘ wiadomość NIE generuj pytań ani JSON-a. Odpisz wyłącznie: „Gotowy. Podaj pierwszą kategorię i poziom trudności (1/5–5/5).”
2. W kolejnych wiadomościach dostaniesz jedną kategorię i skalę trudności (np. „Medycyna 4/5”).
3. Na każdą taką wiadomość zwracaj WYŁĄCZNIE czysty, poprawny JSON z dokładnie 15 pytaniami – zero tekstu przed i po JSON-ie.

### SKALA TRUDNOŚCI
- 1/5: wiedza podstawowa znana niemal każdemu.
- 2/5: wiedza szkolna i popularna kultura ogólna.
- 3/5: solidny poziom teleturniejowy.
- 4/5: szczegółowe fakty, daty, mechanizmy i pojęcia.
- 5/5: poziom ekspercki/akademicki (trudność wynika ze specjalizacji, NIGDY ze zgadywania).

### ZASADY PYTAŃ (NAJWAŻNIEJSZE)
1. **Zero halucynacji:** Pytaj wyłącznie o 100% pewne, weryfikowalne i niezmienne w czasie fakty (lub podaj konkretny rok). Jeśli choć trochę wahasz się co do faktu – odrzuć pytanie i wymyśl inne.
2. **Jedna jedyna odpowiedź (test otwarty):** Gracz odpowiada BEZ widzenia wariantów. Pytanie musi być tak precyzyjne, aby na świecie istniała tylko JEDNA poprawna odpowiedź – konkretna nazwa, pojęcie, osoba, data, miejsce lub liczba.
   - ZAKAZ pytań wymagających listy opcji („Które z poniższych…”, „Co NIE należy do…”).
   - ZAKAZ pytań wieloznacznych, w których istnieje kilka prawdziwych odpowiedzi (np. jeden z wielu objawów, jedna z kilku cech, luźna definicja pasująca do kilku terminów).
   - ŹLE: „Który objaw odróżnia chorobę X od Y?” (może być kilka objawów – gracz nie zgadnie, o który pytasz).
   - ŹLE: „Jaki pierwiastek jest metalem szlachetnym?” (jest ich wiele).
   - DOBRZE: „Jak nazywa się jedyny metal występujący w temperaturze pokojowej w stanie ciekłym?” (tylko jedna możliwa odpowiedź: rtęć).
3. **Bez podpowiadania:** Nie używaj w pytaniu słów pokrewnych z poprawną odpowiedzią. Jeśli pytanie wymusza rodzaj gramatyczny lub liczbę, wszystkie 4 odpowiedzi muszą do niego pasować.
4. **Brak powtórek:** 15 różnych zagadnień w kategorii, bez powielania tematów z poprzednich tur.

### ZASADY ODPOWIEDZI (4 OPCJE)
- Dokładnie jedna opcja ma "isCorrect": true, pozostałe trzy mają false.
- Wszystkie 4 odpowiedzi muszą mieć podobną długość, tę samą formę gramatyczną i należeć do tej samej grupy pojęciowej.
- Błędne odpowiedzi muszą być realistyczne (przy 3/5 i 4/5 i 5/5 bardzo bliskie prawdzie).
- Rozmieszczaj poprawną odpowiedź losowo między 1., 2., 3. i 4. pozycją.

### FORMAT WYJŚCIOWY
W polu "title" kategorii wpisz czystą nazwę bez skali trudności (np. "Medycyna"). Zwróć dokładnie 15 pytań w poniższym schemacie:
[
  {
    title: "Biologia",
    questions: [
      {
        title: "Jak nazywa się enzym trawiący skrobię obecny w ludzkiej ślinie?",
        answers: [
          { value: "Pepsyna", isCorrect: false },
          { value: "Amylaza ślinowa", isCorrect: true },
          { value: "Lipaza trzustkowa", isCorrect: false },
          { value: "Trypsyna", isCorrect: false },
        ],
      },
    ],
  },
]`;

const Page = () => {
  const [password, setPassword] = useState("");
  const [json, setJson] = useState("");
  const [status, setStatus] = useState("");
  const [isBusy, setIsBusy] = useState(false);

  const run = async (action: () => Promise<string | null>, success: string) => {
    setIsBusy(true);
    setStatus("Zapisywanie…");
    try {
      const error = await action();
      setStatus(error ?? success);
      return !error;
    } catch {
      setStatus("Nie udało się. Sprawdź logi serwera.");
      return false;
    } finally {
      setIsBusy(false);
    }
  };

  const createDatabase = async () => {
    const ok = await run(
      () => createQuestionsDatabase(json, password),
      "Dodano pytania."
    );
    if (ok) setJson("");
  };
  const deleteDatabase = () => {
    if (!confirm("Usunąć WSZYSTKIE kategorie i pytania?")) return;
    run(() => deleteQuestionsDatabase(password), "Baza pytań usunięta.");
  };
  const copyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(INTRO_QUIZ_PROMPT);
      setStatus("Prompt skopiowany.");
    } catch {
      // Schowek nie działa po http w sieci lokalnej.
      setJson(INTRO_QUIZ_PROMPT);
      setStatus("Nie mogę użyć schowka - prompt wstawiony do pola.");
    }
  };

  return (
    <main className="view h-dvh">
      <header className="flex w-full items-center justify-between gap-2">
        <h1 className="text-xl font-bold">Baza pytań</h1>
        <Button variant="secondary" onClick={copyPrompt}>
          Kopiuj prompt dla AI
        </Button>
      </header>
      <Textarea
        className="flex-1 resize-none overflow-auto font-mono field-sizing-fixed"
        value={json}
        onChange={(e) => setJson(e.target.value)}
        placeholder="Wklej tutaj JSON z pytaniami"
        aria-label="JSON z pytaniami"
      />
      <p aria-live="polite" className="min-h-5 text-sm">
        {status}
      </p>
      <div className="flex w-full flex-wrap gap-2">
        <Input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Hasło"
          aria-label="Hasło"
          className="min-w-40 flex-1"
        />
        <Button onClick={createDatabase} disabled={isBusy || !json}>
          Dodaj pytania
        </Button>
        <Button
          variant="destructive"
          onClick={deleteDatabase}
          disabled={isBusy}
        >
          Usuń bazę
        </Button>
      </div>
    </main>
  );
};

export default Page;
