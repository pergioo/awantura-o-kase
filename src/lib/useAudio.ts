import { useCallback, useEffect, useRef, useState } from "react";

import type { Track } from "@/lib/tracks";

export const useAudio = () => {
  const ref = useRef<HTMLAudioElement>(null);
  const next = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [track, setTrack] = useState<Track | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const play = useCallback((newTrack: Track) => {
    const audio = ref.current;
    if (!audio) return;
    clearTimeout(next.current);
    audio.src = newTrack.src;
    setTrack(newTrack);
    audio.play().catch((e) => console.error("Błąd odtwarzania:", e));
  }, []);

  const playLater = useCallback(
    (newTrack: Track, ms: number) => {
      clearTimeout(next.current);
      next.current = setTimeout(() => play(newTrack), ms);
    },
    [play]
  );

  const pause = useCallback(() => {
    clearTimeout(next.current);
    ref.current?.pause();
  }, []);

  const resume = useCallback(() => {
    if (ref.current?.src) ref.current.play().catch(console.error);
  }, []);

  useEffect(() => () => clearTimeout(next.current), []);

  return {
    track,
    isPlaying,
    play,
    playLater,
    pause,
    resume,
    audioProps: {
      ref,
      onPlay: () => setIsPlaying(true),
      onPause: () => setIsPlaying(false),
      onEnded: () => setIsPlaying(false),
    },
  };
};
