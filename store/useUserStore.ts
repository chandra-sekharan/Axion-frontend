import { create } from "zustand"
import { persist } from "zustand/middleware"

type User = {
  id: string
  username: string
  email: string
  admin?: boolean
  userPlan?: string
  enabled?: boolean
}

type UserState = {
  user: User | null
  token: string | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<{ success: boolean; message: string }>
  register: (username: string, email: string, password: string) => Promise<{ success: boolean; message: string }>
  logout: () => void
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isLoading: false,

      login: async (email, password) => {
        set({ isLoading: true })

        try {
          const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/user/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password })
          })

          const data = await res.json()

          if (res.ok) {
            set({ user: data.user, token: data.token, isLoading: false })
            return { success: true, message: data.message || "Signed in successfully" }
          }

          set({ isLoading: false })
          return { success: false, message: data.message || "Login failed" }

        } catch (err: any) {
          set({ isLoading: false })
          return { success: false, message: err.message || "Login failed" }
        }
      },

      register: async (username, email, password) => {
        set({ isLoading: true })

        try {
          const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/user/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, email, password })
          })

          const data = await res.json()

          if (res.ok) {
            set({ user: data.user, token: data.token, isLoading: false })
            return { success: true, message: data.message || "Account created successfully" }
          }

          set({ isLoading: false })
          return { success: false, message: data.message || "Registration failed" }

        } catch (err: any) {
          set({ isLoading: false })
          return { success: false, message: err.message || "Registration failed" }
        }
      },

      logout: () => {
        set({ user: null, token: null })
      }
    }),
    {
      name: "axion-user-store"
    }
  )
)
