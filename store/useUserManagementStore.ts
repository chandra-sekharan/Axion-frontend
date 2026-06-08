import { create } from "zustand"
import { useUserStore } from "./useUserStore"

export type ManagedUser = {
  id: string
  username?: string
  email?: string
  enabled?: boolean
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
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeaders()
        }
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(getMessage(data, "Failed to fetch user"))
      }

      const user = normalizeUser(data?.user ?? data)
      set({ selectedUser: user, isLoading: false })

      return {
        success: true,
        data: user,
        message: getMessage(data, "User fetched successfully"),
        status: res.status
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to fetch user"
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

  getAllUsers: async () => {
    set({ isLoading: true, error: null })

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/users`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeaders()
        }
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(getMessage(data, "Failed to fetch users"))
      }

      const rawUsers = Array.isArray(data) ? data : data?.users
      const users = Array.isArray(rawUsers) ? rawUsers.map(normalizeUser) : []

      set({ users, isLoading: false })

      return {
        success: true,
        data: users,
        message: getMessage(data, "Users fetched successfully"),
        status: res.status
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to fetch users"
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

  updateUser: async (userId, payload) => {
    set({ isLoading: true, error: null })

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/user/${userId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeaders()
        },
        body: JSON.stringify(payload)
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(getMessage(data, "Failed to update user"))
      }

      const updatedUser = normalizeUser(data?.user ?? data)

      set((state) => ({
        selectedUser: updatedUser,
        users: state.users.map((user) => (user.id === userId ? updatedUser : user)),
        isLoading: false
      }))

      return {
        success: true,
        data: updatedUser,
        message: getMessage(data, "User updated successfully"),
        status: res.status
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to update user"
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

  deleteUser: async (userId) => {
    set({ isLoading: true, error: null })

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/user/${userId}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeaders()
        }
      })

      const data = await res.json().catch(() => null)

      if (!res.ok) {
        throw new Error(getMessage(data, "Failed to delete user"))
      }

      set((state) => ({
        selectedUser: state.selectedUser?.id === userId ? null : state.selectedUser,
        users: state.users.filter((user) => user.id !== userId),
        isLoading: false
      }))

      return {
        success: true,
        data: data?.user ? normalizeUser(data.user) : null,
        message: getMessage(data, "User deleted successfully"),
        status: res.status
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to delete user"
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

  clearSelectedUser: () => {
    set({ selectedUser: null })
  }
}))
