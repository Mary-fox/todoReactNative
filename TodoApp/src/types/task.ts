export type TaskPriority = "low" | "medium" | "high";

export type Task = {
  id: string;
  title: string;
  completed: boolean;

  priority: TaskPriority;
  categoryId: string | null;
  deadline: number | null;

  createdAt: number;
  updatedAt: number;
};
