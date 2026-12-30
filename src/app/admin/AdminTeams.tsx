"use client";

import { FormEvent, useState } from "react";
import {
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Star,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { useShallow } from "zustand/react/shallow";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NewTeam } from "@/features/team/components/NewTeam";
import type { TeamWithPlayers } from "@/features/team/types";
import { useGameState, useTeamState } from "@/store";
import { cn, formatNumber } from "@/lib/utils";

const InlineAmountForm = ({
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
    <form onSubmit={handleSubmit} className="flex gap-1.5">
      <Input
        type="number"
        step={1}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        aria-label={label}
        placeholder={label}
        className="h-8 text-xs"
      />
      <Button
        type="submit"
        size="sm"
        variant="secondary"
        disabled={disabled || value === ""}
        className="h-8 px-2.5 text-xs"
      >
        {action}
      </Button>
    </form>
  );
};

const AdminTeamRow = ({
  team,
  isLeader,
  gameId,
  isEditing,
  onToggleEdit,
}: {
  team: TeamWithPlayers;
  isLeader: boolean;
  gameId?: number;
  isEditing: boolean;
  onToggleEdit: () => void;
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

  return (
    <li
      className={cn(
        "flex flex-col gap-2 rounded-lg border border-l-4 bg-background/40 p-2.5 transition-colors",
        isLeader && "ring-1 ring-primary"
      )}
      style={{ borderLeftColor: team.color }}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="truncate font-bold">{team.name}</span>
            {isLeader && (
              <span className="rounded bg-primary/20 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary">
                Lider
              </span>
            )}
          </div>
          {!!team.players.length && (
            <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
              {team.players.map((player) => (
                <span key={player.id} className="inline-flex items-center gap-0.5">
                  {player.isCapitan && (
                    <Star
                      className="size-3 fill-primary text-primary"
                      aria-label="prowadzący"
                    />
                  )}
                  {player.name}
                </span>
              ))}
            </p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <div className="text-right">
            <p className="text-sm font-bold tabular-nums">
              {formatNumber(team.balance)} PLN
            </p>
            {team.inAuction > 0 && (
              <p className="text-xs font-semibold tabular-nums text-primary">
                stawka {formatNumber(team.inAuction)}
              </p>
            )}
          </div>
          <Button
            type="button"
            size="icon-xs"
            variant={isEditing ? "secondary" : "ghost"}
            onClick={onToggleEdit}
            aria-label={`Korekty drużyny ${team.name}`}
            aria-expanded={isEditing}
            title="Korekty drużyny"
          >
            {isEditing ? (
              <X className="size-3.5" />
            ) : (
              <SlidersHorizontal className="size-3.5" />
            )}
          </Button>
        </div>
      </div>

      {isEditing && (
        <div className="flex flex-col gap-2 border-t pt-2">
          <InlineAmountForm
            label="Korekta budżetu (+/−)"
            action="Dodaj"
            onSubmit={(amount) => updateTeamBalance(team.id, amount)}
          />
          {gameId && (
            <InlineAmountForm
              label="Korekta łącznej stawki"
              action="Ustaw"
              onSubmit={(bid) => updateTeamAuction(gameId, team.id, bid)}
            />
          )}
          <div className="flex items-center justify-between gap-2 pt-0.5">
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-7 flex-1 text-xs"
              onClick={() =>
                confirm(`Zresetować budżet drużyny ${team.name}?`) &&
                restartTeam(team.id)
              }
            >
              <RotateCcw className="size-3" />
              Reset budżetu
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="h-7 px-2 text-xs text-destructive hover:bg-destructive/15 hover:text-destructive"
              onClick={() =>
                confirm(`Usunąć drużynę ${team.name}?`) && deleteTeam(team.id)
              }
            >
              <Trash2 className="size-3" />
              Usuń
            </Button>
          </div>
        </div>
      )}
    </li>
  );
};

const AdminTeams = ({
  showNewForm,
  onToggleNewForm,
}: {
  showNewForm: boolean;
  onToggleNewForm: (open: boolean) => void;
}) => {
  const { teams, closeAuction } = useTeamState(
    useShallow((state) => ({
      teams: state.teams,
      closeAuction: state.resetTeamsAuction,
    }))
  );
  const gameId = useGameState((state) => state.game?.id);
  const [editingTeamId, setEditingTeamId] = useState<number | null>(null);

  const topBid = Math.max(0, ...teams.map((team) => team.inAuction));
  const isContested = teams.some((team) => team.inAuction < topBid);
  const isFormOpen = showNewForm || teams.length === 0;

  return (
    <section className="flex w-full flex-col gap-3 rounded-xl border bg-card p-3.5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-1.5 text-sm font-bold">
          <Users className="size-4 text-primary" />
          Drużyny ({teams.length})
        </h2>
        <div className="flex items-center gap-1">
          {topBid > 0 && (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="h-7 px-2 text-xs text-muted-foreground"
              onClick={() =>
                confirm("Wyzerować stawki licytacji wszystkich drużyn?") &&
                closeAuction()
              }
            >
              Zeruj stawki
            </Button>
          )}
          {teams.length > 0 && (
            <Button
              type="button"
              size="sm"
              variant={isFormOpen ? "secondary" : "outline"}
              className="h-7 px-2 text-xs"
              onClick={() => onToggleNewForm(!isFormOpen)}
            >
              {isFormOpen ? (
                <>
                  <X className="size-3.5" />
                  Zamknij
                </>
              ) : (
                <>
                  <Plus className="size-3.5" />
                  Dodaj
                </>
              )}
            </Button>
          )}
        </div>
      </div>

      {teams.length > 0 && (
        <ul className="flex flex-col gap-2">
          {teams.map((team) => (
            <AdminTeamRow
              key={team.id}
              team={team}
              gameId={gameId}
              isLeader={isContested && team.inAuction === topBid}
              isEditing={editingTeamId === team.id}
              onToggleEdit={() =>
                setEditingTeamId((prev) => (prev === team.id ? null : team.id))
              }
            />
          ))}
        </ul>
      )}

      {isFormOpen && (
        <NewTeam
          className="max-w-none bg-background/50 p-3"
          onCreated={() => {
            if (teams.length === 0) onToggleNewForm(true);
          }}
        />
      )}
    </section>
  );
};

export { AdminTeams };
