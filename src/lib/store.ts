"use client";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export interface FitItem {
  key: string;
  productId: string;
  fit: string;
  shade: string;
}

interface State {
  items: FitItem[];
  drawer: boolean;
  focus: string | null;
  loaded: boolean;
  add: (i: Omit<FitItem, "key">) => void;
  remove: (key: string) => void;
  clear: () => void;
  setDrawer: (v: boolean) => void;
  setFocus: (id: string | null) => void;
  setLoaded: () => void;
}

export const useStore = create<State>()(
  persist(
    (set) => ({
      items: [],
      drawer: false,
      focus: null,
      loaded: false,
      add: (i) => set((s) => ({ items: [...s.items, { ...i, key: `${i.productId}-${Date.now()}` }] })),
      remove: (key) => set((s) => ({ items: s.items.filter((x) => x.key !== key) })),
      clear: () => set({ items: [] }),
      setDrawer: (drawer) => set({ drawer }),
      setFocus: (focus) => set({ focus }),
      setLoaded: () => set({ loaded: true }),
    }),
    {
      name: "mizaj-fitting-list",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ items: s.items }),
    },
  ),
);
