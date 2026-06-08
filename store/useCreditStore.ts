import { create } from "zustand"
import { useUserStore } from "./useUserStore"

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
  deleteUserCredits: (userId: string) => Promise<ApiResult<UserCredits>>
  resetUserCredits: (userId: string) => Promise<ApiResult<UserCredits>>
  clearUserCredits: () => void
}

const getAuthHeaders = (): Record<string, string> => {
  const token = useUserStore.getState().token

  return token ? { Authorization: `Bearer ${token}` } : {}
}

const normalizeCredits = (credits: any): UserCredits => ({
  ...credits,
  id: credits?.id ?? credits?._id,
  userId: credits?.userId ?? credits?.user
})

const getMessage = (data: any, fallback: string) =>
  typeof data?.message === "string" ? data.message : fallback

const resolveCredits = (data: any) => normalizeCredits(data?.credits ?? data?.userCredits ?? data)

export const useCreditStore = create<CreditState>((set) => ({
  userCredits: null,
  creditsByUserId: {},
  isLoading: false,
  error: null,

  getUserCredits: async (userId) => {
    set({ isLoading: true, error: null })

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/user/${userId}/credits`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeaders()
        }
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(getMessage(data, "Failed to fetch user credits"))
      }

      const credits = resolveCredits(data)
      set((state) => ({
        userCredits: credits,
        creditsByUserId: {
          ...state.creditsByUserId,
          [userId]: credits
        },
        isLoading: false
      }))

      return {
        success: true,
        data: credits,
        message: getMessage(data, "User credits fetched successfully"),
        status: res.status
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to fetch user credits"
      console.error(err)
      set({ error: message, isLoading: false })

      return {
        success: false,
        data: null,
        message,
        status: 500
      }
    }
  },

  createUserCredits: async (userId, payload = {}) => {
    set({ isLoading: true, error: null })

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/user/${userId}/credits`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeaders()
        },
        body: JSON.stringify(payload)
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(getMessage(data, "Failed to create user credits"))
      }

      const credits = resolveCredits(data)
      set((state) => ({
        userCredits: credits,
        creditsByUserId: {
          ...state.creditsByUserId,
          [userId]: credits
        },
        isLoading: false
      }))

      return {
        success: true,
        data: credits,
        message: getMessage(data, "User credits created successfully"),
        status: res.status
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to create user credits"
      console.error(err)
      set({ error: message, isLoading: false })

      return {
        success: false,
        data: null,
        message,
        status: 500
      }
    }
  },

  updateUserCredits: async (userId, payload) => {
    set({ isLoading: true, error: null })

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/user/${userId}/credits`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeaders()
        },
        body: JSON.stringify(payload)
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(getMessage(data, "Failed to update user credits"))
      }

      const credits = resolveCredits(data)
      set((state) => ({
        userCredits: credits,
        creditsByUserId: {
          ...state.creditsByUserId,
          [userId]: credits
        },
        isLoading: false
      }))

      return {
        success: true,
        data: credits,
        message: getMessage(data, "User credits updated successfully"),
        status: res.status
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to update user credits"
      console.error(err)
      set({ error: message, isLoading: false })

      return {
        success: false,
        data: null,
        message,
        status: 500
      }
    }
  },

  deleteUserCredits: async (userId) => {
    set({ isLoading: true, error: null })

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/user/${userId}/credits`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeaders()
        }
      })

      const data = await res.json().catch(() => null)

      if (!res.ok) {
        throw new Error(getMessage(data, "Failed to delete user credits"))
      }

      const credits = data ? resolveCredits(data) : null
      set((state) => {
        const nextCredits = { ...state.creditsByUserId }
        delete nextCredits[userId]

        return {
          userCredits: null,
          creditsByUserId: nextCredits,
          isLoading: false
        }
      })

      return {
        success: true,
        data: credits,
        message: getMessage(data, "User credits deleted successfully"),
        status: res.status
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to delete user credits"
      console.error(err)
      set({ error: message, isLoading: false })

      return {
        success: false,
        data: null,
        message,
        status: 500
      }
    }
  },

  resetUserCredits: async (userId) => {
    set({ isLoading: true, error: null })

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/user/${userId}/credits/reset`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeaders()
        }
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(getMessage(data, "Failed to reset user credits"))
      }

      const credits = resolveCredits(data)
      set((state) => ({
        userCredits: credits,
        creditsByUserId: {
          ...state.creditsByUserId,
          [userId]: credits
        },
        isLoading: false
      }))

      return {
        success: true,
        data: credits,
        message: getMessage(data, "User credits reset successfully"),
        status: res.status
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to reset user credits"
      console.error(err)
      set({ error: message, isLoading: false })

      return {
        success: false,
        data: null,
        message,
        status: 500
      }
    }
  },

  clearUserCredits: () => {
    set({ userCredits: null, creditsByUserId: {} })
  }
}))
