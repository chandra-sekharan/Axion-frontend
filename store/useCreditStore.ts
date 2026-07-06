import { create } from "zustand"
import { useUserStore } from "./useUserStore"
import { useSnackbarStore } from "./useSnackbarStore"

export type UserCredits = {
  id?: string
  userId?: string
  balanceCredits?: number
  totalToppedUpCredits?: number
  totalSpentCredits?: number
  credits?: number
  usedCredits?: number
  remainingCredits?: number
  resetAt?: string
  [key: string]: unknown
}

type CreditPayload = Partial<UserCredits>

type ApiResult<T> = {
  success: boolean
  data: T | null
  message: string
  status: number
}

type CreditState = {
  userCredits: UserCredits | null
  creditsByUserId: Record<string, UserCredits>
  isLoading: boolean
  error: string | null
  getUserCredits: (userId: string) => Promise<ApiResult<UserCredits>>
  createUserCredits: (userId: string, payload?: CreditPayload) => Promise<ApiResult<UserCredits>>
  updateUserCredits: (userId: string, payload: CreditPayload) => Promise<ApiResult<UserCredits>>
  topUpUserCredits: (userId: string, amount: number) => Promise<ApiResult<UserCredits>>
  deleteUserCredits: (userId: string) => Promise<ApiResult<UserCredits>>
  resetUserCredits: (userId: string) => Promise<ApiResult<UserCredits>>
  clearUserCredits: () => void
}

const getAuthHeaders = (): Record<string, string> => {
  const token = useUserStore.getState().token
  return token ? { Authorization: `Bearer ${token}` } : {}
}

const snack = (message: string, type: "success" | "error") =>
  useSnackbarStore.getState().show(message, type)

const normalizeCredits = (credits: any): UserCredits => ({
  ...credits,
  id: credits?.id ?? credits?._id,
  userId: credits?.userId ?? credits?.user
})

const getMessage = (data: any, fallback: string) =>
  typeof data?.message === "string" ? data.message : fallback

const resolveCredits = (data: any) => normalizeCredits(data?.credits ?? data?.userCredits ?? data)

const BASE = `${process.env.NEXT_PUBLIC_API_URL}/api/v1/admin/user`
const USER_BASE = `${process.env.NEXT_PUBLIC_API_URL}/api/v1`

