"use client";

import { FormEvent, KeyboardEvent, useState } from "react";
import { StarIcon, XMarkIcon } from "@heroicons/react/24/solid";
import { PlusIcon } from "@heroicons/react/24/outline";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import type { FormPlayer } from "@/features/team/types";
import { useTeamState } from "@/store";
import { cn } from "@/lib/utils";

const NewTeam = ({
  onCreated,
  className,
}: {
  onCreated?: () => void;
  className?: string;
} = {}) => {
  const createTeam = useTeamState((state) => state.createTeam);
  const [name, setName] = useState("");
  const [color, setColor] = useState("#f5c542");
  const [players, setPlayers] = useState<FormPlayer[]>([]);
  const [playerName, setPlayerName] = useState("");
  const [isCapitan, setIsCapitan] = useState(false);
  const [error, setError] = useState("");

  const addPlayer = () => {
    if (!playerName.trim()) return;
    setPlayers((prev) => [
      ...(isCapitan ? prev.map((p) => ({ ...p, isCapitan: false })) : prev),
      { name: playerName.trim(), isCapitan },
    ]);
    setPlayerName("");
    setIsCapitan(false);
  };

  const handlePlayerKey = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    addPlayer();
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (name.trim().length < 2) {
      setError("Nazwa musi mieć co najmniej 2 znaki.");
      return;
    }
    createTeam({ name: name.trim(), color, players });
    setName("");
    setPlayers([]);
    setPlayerName("");
    setError("");
    onCreated?.();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        "flex w-full max-w-md flex-col gap-3 rounded-xl border bg-card p-4",
        className
      )}
    >
      <h2 className="text-lg font-bold">Nowa drużyna</h2>
      <div className="flex gap-2">
        <label className="flex flex-1 flex-col gap-1 text-sm">
          Nazwa
          <Input value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="flex w-16 flex-col gap-1 text-sm">
          Kolor
          <Input
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
          />
        </label>
      </div>
      {error && <p className="text-xs text-destructive">{error}</p>}

      {!!players.length && (
        <ul className="flex flex-wrap gap-1">
          {players.map((player, index) => (
            <li
              key={index}
              className="inline-flex items-center gap-1 rounded-md bg-secondary px-2 py-1 text-sm"
            >
              {player.isCapitan && <StarIcon className="size-4 text-primary" />}
              {player.name}
              <Button
                type="button"
                size="icon-xs"
                variant="ghost"
                aria-label={`Usuń zawodnika ${player.name}`}
                onClick={() =>
                  setPlayers((prev) => prev.filter((_, i) => i !== index))
                }
              >
                <XMarkIcon className="size-4" />
              </Button>
            </li>
          ))}
        </ul>
      )}

      <div className="flex gap-2">
        <Input
          value={playerName}
          onChange={(e) => setPlayerName(e.target.value)}
          onKeyDown={handlePlayerKey}
          placeholder="Imię zawodnika"
          aria-label="Imię zawodnika"
        />
        <Button
          type="button"
          size="icon"
          variant="secondary"
          onClick={addPlayer}
          aria-label="Dodaj zawodnika"
        >
          <PlusIcon className="size-5" />
        </Button>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <Switch checked={isCapitan} onCheckedChange={setIsCapitan} />
        Ten zawodnik jest prowadzącym
      </label>

      <Button type="submit">Dodaj drużynę</Button>
    </form>
  );
};

export { NewTeam };
