import { ChangeEvent, useState } from "react";
import { useFormik } from "formik";
import { z } from "zod";
import { StarIcon, XMarkIcon } from "@heroicons/react/24/solid";
import { PlusIcon } from "@heroicons/react/24/outline";

import { Button } from "@/components/ui/button";
import { FormPlayer, FormTeam } from "@/features/team/types";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useTeamState } from "@/store";

const schema = z.object({
  name: z.string().min(2, "Nazwa musi mieć co najmniej 2 znaki"),
});

const validate = (values: FormTeam) => {
  const result = schema.safeParse(values);
  if (!result.success) {
    return result.error.format();
  }
  return {};
};

const NewPlayer = ({
  onSubmit,
}: {
  onSubmit: (player: FormPlayer) => void;
}) => {
  const [player, setPlayer] = useState<FormPlayer>({
    name: "",
    isCapitan: false,
  });

  const handleNameChange = (event: ChangeEvent<HTMLInputElement>) => {
    setPlayer((prev) => ({
      ...prev,
      name: event.target.value,
    }));
  };

  const handleSwitchChange = (state: boolean) => {
    setPlayer((prev) => ({
      ...prev,
      isCapitan: state,
    }));
  };

  const handleSubmit = () => {
    setPlayer({
      name: "",
      isCapitan: false,
    });
    onSubmit(player);
  };

  return (
    <>
      <div className="flex gap-2">
        <Input
          type="text"
          name="name"
          value={player.name}
          onChange={handleNameChange}
        />
        <Button
          type="button"
          size="icon"
          variant="secondary"
          onClick={handleSubmit}
        >
          <PlusIcon className="size-5" />
        </Button>
      </div>
      <div className="flex items-center space-x-2">
        <Switch
          id="capitan"
          checked={player.isCapitan}
          onCheckedChange={handleSwitchChange}
        />
        <label htmlFor="capitan">Ten zawodnik jest prowadzącym</label>
      </div>
    </>
  );
};

const NewTeam = () => {
  const createTeam = useTeamState((state) => state.createTeam);
  const formik = useFormik<FormTeam>({
    initialValues: {
      name: "",
      color: "#000000",
      players: [],
    },
    validate,
    onSubmit: (values) => {
      createTeam(values);
      formik.resetForm();
    },
  });

  const handleAddPlayer = (player: FormPlayer) => {
    formik.setFieldValue("players", [...formik.values.players, player]);
  };
  const handleRemovePlayer = (name: string) => {
    formik.setFieldValue(
      "players",
      formik.values.players.filter((palyer) => palyer.name !== name)
    );
  };

  return (
    <form
      onSubmit={formik.handleSubmit}
      className="flex flex-col gap-3 p-4 border rounded-md"
    >
      <div className="flex gap-2 min-w-sm">
        <div className="flex-1 flex flex-col gap-1">
          <label>Nazwa zespołu</label>
          <Input type="text" {...formik.getFieldProps("name")} />
          {formik.touched.name && formik.errors.name && (
            <div className="text-xs text-destructive">
              {formik.errors.name._errors[0]}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-1 w-14">
          <label>Kolor</label>
          <Input type="color" {...formik.getFieldProps("color")} />
          {formik.touched.color && formik.errors.color && (
            <div className="text-xs text-destructive">
              {formik.errors.color._errors[0]}
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <label>Zawodnicy</label>
        {!!formik.values.players.length && (
          <div className="flex gap-1 flex-wrap mb-2">
            {formik.values.players.map((player, index) => (
              <span
                key={`ADD_PLAYER_${index}`}
                className="inline-flex bg-white w-fit px-2 py-1 rounded gap-1 border"
              >
                {player.isCapitan && (
                  <StarIcon className="size-5 text-yellow-300" />
                )}
                {player.name}
                <Button
                  type="button"
                  size="icon-xs"
                  variant="ghost"
                  onClick={() => handleRemovePlayer(player.name)}
                >
                  <XMarkIcon className="size-5" />
                </Button>
              </span>
            ))}
          </div>
        )}
        <NewPlayer onSubmit={handleAddPlayer} />
      </div>

      <Button type="submit">Dodaj zespół</Button>
    </form>
  );
};

export { NewTeam };
