"use client";
import { ChangeEvent, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  createQuestionsDatabase,
  deleteQuestionsDatabase,
} from "@/actions/questionsDatabase";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";

const Page = () => {
  const [input, setInput] = useState("");
  const [textarea, setTextarea] = useState(
    `Stwórz pytania i odpowiedzi według wzoru poniżej. Pytania pisz tak, aby można było odpowiadać na nie bez odpowiedzi (one mogą służyć doperio póżniej, jako opcjonalna podpowiedź). Odpowiedzi niech mają podobną długość, aby nie sugerować odpowiedzi. Niech pytania będą trudne, ale bez przesady. Oto wzór: ${JSON.stringify(
      [
        {
          title: "",
          questions: [
            {
              title: "",
              answers: [
                { value: "", isCorrect: false },
                { value: "", isCorrect: false },
                { value: "", isCorrect: false },
                { value: "", isCorrect: false },
              ],
            },
          ],
        },
      ]
    )}`
  );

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
