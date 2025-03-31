import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { StateCreator, StoreApi, UseBoundStore } from "zustand";

type CreateStoreConfig<T> = {
  state: StateCreator<T>;
};

type CreatePersistStoreConfig<T> = CreateStoreConfig<T> & {
  name: string;
};

const createStore = <T>({
  state,
}: CreateStoreConfig<T>): UseBoundStore<StoreApi<T>> => create<T>()(state);

const createPersistStore = <T>({
  name,
  state,
}: CreatePersistStoreConfig<T>): UseBoundStore<StoreApi<T>> =>
  create<T>()(
    persist(state, {
      name,
      storage: createJSONStorage(() => localStorage),
    })
  );

export { createStore, createPersistStore };
