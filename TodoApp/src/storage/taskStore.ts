import { create } from "zustand";
import { TaskStorage } from "../services/tasksStorage";
import { Task, TaskPriority } from "../types/task";

type TaskState = {
  tasks: Task[];
  load: () => Promise<void>;
  add: (
    title: string,
    categoryId: string | null,
    priority: TaskPriority,
    deadline: number | null,
  ) => Promise<void>;
  update: (
    id: string,
    title: string,
    categoryId: string | null,
    priority: TaskPriority,
    deadline: number | null,
  ) => Promise<void>;
  toggle: (id: string) => Promise<void>;
  remove: (id: string) => Promise<void>;
};

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: [],

  load: async () => {
    const tasks = await TaskStorage.get();
    set({ tasks });
  },

  add: async (title, categoryId, priority, deadline) => {
    const now = Date.now();

    const newTask: Task = {
      id: now.toString(),
      title,
      completed: false,
      priority,
      categoryId,
      deadline,
      createdAt: now,
      updatedAt: now,
    };

    const updated = [...get().tasks, newTask];

    set({ tasks: updated });
    await TaskStorage.set(updated);
  },

  update: async (id, title, categoryId, priority, deadline) => {
    const updated = get().tasks.map((task) =>
      task.id === id
        ? {
            ...task,
            title,
            categoryId,
            priority,
            deadline,
            updatedAt: Date.now(),
          }
        : task,
    );

    set({ tasks: updated });
    await TaskStorage.set(updated);
  },

  toggle: async (id) => {
    const updated = get().tasks.map((task) =>
      task.id === id
        ? {
            ...task,
            completed: !task.completed,
            updatedAt: Date.now(),
          }
        : task,
    );

    set({ tasks: updated });
    await TaskStorage.set(updated);
  },

  remove: async (id) => {
    const updated = get().tasks.filter((task) => task.id !== id);

    set({ tasks: updated });
    await TaskStorage.set(updated);
  },
}));
