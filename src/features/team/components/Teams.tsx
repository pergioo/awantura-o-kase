"use client";

import { Team } from "@/features/team/components/Team";
import { useTeamState } from "@/store";
import { cn } from "@/lib/utils";

const Teams = ({ isAdmin = false }: { isAdmin?: boolean }) => {
  const teams = useTeamState((state) => state.teams);
  const topBid = Math.max(0, ...teams.map((team) => team.inAuction));
  // Wyróżniamy lidera tylko, gdy ktoś faktycznie przebił pozostałych.
  const isContested = teams.some((team) => team.inAuction < topBid);

  if (!teams.length)
    return (
      <p className="w-full rounded-xl border border-dashed py-8 text-center text-muted-foreground">
        Nie ma jeszcze żadnych drużyn.
      </p>
    );

  return (
    <div
      className={cn(
        "grid w-full gap-3 grid-cols-[repeat(auto-fit,minmax(14rem,1fr))]",
        // Na TV wszystkie drużyny w jednym rzędzie.
        !isAdmin && "tv:grid-flow-col tv:auto-cols-fr tv:grid-cols-none"
      )}
    >
      {teams.map((team) => (
        <Team
          key={team.id}
          team={team}
          isAdmin={isAdmin}
          isLeader={isContested && team.inAuction === topBid}
        />
      ))}
    </div>
  );
};

export { Teams };
