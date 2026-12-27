import { GameError } from "@/lib/errors";

type ErrorEmitter = {
  emit: (event: "errorMessage", message: string) => unknown;
};

/** Bez tego wyjątek w handlerze socketu to nieobsłużony reject, a UI milczy. */
export const safe =
  <A extends unknown[]>(
    socket: unknown,
    handler: (...args: A) => Promise<void>
  ) =>
  async (...args: A) => {
    try {
      await handler(...args);
    } catch (error) {
      console.error(error);
      (socket as ErrorEmitter).emit(
        "errorMessage",
        error instanceof GameError ? error.message : "Coś poszło nie tak."
      );
    }
  };
