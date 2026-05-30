import { create } from "zustand"
import { useUserStore } from "./useUserStore"

type Project = {
  id: string
  name: string
  initialPrompt: string
  projectModel: string
}

type ApiProject = Project & {
  _id?: string
}

type ProjectState = {
  projects: Project[]
  currentProjectId: string | null
  currentProject: Project | null
  isLoading: boolean
  error: string | null
  fetchProjects: (userId: string) => Promise<void>
  fetchProjectById: (projectId: string) => Promise<Project | null>
  createProject: (data: {
    name: string
    initialPrompt: string
    projectModel: string
  }) => Promise<string>
  deleteProject: (projectId: string) => Promise<void>

  setCurrentProject: (id: string) => void
}


export const useProjectStore = create<ProjectState>((set) => ({
  projects: [],
  currentProject: null,
  currentProjectId: null,
  isLoading: false,
  error: null,

  fetchProjects: async (userId) => {
    set({ isLoading: true, error: null })

    try {
      const token = useUserStore.getState().token
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/projects/${userId}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      const data = await res.json()
      const normalizedProjects = Array.isArray(data)
        ? data.map((project: ApiProject) => ({
            id: project.id ?? project._id ?? "",
            name: project.name,
            initialPrompt: project.initialPrompt,
            projectModel: project.projectModel
          }))
        : []

      set({
        projects: normalizedProjects,
        isLoading: false
      })
    } catch (err) {
      console.error(err)
      set({ error: "Failed to fetch projects", isLoading: false })
    }
  },


  fetchProjectById: async (projectId) => {
    set({ isLoading: true, error: null })

    try {
      const token = useUserStore.getState().token
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/project/${projectId}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      const data = await res.json()
      console.log("Fetched project data:", data.project);
      const project = {
        id: data?.project?._id ?? data.project._id ?? "",
        name: data?.project?.name,
        initialPrompt: data?.project?.initialPrompt,
        projectModel: data?.project?.projectModel
      }

      set({ currentProject: project, isLoading: false })
      return project
    } catch (err) {
      console.error(err)
      set({ error: "Failed to fetch project", isLoading: false })
      return null
    }
  },
 
  createProject: async (projectData) => {
    set({ isLoading: true, error: null })

    try {
      const token = useUserStore.getState().token
      const userId = useUserStore.getState().user?.id

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/project/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          userId,
          projectModel: projectData.projectModel,
          prompt: projectData.initialPrompt
        })
      })

      const data = await res.json()
      const newProject = {
        id: data.id ?? data._id ?? "",
        name: data.name ?? projectData.name,
        initialPrompt: data.initialPrompt ?? projectData.initialPrompt,
        projectModel: data.projectModel ?? projectData.projectModel
      }

      set((state) => ({
        projects: [...state.projects, newProject],
        currentProjectId: newProject.id,
        isLoading: false
      }))

      return newProject.id
    } catch (err) {
      console.error(err)
      set({ error: "Failed to create project", isLoading: false })
      return ""
    }
  },


  deleteProject: async (projectId) => {
    set({ isLoading: true, error: null })

    try {
      const token = useUserStore.getState().token

      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/project/${projectId}`, {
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
