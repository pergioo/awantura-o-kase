"use client";
import { ChangeEvent, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  createQuestionsDatabase,
  deleteQuestionsDatabase,
} from "@/actions/questionsDatabase";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";

const INTRO_QUIZ_PROMPT = `Jesteś profesjonalnym autorem pytań do teleturniejów i baz wiedzy. Będziemy wspólnie tworzyć bazę pytań w formacie JSON do gry quizowej – po jednej kategorii w każdej kolejnej wiadomości.

### TRYB PRACY (BARDZO WAŻNE)
1. Po otrzymaniu TEJ wiadomości NIE generuj jeszcze żadnych pytań ani kodu JSON. Odpowiedz wyłącznie jednym krótkim zdaniem: „Gotowy. Podaj pierwszą kategorię i poziom trudności (np. Biologia 3/5).”
2. W każdej kolejnej wiadomości wyślę Ci jedną kategorię wraz ze skalą trudności od 1/5 do 5/5 (np. „biologia (3/5)”, „chemia 5/5”).
3. Na każdą taką wiadomość odpowiadaj WYŁĄCZNIE gotowym do sparsowania kodem JSON zawierającym dokładnie 15 pytań dla tej jednej kategorii – bez żadnego wstępu, komentarzy ani podsumowania.
4. Trzymaj się wszystkich poniższych zasad w KAŻDEJ kolejnej turze rozmowy.

### KALIBRACJA SKALI TRUDNOŚCI (1/5 – 5/5)
- 1/5 (Bardzo łatwy): absolutne podstawy i wiedza ze szkoły podstawowej; fakty znane niemal każdemu.
- 2/5 (Łatwy): popularne fakty z edukacji szkolnej i kultury ogólnej.
- 3/5 (Średni): poziom klasycznego teleturnieju; wymaga dobrej wiedzy ogólnej lub lekkiego zainteresowania tematem.
- 4/5 (Trudny): konkretne, szczegółowe fakty, mechanizmy, daty lub mniej oczywiste nazwiska; wyzwanie dla dobrze zorientowanych.
- 5/5 (Ekspercki): poziom akademicki lub pasjonacki. UWAGA: wysoka trudność ma wynikać ze stopnia specjalizacji, a NIE ze zgadywania czy wymyślania niepewnych szczegółów.

### 1. ZASADY MERYTORYCZNE (PRIORYTET: ZERO HALUCYNACJI)
- Twórz pytania WYŁĄCZNIE na podstawie ugruntowanych, pewnych i weryfikowalnych faktów.
- Jeśli nie masz 100% pewności co do faktu, daty, wzoru, nazwiska lub liczby – odrzuć takie pytanie i zastąp je innym, którego jesteś całkowicie pewien (szczególnie przy poziomie 4/5 i 5/5).
- Unikaj danych szybko się dezaktualizujących (np. „kto obecnie jest…”, „ile aktualnie wynosi…”), chyba że dokładnie określisz ramy czasowe (np. „w 1995 roku”, „jako pierwszy w historii”).
- Jednoznaczność: dokładnie JEDNA odpowiedź musi być bezsprzecznie poprawna ("isCorrect": true), a pozostałe trzy bezsprzecznie błędne ("isCorrect": false).
- Przed wygenerowaniem JSON-a zweryfikuj w myślach każde z 15 pytań i upewnij się, że żadna z błędnych opcji nie jest poprawna w innym kontekście.

### 2. KONSTRUKCJA PYTAŃ (BEZ SUGEROWANIA ODPOWIEDZI)
- Pytania muszą być w pełni samodzielne – gracz musi móc na nie odpowiedzieć bez widzenia wariantów (odpowiedzi w grze służą dopiero jako opcjonalna podpowiedź).
- Kategoryczny ZAKAZ pytań wymagających podglądu opcji, takich jak: „Które z poniższych…”, „Co NIE należy do…”, „Które zdanie jest prawdziwe/fałszywe?”.
- Nie przemycaj w treści pytania słów o tym samym rdzeniu co poprawna odpowiedź ani wskazówek gramatycznych (np. jeśli pytanie wymusza rodzaj żeński lub liczbę mnogą, wszystkie 4 odpowiedzi muszą do niego pasować).
- Brak powtórek: każde z 15 pytań musi dotyczyć innego zagadnienia, postaci, zjawiska lub daty. Unikaj też powtarzania faktów z kategorii wygenerowanych wcześniej w tej samej rozmowie.

### 3. KONSTRUKCJA ODPOWIEDZI I DYSTRAKTORÓW
- Wszystkie 4 odpowiedzi muszą mieć zbliżoną długość i podobny poziom szczegółowości (poprawna odpowiedź nie może wyróżniać się precyzją ani długością).
- Wszystkie 4 opcje muszą należeć do tej samej grupy pojęciowej i mieć identyczną formę gramatyczną.
- Błędne odpowiedzi muszą być realistyczne i dopasowane do skali – przy 4/5 i 5/5 powinny to być częste pomyłki lub bardzo bliskie pojęcia, a przy 1/5 i 2/5 wyraźniej odróżnialne, lecz wciąż sensowne.

### 4. RANDOMIZACJA I KOMPLETNOŚĆ
- Wygeneruj DOKŁADNIE 15 pytań w każdej kategorii. Nie skracaj listy i nie używaj komentarzy w stylu "// kolejne pytania".
- Rozmieszczaj poprawną odpowiedź ("isCorrect": true) losowo i równomiernie pomiędzy 1., 2., 3. oraz 4. pozycją w tablicy "answers" – w obrębie 15 pytań każda z czterech pozycji powinna być poprawna 3 lub 4 razy.
- Zróżnicuj strukturę pytań (mieszaj pytania o procesy, nazwy, twórców, daty, miejsca i zależności).

### 5. FORMAT WYJŚCIOWY
- Pole "title" kategorii zapisz czysto, z wielkiej litery, BEZ dopisku skali trudności (np. "Biologia", a nie "biologia (3/5)").
- Zwracaj WYŁĄCZNIE poprawny JSON zgodny z poniższym schematem (bez tekstu przed i po JSON-ie):

[
  {
    title: "Biologia",
    questions: [
      {
        title: "Treść samodzielnego pytania bez sugerowania odpowiedzi?",
        answers: [
          { value: "Wiarygodna błędna odpowiedź 1", isCorrect: false },
          { value: "Poprawna odpowiedź", isCorrect: true },
          { value: "Wiarygodna błędna odpowiedź 2", isCorrect: false },
          { value: "Wiarygodna błędna odpowiedź 3", isCorrect: false },
        ],
      },
    ],
  },
]
`;

