"use client";
import { ChangeEvent, useState } from "react";

import { Button } from "@/components/ui/button";
import { createQuestionsDatabase } from "@/actions/questionsDatabase";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";

const Page = () => {
  const [input, setInput] = useState("");
  const [textarea, setTextarea] = useState("");

  const handleSubmit = async () => {
    await createQuestionsDatabase(textarea, input);
    setInput("");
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
        <Button onClick={handleSubmit}>Dodaj bazę</Button>
      </div>
    </main>
  );
};

export default Page;
