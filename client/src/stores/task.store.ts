import { create } from "zustand";
import { Task, TaskStatus, CreateTaskInput, UpdateTaskInput } from "shared";
import { tasksApi } from "../api/index";

interface TaskState {
  tasks: Task[];
  currentTask: Task | null;
  isLoading: boolean;
  error: string | null;
}

interface TaskActions {
  fetchTasks: (params?: {
    projectId?: string;
    assigneeId?: string;
  }) => Promise<void>;
  fetchTask: (id: string) => Promise<boolean>;
  createTask: (input: CreateTaskInput) => Promise<boolean>;
  updateTask: (id: string, input: UpdateTaskInput) => Promise<boolean>;
  deleteTask: (id: string) => Promise<boolean>;
  setCurrentTask: (task: Task | null) => void;
  updateTaskStatus: (id: string, status: TaskStatus) => Promise<boolean>;
  clearError: () => void;
}

export const useTaskStore = create<TaskState & TaskActions>((set, get) => ({
  tasks: [],
  currentTask: null,
  isLoading: false,
  error: null,

  fetchTasks: async (params) => {
    set({ isLoading: true, error: null });
    try {
      const response = await tasksApi.getAll(params);
      set({ tasks: response.data.data, isLoading: false });
    } catch (error: any) {
      set({
        error: error.response?.data?.error?.message || "Failed to fetch tasks",
        isLoading: false,
      });
    }
  },

  fetchTask: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const response = await tasksApi.getById(id);
      set({ currentTask: response.data.data, isLoading: false });
      return true;
    } catch (error: any) {
      set({
        error: error.response?.data?.error?.message || "Failed to fetch task",
        isLoading: false,
      });
      return false;
    }
  },

  createTask: async (input) => {
    set({ isLoading: true, error: null });
    try {
      const response = await tasksApi.create(input);
      const task = response.data.data;
      set((state) => ({ tasks: [task, ...state.tasks], isLoading: false }));
      return true;
    } catch (error: any) {
      set({
        error: error.response?.data?.error?.message || "Failed to create task",
        isLoading: false,
      });
      return false;
    }
  },

  updateTask: async (id, input) => {
    set({ isLoading: true, error: null });
    try {
      const response = await tasksApi.update(id, input);
      const updatedTask = response.data.data;
      set((state) => ({
        tasks: state.tasks.map((t) => (t.id === id ? updatedTask : t)),
        currentTask:
          state.currentTask?.id === id ? updatedTask : state.currentTask,
        isLoading: false,
      }));
      return true;
    } catch (error: any) {
      set({
        error: error.response?.data?.error?.message || "Failed to update task",
        isLoading: false,
      });
      return false;
    }
  },

  deleteTask: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await tasksApi.delete(id);
      set({
        tasks: get().tasks.filter((t) => t.id !== id),
        currentTask: get().currentTask?.id === id ? null : get().currentTask,
        isLoading: false,
      });
      return true;
    } catch (error: any) {
      set({
        error: error.response?.data?.error?.message || "Failed to delete task",
        isLoading: false,
      });
      return false;
    }
  },

  setCurrentTask: (task) => set({ currentTask: task }),
  updateTaskStatus: async (id, status) => {
    return get().updateTask(id, { status });
  },

  clearError: () => set({ error: null }),
}));
