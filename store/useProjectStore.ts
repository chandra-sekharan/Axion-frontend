import { create } from "zustand"
import { useUserStore } from "./useUserStore"
import { useSnackbarStore } from "./useSnackbarStore"

const snack = (message: string, type: "success" | "error") =>
  useSnackbarStore.getState().show(message, type)

type Project = {
  id: string
  name: string
  initialPrompt: string
  projectModel: string
  accessType?: "owner" | "shared"
}

type ApiProject = Project & {
  _id?: string
}

const normalizeAccessType = (value: unknown): Project["accessType"] =>
  value === "shared" ? "shared" : "owner"

type ProjectState = {
  projects: Project[]
  currentProjectId: string | null
  currentProject: Project | null
  isLoading: boolean
  error: string | null
  fetchProjects: (userId: string) => Promise<void>
  fetchProjectById: (projectId: string) => Promise<Project | null>
  shareProject: (projectId: string, email: string) => Promise<{ success: boolean; message: string }>
  createProject: (data: {
    name: string
    initialPrompt: string
    projectModel: string
  }) => Promise<string>
  deleteProject: (projectId: string) => Promise<void>
  downloadProject: (projectId: string) => Promise<void>
  saveProject: (projectId: string, data: { filePath: string; code: string }) => Promise<void>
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
            projectModel: project.projectModel,
            accessType: normalizeAccessType(project.accessType)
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
      const userId = useUserStore.getState().user?.id
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/project/${projectId}/${userId}`, {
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
        projectModel: data?.project?.projectModel,
        accessType: normalizeAccessType(data?.project?.accessType)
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

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/project/${projectId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      if (!res.ok) {
        const data = await res.json().catch(() => null)
        throw new Error(data?.message || "Failed to delete project")
      }

      snack("Project deleted.", "success")
      set((state) => ({
        projects: state.projects.filter(p => p.id !== projectId),
        currentProjectId:
          state.currentProjectId === projectId ? null : state.currentProjectId,
        isLoading: false
      }))
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to delete project"
      snack(message, "error")
      set({ error: message, isLoading: false })
    }
  },


  downloadProject: async (projectId) => {
    try {
      const token = useUserStore.getState().token
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/v1/projects/${projectId}/download`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      if (!res.ok) {
        throw new Error("Failed to download project")
      }

      const blob = await res.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `${projectId}.zip`
      document.body.appendChild(a)
      a.click()
      a.remove()
      window.URL.revokeObjectURL(url)
      snack("Download started.", "success")
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to download project"
      snack(message, "error")
      set({ error: message })
    }
  },

  async shareProject(projectId: string, email: string) {
    try {
      const token = useUserStore.getState().token

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/project/share`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          projectId,
          email
        })
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data?.message || "Failed to share project")
      }

      const message = data?.message || "Project shared successfully"
      snack(message, "success")
      return { success: true, message }

    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to share project"
      snack(message, "error")
      set({ error: message })
      return { success: false, message }
    }
  },

  async saveProject(projectId, projectData) {
    try {
      const token = useUserStore.getState().token

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/project/save`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          projectId,
          ...projectData
        })
      })
      
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data?.message || "Failed to save project")
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to save project"
      snack(message, "error")
      set({ error: message })
    }
  },

  setCurrentProject: (id) => {
    set({ currentProjectId: id })
  }
}))