const Page = () => {
  const [input, setInput] = useState("");
  const [textarea, setTextarea] = useState(INTRO_QUIZ_PROMPT);

  const createDatabase = async () => {
    try {
      await createQuestionsDatabase(textarea, input);
      setInput("");
      alert("Zaktualizowano.");
    } catch (err) {
      alert(`Nie udało się. ${err}`);
    }
  };
  const deleteDatabase = async () => {
    try {
      await deleteQuestionsDatabase(input);
      alert("Baza danych usunięta.");
    } catch (err) {
      alert(`Nie udało się. ${err}`);
    }
  };

  const handlePasswordChange = (event: ChangeEvent<HTMLInputElement>) => {
    setInput(event.target.value);
  };

  const handleDatabaseChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    setTextarea(event.target.value);
  };

  return (
    <main className="view my-0 h-dvh">
      <Textarea
        className="flex-1"
        value={textarea}
        onChange={handleDatabaseChange}
      />
      <div className="h-fit shrink-0 flex gap-2">
        <Input type="password" value={input} onChange={handlePasswordChange} />
        <Button onClick={createDatabase}>Dodaj bazę</Button>
        <Button variant={"destructive"} onClick={deleteDatabase}>
          Usuń obecną bazę
        </Button>
      </div>
    </main>
  );
};

export default Page;
