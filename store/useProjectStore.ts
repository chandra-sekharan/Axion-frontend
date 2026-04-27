import { create } from "zustand"
import { useUserStore } from "./useuserStore"

type Project = {
  id: string
  name: string
  initialPrompt: string
  type: string
}

type ProjectState = {
  projects: Project[]
  currentProjectId: string | null
  isLoading: boolean
  error: string | null
  fetchProjects: (userId: string) => Promise<void>
  createProject: (data: {
    name: string
    initialPrompt: string
    type: string
  }) => Promise<void>
  deleteProject: (projectId: string) => Promise<void>

  setCurrentProject: (id: string) => void
}


export const useProjectStore = create<ProjectState>((set) => ({
  projects: [],
  currentProjectId: null,
  isLoading: false,
  error: null,

  fetchProjects: async () => {
    set({ isLoading: true, error: null })

    try {
      const token = useUserStore.getState().token
      const userId = useUserStore.getState().user?.id

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/projects/${userId}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      const data = await res.json()

      set({
        projects: data.projects || [],
        isLoading: false
      })
    } catch (err) {
      console.error(err)
      set({ error: "Failed to fetch projects", isLoading: false })
    }
  },

  
  createProject: async (projectData) => {
    set({ isLoading: true, error: null })

    try {
      const token = useUserStore.getState().token

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/project/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(projectData)
      })

      const data = await res.json()
      const newProject = data.project

      set((state) => ({
        projects: [...state.projects, newProject],
        currentProjectId: newProject.id,
        isLoading: false
      }))
    } catch (err) {
      console.error(err)
      set({ error: "Failed to create project", isLoading: false })
    }
  },


  deleteProject: async (projectId) => {
    set({ isLoading: true, error: null })

    try {
      const token = useUserStore.getState().token

      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/project/${projectId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      set((state) => ({
        projects: state.projects.filter(p => p.id !== projectId),
        currentProjectId:
          state.currentProjectId === projectId ? null : state.currentProjectId,
        isLoading: false
      }))
    } catch (err) {
      console.error(err)
      set({ error: "Failed to delete project", isLoading: false })
    }
  },

  
  setCurrentProject: (id) => {
    set({ currentProjectId: id })
  }
}))