import { create } from "zustand";
import { Project, CreateProjectInput, UpdateProjectInput } from "shared";
import { projectsApi } from "../api/index";

interface ProjectState {
  projects: Project[];
  currentProject: Project | null;
  isLoading: boolean;
  error: string | null;
}

interface ProjectActions {
  fetchProjects: () => Promise<void>;
  fetchProject: (id: string) => Promise<boolean>;
  createProject: (input: CreateProjectInput) => Promise<boolean>;
  updateProject: (id: string, input: UpdateProjectInput) => Promise<boolean>;
  deleteProject: (id: string) => Promise<boolean>;
  setCurrentProject: (project: Project | null) => void;
  clearError: () => void;
}

export const useProjectStore = create<ProjectState & ProjectActions>((set) => ({
  projects: [],
  currentProject: null,
  isLoading: false,
  error: null,

  fetchProjects: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await projectsApi.getAll();
      set({ projects: response.data.data, isLoading: false });
    } catch (error: any) {
      set({
        error:
          error.response?.data?.error?.message || "Failed to fetch projects",
        isLoading: false,
      });
    }
  },

  fetchProject: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const response = await projectsApi.getById(id);
      set({ currentProject: response.data.data, isLoading: false });
      return true;
    } catch (error: any) {
      set({
        error:
          error.response?.data?.error?.message || "Failed to fetch project",
        isLoading: false,
      });
      return false;
    }
  },

  createProject: async (input) => {
    set({ isLoading: true, error: null });
    try {
      const response = await projectsApi.create(input.name, input.description);
      const project = response.data.data;
      set((state) => ({
        projects: [project, ...state.projects],
        isLoading: false,
      }));
      return true;
    } catch (error: any) {
      set({
        error:
          error.response?.data?.error?.message || "Failed to create project",
        isLoading: false,
      });
      return false;
    }
  },

  updateProject: async (id, input) => {
    set({ isLoading: true, error: null });
    try {
      const response = await projectsApi.update(id, input);
      const updatedProject = response.data.data;
      set((state) => ({
        projects: state.projects.map((p) => (p.id === id ? updatedProject : p)),
        currentProject:
          state.currentProject?.id === id
            ? updatedProject
            : state.currentProject,
        isLoading: false,
      }));
      return true;
    } catch (error: any) {
      set({
        error:
          error.response?.data?.error?.message || "Failed to update project",
        isLoading: false,
      });
      return false;
    }
  },

  deleteProject: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await projectsApi.delete(id);
      set((state) => ({
        projects: state.projects.filter((p) => p.id !== id),
        currentProject:
          state.currentProject?.id === id ? null : state.currentProject,
        isLoading: false,
      }));
      return true;
    } catch (error: any) {
      set({
        error:
          error.response?.data?.error?.message || "Failed to delete project",
        isLoading: false,
      });
      return false;
    }
  },

  setCurrentProject: (project) => set({ currentProject: project }),
  clearError: () => set({ error: null }),
}));
