import { create } from "zustand";
import { CategoryStorage } from "../services/categoryStorage";
import { Category } from "../types/category";

type CategoryState = {
  categories: Category[];
  load: () => Promise<void>;
};

export const useCategoryStore = create<CategoryState>((set) => ({
  categories: [],

  load: async () => {
    const categories = await CategoryStorage.get();

    set({ categories });
  },
}));