export const useCreditStore = create<CreditState>((set) => ({
  userCredits: null,
  creditsByUserId: {},
  isLoading: false,
  error: null,

  getUserCredits: async (userId) => {
    set({ isLoading: true, error: null })

    try {
      const res = await fetch(`${USER_BASE}/credits/${userId}`, {
        headers: { "Content-Type": "application/json", ...getAuthHeaders() }
      })

      const data = await res.json()

      if (!res.ok) {
        const message = getMessage(data, "Failed to fetch credits")

        if (res.status === 404) {
          const fallback = normalizeCredits({ userId, balanceCredits: 0, totalToppedUpCredits: 0, totalSpentCredits: 0, _notFound: true })
          set((state) => ({
            creditsByUserId: { ...state.creditsByUserId, [userId]: fallback },
            isLoading: false
          }))
          return { success: false, data: fallback, message, status: res.status }
        }

        set({ error: message, isLoading: false })
        return { success: false, data: null, message, status: res.status }
      }

      const credits = resolveCredits(data)
      set((state) => ({
        userCredits: credits,
        creditsByUserId: { ...state.creditsByUserId, [userId]: credits },
        isLoading: false
      }))

      return { success: true, data: credits, message: "Credits fetched", status: res.status }

    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to fetch credits"
      set({ error: message, isLoading: false })
      return { success: false, data: null, message, status: 500 }
    }
  },

  createUserCredits: async (userId, payload = {}) => {
    set({ isLoading: true, error: null })

    try {
      const res = await fetch(`${BASE}/${userId}/credits`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...getAuthHeaders() },
        body: JSON.stringify(payload)
      })

      const data = await res.json()

      if (!res.ok) {
        const message = getMessage(data, "Failed to create credits")
        snack(message, "error")
        set({ error: message, isLoading: false })
        return { success: false, data: null, message, status: res.status }
      }

      const credits = resolveCredits(data)
      const message = "Credits created successfully"
      snack(message, "success")

      set((state) => ({
        userCredits: credits,
        creditsByUserId: { ...state.creditsByUserId, [userId]: credits },
        isLoading: false
      }))

      return { success: true, data: credits, message, status: res.status }

    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to create credits"
      snack(message, "error")
      set({ error: message, isLoading: false })
      return { success: false, data: null, message, status: 500 }
    }
  },

  updateUserCredits: async (userId, payload) => {
    set({ isLoading: true, error: null })

    try {
      const res = await fetch(`${BASE}/${userId}/credits`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", ...getAuthHeaders() },
        body: JSON.stringify(payload)
      })

      const data = await res.json()

      if (!res.ok) {
        const message = getMessage(data, "Failed to update credits")
        snack(message, "error")
        set({ error: message, isLoading: false })
        return { success: false, data: null, message, status: res.status }
      }

      const credits = resolveCredits(data)
      const message = "Credits updated successfully"
      snack(message, "success")

      set((state) => ({
        userCredits: credits,
        creditsByUserId: { ...state.creditsByUserId, [userId]: credits },
        isLoading: false
      }))

      return { success: true, data: credits, message, status: res.status }

    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to update credits"
      snack(message, "error")
      set({ error: message, isLoading: false })
      return { success: false, data: null, message, status: 500 }
    }
  },

  topUpUserCredits: async (userId, amount) => {
    set({ isLoading: true, error: null })

    try {
      const res = await fetch(`${BASE}/${userId}/credits/topup`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...getAuthHeaders() },
        body: JSON.stringify({ amount })
      })

      const data = await res.json()

      if (!res.ok) {
        const message = getMessage(data, "Failed to top up credits")
        snack(message, "error")
        set({ error: message, isLoading: false })
        return { success: false, data: null, message, status: res.status }
      }

      const credits = resolveCredits(data)
      const message = "Credits topped up successfully"
      snack(message, "success")

      set((state) => ({
        userCredits: credits,
        creditsByUserId: { ...state.creditsByUserId, [userId]: credits },
        isLoading: false
      }))

      return { success: true, data: credits, message, status: res.status }

    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to top up credits"
      snack(message, "error")
      set({ error: message, isLoading: false })
      return { success: false, data: null, message, status: 500 }
    }
  },

  deleteUserCredits: async (userId) => {
    set({ isLoading: true, error: null })

    try {
      const res = await fetch(`${BASE}/${userId}/credits`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json", ...getAuthHeaders() }
      })

      const data = await res.json().catch(() => null)

      if (!res.ok) {
        const message = getMessage(data, "Failed to delete credits")
        snack(message, "error")
        set({ error: message, isLoading: false })
        return { success: false, data: null, message, status: res.status }
      }

      const message = getMessage(data, "Credits deleted successfully")
      snack(message, "success")

      set((state) => {
        const nextCredits = { ...state.creditsByUserId }
        delete nextCredits[userId]
        return { userCredits: null, creditsByUserId: nextCredits, isLoading: false }
      })

      return { success: true, data: null, message, status: res.status }

    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to delete credits"
      snack(message, "error")
      set({ error: message, isLoading: false })
      return { success: false, data: null, message, status: 500 }
    }
  },

  resetUserCredits: async (userId) => {
    set({ isLoading: true, error: null })

    try {
      const res = await fetch(`${BASE}/${userId}/credits/reset`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...getAuthHeaders() }
      })

      const data = await res.json()

      if (!res.ok) {
        const message = getMessage(data, "Failed to reset credits")
        snack(message, "error")
        set({ error: message, isLoading: false })
        return { success: false, data: null, message, status: res.status }
      }

      const credits = resolveCredits(data)
      const message = "Credits reset successfully"
      snack(message, "success")

      set((state) => ({
        userCredits: credits,
        creditsByUserId: { ...state.creditsByUserId, [userId]: credits },
        isLoading: false
      }))

      return { success: true, data: credits, message, status: res.status }

    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to reset credits"
      snack(message, "error")
      set({ error: message, isLoading: false })
      return { success: false, data: null, message, status: 500 }
    }
  },

  clearUserCredits: () => {
    set({ userCredits: null, creditsByUserId: {} })
  }
}))
