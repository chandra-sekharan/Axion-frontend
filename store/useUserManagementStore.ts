import { create } from "zustand"
import { useUserStore } from "./useUserStore"
import { useSnackbarStore } from "./useSnackbarStore"

export type ManagedUser = {
  id: string
  username?: string
  email?: string
  enabled?: boolean
  admin?: boolean
  userPlan?: "free" | "pro" | string
  [key: string]: unknown
}

type UserPayload = Partial<Omit<ManagedUser, "id">>

type ApiResult<T> = {
  success: boolean
  data: T | null
  message: string
  status: number
}

type UserManagementState = {
  users: ManagedUser[]
  selectedUser: ManagedUser | null
  isLoading: boolean
  error: string | null
  getUser: (userId: string) => Promise<ApiResult<ManagedUser>>
  getAllUsers: () => Promise<ApiResult<ManagedUser[]>>
  updateUser: (userId: string, payload: UserPayload) => Promise<ApiResult<ManagedUser>>
  deleteUser: (userId: string) => Promise<ApiResult<ManagedUser>>
  clearSelectedUser: () => void
}

const getAuthHeaders = (): Record<string, string> => {
  const token = useUserStore.getState().token
  return token ? { Authorization: `Bearer ${token}` } : {}
}

const snack = (message: string, type: "success" | "error") =>
  useSnackbarStore.getState().show(message, type)

const normalizeUser = (user: any): ManagedUser => ({
  ...user,
  id: user?.id ?? user?._id ?? ""
})

const getMessage = (data: any, fallback: string) =>
  typeof data?.message === "string" ? data.message : fallback

export const useUserManagementStore = create<UserManagementState>((set) => ({
  users: [],
  selectedUser: null,
  isLoading: false,
  error: null,

  getUser: async (userId) => {
    set({ isLoading: true, error: null })

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/user/${userId}`, {
        headers: { "Content-Type": "application/json", ...getAuthHeaders() }
      })

      const data = await res.json()

      if (!res.ok) {
        const message = getMessage(data, "Failed to fetch user")
        set({ error: message, isLoading: false })
        return { success: false, data: null, message, status: res.status }
      }

      const user = normalizeUser(data?.user ?? data)
      set({ selectedUser: user, isLoading: false })
      return { success: true, data: user, message: getMessage(data, "User fetched"), status: res.status }

    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to fetch user"
      set({ error: message, isLoading: false })
      return { success: false, data: null, message, status: 500 }
    }
  },

  getAllUsers: async () => {
    set({ isLoading: true, error: null })

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/admin/users`, {
        headers: { "Content-Type": "application/json", ...getAuthHeaders() }
      })

      const data = await res.json()

      if (!res.ok) {
        const message = getMessage(data, "Failed to fetch users")
        snack(message, "error")
        set({ error: message, isLoading: false })
        return { success: false, data: null, message, status: res.status }
      }

      const rawUsers = Array.isArray(data) ? data : data?.users
      const users = Array.isArray(rawUsers) ? rawUsers.map(normalizeUser) : []
      set({ users, isLoading: false })
      return { success: true, data: users, message: "Users fetched", status: res.status }

    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to fetch users"
      set({ error: message, isLoading: false })
      return { success: false, data: null, message, status: 500 }
    }
  },

  updateUser: async (userId, payload) => {
    set({ isLoading: true, error: null })

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/admin/user/${userId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", ...getAuthHeaders() },
        body: JSON.stringify(payload)
      })

      const data = await res.json()

      if (!res.ok) {
        const message = getMessage(data, "Failed to update user")
        snack(message, "error")
        set({ error: message, isLoading: false })
        return { success: false, data: null, message, status: res.status }
      }

      const updatedUser = normalizeUser(data?.user ?? data)
      const message = getMessage(data, "User updated successfully")
      snack(message, "success")

      set((state) => ({
        selectedUser: updatedUser,
        users: state.users.map((u) => (u.id === userId ? updatedUser : u)),
        isLoading: false
      }))

      return { success: true, data: updatedUser, message, status: res.status }

    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to update user"
      snack(message, "error")
      set({ error: message, isLoading: false })
      return { success: false, data: null, message, status: 500 }
    }
  },

  deleteUser: async (userId) => {
    set({ isLoading: true, error: null })

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/admin/user/${userId}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json", ...getAuthHeaders() }
      })

      const data = await res.json().catch(() => null)

      if (!res.ok) {
        const message = getMessage(data, "Failed to delete user")
        snack(message, "error")
        set({ error: message, isLoading: false })
        return { success: false, data: null, message, status: res.status }
      }

      const message = getMessage(data, "User deleted successfully")
      snack(message, "success")

      set((state) => ({
        selectedUser: state.selectedUser?.id === userId ? null : state.selectedUser,
        users: state.users.filter((u) => u.id !== userId),
        isLoading: false
      }))

      return { success: true, data: null, message, status: res.status }

    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to delete user"
      snack(message, "error")
      set({ error: message, isLoading: false })
      return { success: false, data: null, message, status: 500 }
    }
  },

  clearSelectedUser: () => {
    set({ selectedUser: null })
  }
}))
