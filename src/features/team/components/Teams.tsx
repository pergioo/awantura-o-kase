"use client";

import { Team } from "@/features/team/components/Team";
import { useTeamState } from "@/store";

const Teams = ({ isAdmin = false }: { isAdmin?: boolean }) => {
  const teams = useTeamState((state) => state.teams);

  return (
    <>
      <b>Zespoły</b>
      <div className="grid grid-cols-2 md:grid-cols-4 w-full gap-4 justify-center">
        {teams.map((team, index) => (
          <Team
            key={`TEAM_${index}_${team.id}`}
            team={team}
            isAdmin={isAdmin}
          />
        ))}
      </div>
    </>
  );
};

export { Teams };
