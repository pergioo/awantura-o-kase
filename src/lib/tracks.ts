export type Track = { id: number; name: string; src: string };
export const tracks: Track[] = [
  { id: 1, name: "intro", src: "/audio/intro.mp3" },
  { id: 2, name: "rules", src: "/audio/opis zasad.mp3" },
  { id: 3, name: "teams", src: "/audio/przedstawienie druzyn.mp3" },
  { id: 4, name: "answer", src: "/audio/pytanie 1.mp3" },
  { id: 5, name: "answer", src: "/audio/pytanie 2.mp3" },
  { id: 6, name: "answer", src: "/audio/pytanie 3.mp3" },
  { id: 7, name: "answer", src: "/audio/pytanie 4.mp3" },
  { id: 8, name: "answer", src: "/audio/pytanie 5.mp3" },
  { id: 9, name: "drawing", src: "/audio/losowanie.mp3" },
  { id: 10, name: "before-question", src: "/audio/wylosowana-kategoria.mp3" },
];
export const tracksAnswers: Track[] = [
  { id: 4, name: "answer", src: "/audio/pytanie 1.mp3" },
  { id: 5, name: "answer", src: "/audio/pytanie 2.mp3" },
  { id: 6, name: "answer", src: "/audio/pytanie 3.mp3" },
  { id: 7, name: "answer", src: "/audio/pytanie 4.mp3" },
  { id: 8, name: "answer", src: "/audio/pytanie 5.mp3" },
];
