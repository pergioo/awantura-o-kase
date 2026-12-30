"use client";

import { useState } from "react";
import { Copy, Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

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

type DatabaseImportProps = {
  isBusy: boolean;
  onImport: (json: string) => Promise<boolean>;
  onDeleteAll: () => Promise<void>;
  onStatus: (message: string, isError?: boolean) => void;
};

const DatabaseImport = ({
  isBusy,
  onImport,
  onDeleteAll,
  onStatus,
}: DatabaseImportProps) => {
  const [json, setJson] = useState("");

  const handleImport = async () => {
    const ok = await onImport(json);
    if (ok) setJson("");
  };

  const copyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(INTRO_QUIZ_PROMPT);
      onStatus("Prompt skopiowany.");
    } catch {
      setJson(INTRO_QUIZ_PROMPT);
      onStatus("Nie mogę użyć schowka - prompt wstawiony do pola.");
    }
  };

  return (
    <section className="flex w-full flex-col gap-3 rounded-xl border bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold">Dodaj pytania z JSON</h2>
          <p className="text-xs text-muted-foreground">
            Nowe pytania zostaną dopisane do istniejących kategorii o tej samej
            nazwie lub utworzą nowe kategorie.
          </p>
        </div>
        <Button type="button" variant="secondary" size="sm" onClick={copyPrompt}>
          <Copy className="size-4" />
          Kopiuj prompt dla AI
        </Button>
      </div>

      <Textarea
        className="min-h-[45dvh] resize-y overflow-auto font-mono field-sizing-fixed"
        value={json}
        onChange={(e) => setJson(e.target.value)}
        placeholder="Wklej tutaj JSON z pytaniami"
        aria-label="JSON z pytaniami"
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button
          type="button"
          onClick={handleImport}
          disabled={isBusy || !json.trim()}
        >
          <Plus className="size-4" />
          Dodaj pytania
        </Button>
        <Button
          type="button"
          variant="destructive"
          onClick={onDeleteAll}
          disabled={isBusy}
        >
          <Trash2 className="size-4" />
          Usuń całą bazę
        </Button>
      </div>
    </section>
  );
};

export { DatabaseImport };
