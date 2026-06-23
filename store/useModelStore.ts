import { create } from "zustand"
import { useUserStore } from "./useUserStore"
import { useSnackbarStore } from "./useSnackbarStore"

export type LLMModel = {
  id?: string
  modelName: string
  modelIdentifier: string
  modelProvider: string
  modelTier: string
  credit_multiplier: number
  minPlanLevel: number
}

type ModelState = {
  models: LLMModel[]
  isLoading: boolean
  error: string | null
  getModels: () => Promise<void>
  createModel: (data: Omit<LLMModel, "id">) => Promise<{ success: boolean; message: string }>
  deleteModel: (modelId: string) => Promise<{ success: boolean; message: string }>
}

const getAuthHeaders = (): Record<string, string> => {
  const token = useUserStore.getState().token
  return token ? { Authorization: `Bearer ${token}` } : {}
}

const snack = (message: string, type: "success" | "error") =>
  useSnackbarStore.getState().show(message, type)

const normalize = (m: any): LLMModel => ({ ...m, id: m.id ?? m._id })

export const useModelStore = create<ModelState>((set) => ({
  models: [],
  isLoading: false,
  error: null,

  getModels: async () => {
    set({ isLoading: true, error: null })

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/admin/models`, {
        headers: { "Content-Type": "application/json", ...getAuthHeaders() }
      })

      const data = await res.json()

      if (!res.ok) {
        const message = data?.message || "Failed to fetch models"
        snack(message, "error")
        set({ error: message, isLoading: false })
        return
      }

      const models = Array.isArray(data) ? data.map(normalize) : []
      set({ models, isLoading: false })

    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to fetch models"
      set({ error: message, isLoading: false })
    }
  },

  createModel: async (modelData) => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/admin/models`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...getAuthHeaders() },
        body: JSON.stringify(modelData)
      })

      const data = await res.json()

      if (!res.ok) {
        const message = data?.message || "Failed to create model"
        snack(message, "error")
        return { success: false, message }
      }

      set((state) => ({ models: [...state.models, normalize(data)] }))
      snack("Model created successfully", "success")
      return { success: true, message: "Model created successfully" }

    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to create model"
      snack(message, "error")
      return { success: false, message }
    }
  },

  deleteModel: async (modelId) => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/admin/models/${modelId}`, {
        method: "DELETE",
        headers: { ...getAuthHeaders() }
      })

      const data = await res.json().catch(() => null)

      if (!res.ok) {
        const message = data?.message || "Failed to delete model"
        snack(message, "error")
        return { success: false, message }
      }

      set((state) => ({ models: state.models.filter((m) => m.id !== modelId) }))
      snack("Model deleted successfully", "success")
      return { success: true, message: "Model deleted successfully" }

    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to delete model"
      snack(message, "error")
      return { success: false, message }
    }
  }
}))
