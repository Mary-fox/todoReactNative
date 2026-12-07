import AsyncStorage from "@react-native-async-storage/async-storage";
import { Category } from "../types/category";
import { DEFAULT_CATEGORIES } from "../constants/defaultCategories";

const KEY = "@categories";

export const CategoryStorage = {
  async get(): Promise<Category[]> {
    const data = await AsyncStorage.getItem(KEY);

    if (data) {
      return JSON.parse(data);
    }

    await this.set(DEFAULT_CATEGORIES);

    return DEFAULT_CATEGORIES;
  },

  async set(categories: Category[]): Promise<void> {
    await AsyncStorage.setItem(KEY, JSON.stringify(categories));
  },
};
