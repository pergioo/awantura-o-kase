"use client";

import { useEffect } from "react";
import { useShallow } from "zustand/react/shallow";

import { useGameState } from "@/store";

/** Uruchamia serwer socketów, pokazuje brak połączenia i błędy. */
const Status = () => {
  const { connected, error, clearError } = useGameState(
    useShallow((state) => ({
      connected: state.connected,
      error: state.error,
      clearError: state.clearError,
    }))
  );

  useEffect(() => {
    fetch("/api/socket");
  }, []);

  useEffect(() => {
    if (!error) return;
    const timeout = setTimeout(clearError, 5000);
    return () => clearTimeout(timeout);
  }, [error, clearError]);

  return (
    <div
      aria-live="polite"
      className="fixed inset-x-0 bottom-4 z-[60] flex flex-col items-center gap-2 px-4"
    >
      {!connected && (
        <p className="rounded-full border bg-card px-4 py-2 text-sm text-muted-foreground shadow-lg">
          Łączenie z serwerem…
        </p>
      )}
      {error && (
        <button
          onClick={clearError}
          className="rounded-lg bg-red-600 px-4 py-3 text-sm font-semibold text-white shadow-lg"
        >
          {error}
        </button>
      )}
    </div>
  );
};

export { Status };
