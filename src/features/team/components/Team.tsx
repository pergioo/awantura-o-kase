"use client";
import { ChangeEvent, useState } from "react";
import { StarIcon } from "@heroicons/react/24/solid";
import { ArrowPathIcon, TrashIcon } from "@heroicons/react/24/outline";
import { useShallow } from "zustand/react/shallow";

import type { TeamWithPlayers } from "@/features/team/types";
import { Button } from "@/components/ui/button";
import { useGameState, useTeamState } from "@/store";
import { Input } from "@/components/ui/input";
import { ROUND_COST } from "@/lib/constans";
import { cn } from "@/lib/utils";

const Team = ({
  team: { balance, color, id, inAuction, players, name },
  isAdmin = false,
}: {
  team: TeamWithPlayers;
  isAdmin?: boolean;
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

  const [newBalance, setNewBalance] = useState(0);
  const [newInAuction, setNewInAuction] = useState(0);

  const isDisabled = balance <= ROUND_COST;

  const handleDeleteTeam = () => {
    deleteTeam(id);
  };
  const handleBalanceChange = (event: ChangeEvent<HTMLInputElement>) => {
    setNewBalance(+event.target.value);
  };
  const handleInAuctionChange = (event: ChangeEvent<HTMLInputElement>) => {
    setNewInAuction(+event.target.value);
  };
  const handleBalanceSave = () => {
    updateTeamBalance(id, newBalance);
    setNewBalance(0);
  };
  const handleInAuctionSave = () => {
    if (gameId) {
      updateTeamAuction(gameId, id, newInAuction);
      setNewInAuction(0);
    }
  };
  const handleTeamRestart = () => {
    restartTeam(id);
  };

  return (
    <div
      className={cn(
        "flex flex-col gap-2 border-2 p-4 rounded-md relative",
        isDisabled &&
          (isAdmin
            ? "border-destructive bg-transparent"
            : "*:opacity-25 bg-gray-100 border-0")
      )}
      style={{
        borderColor: color,
      }}
    >
      <div className="flex items-center gap-2">
        <b
          className="flex-1 inline-flex [text-shadow:_0_0px_30px_rgba(0,0,0,0.3)]"
          style={{
            color,
          }}
        >
          {name}
        </b>
        {isAdmin && (
          <>
            <Button onClick={handleTeamRestart} size="icon-xs" variant="ghost">
              <ArrowPathIcon className="size-5" />
            </Button>
            <Button onClick={handleDeleteTeam} size="icon-xs" variant="ghost">
              <TrashIcon className="text-destructive size-5" />
            </Button>
          </>
        )}
      </div>
      <div>
        <p className="text-xs">Członkowie</p>
        <div className="flex gap-1 flex-wrap mt-1">
          {players.map((player, index) => (
            <span
              key={`TEAM_${id}_MEMBER_${index}`}
              className="inline-flex bg-white w-fit px-2 py-1 rounded gap-1 border"
            >
              {player.isCapitan && (
                <StarIcon className="size-5 text-yellow-300" />
              )}
              {player.name}
            </span>
          ))}
        </div>
      </div>
      <div>
        <p className="text-xs">Budżet</p>
        <b>{balance} PLN</b>
        {isAdmin && (
          <div className="flex gap-1 items-center">
            <Input
              type="number"
              value={newBalance}
              onChange={handleBalanceChange}
            />
            <Button variant="outline" onClick={handleBalanceSave}>
              Dodaj
            </Button>
          </div>
        )}
      </div>
      <div>
        <p className="text-xs"> Licytacja</p>
        <b>{inAuction} PLN</b>
        {isAdmin && (
          <div className="flex gap-1">
            <Input
              type="number"
              value={newInAuction}
              onChange={handleInAuctionChange}
              min={0}
            />
            <Button variant="outline" onClick={handleInAuctionSave}>
              Zmień
            </Button>
          </div>
        )}
      </div>
      <div
        className="-z-10 absolute w-full h-full left-0 top-0 opacity-5"
        style={{
          backgroundColor: color,
        }}
      />
    </div>
  );
};

export { Team };
