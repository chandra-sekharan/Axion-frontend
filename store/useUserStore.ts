import { create } from "zustand"
import { persist } from "zustand/middleware"

type User = {
  id: string
  username: string
  email: string
}

type UserState = {
  user: User | null
  token: string | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (username: string, email: string, password: string) => Promise<void>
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
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({ email, password })
          })

          const data = await res.json()

          set({
            user: data.user,
            token: data.token,
            isLoading: false
          })
        } catch (err) {
          console.error("Login failed", err)
          set({ isLoading: false })
        }
      },

      register: async (username, email, password) => {
        set({ isLoading: true })

        try {
          const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/user/register`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({ username, email, password })
          })

          const data = await res.json()

          set({
            user: data.user,
            token: data.token,
            isLoading: false
          })
        } catch (err) {
          console.error("Register failed", err)
          set({ isLoading: false })
        }
      },

      logout: () => {
        set({
          user: null,
          token: null
        })
      }
    }),
    {
      name: "axion-user-store", 
    }
  )
)