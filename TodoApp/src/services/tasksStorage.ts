import AsyncStorage from "@react-native-async-storage/async-storage";
import { Task, TaskPriority } from "../types/task";

const KEY = "@tasks";

const isTaskPriority = (value: unknown): value is TaskPriority => {
  return value === "low" || value === "medium" || value === "high";
};

const migrateTasks = (data: unknown): Task[] => {
  if (!Array.isArray(data)) {
    return [];
  }

  return data.map((item): Task => {
    const now = Date.now();

    return {
      id: item.id,
      title: item.title,
      completed: item.completed ?? false,

      priority: isTaskPriority(item.priority) ? item.priority : "medium",

      categoryId: item.categoryId ?? null,
      deadline: item.deadline ?? null,

      createdAt: item.createdAt ?? now,
      updatedAt: item.updatedAt ?? item.createdAt ?? now,
    };
  });
};

export const TaskStorage = {
  async get(): Promise<Task[]> {
    const data = await AsyncStorage.getItem(KEY);

    if (!data) {
      return [];
    }

    const parsed: unknown = JSON.parse(data);

    const tasks = migrateTasks(parsed);

    // Сохраняем уже обновлённую модель
    await this.set(tasks);

    return tasks;
  },

  async set(tasks: Task[]): Promise<void> {
    await AsyncStorage.setItem(KEY, JSON.stringify(tasks));
  },
};
