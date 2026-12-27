"use client";

import { FormEvent, useState } from "react";
import { StarIcon } from "@heroicons/react/24/solid";
import { ArrowPathIcon, TrashIcon } from "@heroicons/react/24/outline";
import { useShallow } from "zustand/react/shallow";

import type { TeamWithPlayers } from "@/features/team/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useGameState, useTeamState } from "@/store";
import { cn, formatNumber } from "@/lib/utils";

const AmountForm = ({
  label,
  action,
  onSubmit,
  disabled,
}: {
  label: string;
  action: string;
  onSubmit: (amount: number) => void;
  disabled?: boolean;
}) => {
  const [value, setValue] = useState("");

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (value === "") return;
    onSubmit(Number(value));
    setValue("");
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-1">
      <Input
        type="number"
        step={1}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        aria-label={label}
        placeholder={label}
      />
      <Button type="submit" variant="outline" disabled={disabled}>
        {action}
      </Button>
    </form>
  );
};

const Team = ({
  team: { balance, color, id, inAuction, players, name },
  isAdmin = false,
  isLeader = false,
}: {
  team: TeamWithPlayers;
  isAdmin?: boolean;
  isLeader?: boolean;
}) => {
  const { deleteTeam, updateTeamBalance, updateTeamAuction, restartTeam } =
    useTeamState(
      useShallow((state) => ({
        deleteTeam: state.deleteTeam,
        updateTeamBalance: state.updateTeamBalance,
        updateTeamAuction: state.updateTeamAuction,
        restartTeam: state.restartTeam,
      }))
    );
  const gameId = useGameState((state) => state.game?.id);

  return (
    <article
      className={cn(
        "flex min-w-0 flex-col gap-3 rounded-xl border border-t-8 bg-card p-4",
        !isAdmin && "tv:gap-2 tv:p-3",
        isLeader && "ring-2 ring-primary"
      )}
      style={{ borderTopColor: color }}
    >
      <header className="flex items-center gap-2">
        <h3 className="flex-1 truncate text-lg font-bold">{name}</h3>
        {isAdmin && (
          <>
            <Button
              size="icon"
              variant="ghost"
              aria-label={`Zresetuj budżet: ${name}`}
              title="Zresetuj budżet"
              onClick={() =>
                confirm(`Zresetować budżet drużyny ${name}?`) && restartTeam(id)
              }
            >
              <ArrowPathIcon className="size-5" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              aria-label={`Usuń drużynę ${name}`}
              title="Usuń drużynę"
              onClick={() =>
                confirm(`Usunąć drużynę ${name}?`) && deleteTeam(id)
              }
            >
              <TrashIcon className="size-5 text-destructive" />
            </Button>
          </>
        )}
      </header>

      <dl className="flex flex-wrap justify-between gap-x-3 gap-y-1">
        <div>
          <dt className="label">Budżet</dt>
          <dd className="text-xl font-bold tabular-nums">
            {formatNumber(balance)}
          </dd>
        </div>
        <div>
          <dt className="label">Licytacja</dt>
          <dd className="text-xl font-bold tabular-nums text-primary">
            {formatNumber(inAuction)}
          </dd>
        </div>
      </dl>

      {isAdmin && (
        <div className="flex flex-col gap-1">
          <AmountForm
            label="Łączna stawka"
            action="Licytuj"
            disabled={!gameId}
            onSubmit={(bid) => gameId && updateTeamAuction(gameId, id, bid)}
          />
          <AmountForm
            label="Korekta +/−"
            action="Dodaj"
            onSubmit={(amount) => updateTeamBalance(id, amount)}
          />
        </div>
      )}

      {!!players.length && (
        <ul className="flex flex-wrap gap-1" aria-label="Członkowie">
          {players.map((player) => (
            <li
              key={player.id}
              className="inline-flex items-center gap-1 rounded-md bg-secondary px-2 py-1 text-xs"
            >
              {player.isCapitan && (
                <StarIcon
                  className="size-3 text-primary"
                  aria-label="prowadzący"
                />
              )}
              {player.name}
            </li>
          ))}
        </ul>
      )}
    </article>
  );
};

export { Team };
