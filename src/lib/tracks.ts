export type Track = { id: string; label: string; src: string };

export const tracks = {
  intro: { id: "intro", label: "Intro", src: "/audio/intro.mp3" },
  rules: { id: "rules", label: "Zasady", src: "/audio/opis zasad.mp3" },
  teams: {
    id: "teams",
    label: "Drużyny",
    src: "/audio/przedstawienie druzyn.mp3",
  },
  drawing: { id: "drawing", label: "Losowanie", src: "/audio/losowanie.mp3" },
  category: {
    id: "category",
    label: "Kategoria",
    src: "/audio/wylosowana-kategoria.mp3",
  },
} satisfies Record<string, Track>;

export const answerTracks: Track[] = [1, 2, 3, 4, 5].map((n) => ({
  id: `answer-${n}`,
  label: `Czas ${n}`,
  src: `/audio/pytanie ${n}.mp3`,
}));
