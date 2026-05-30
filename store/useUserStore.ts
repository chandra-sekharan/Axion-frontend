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
  login: (email: string, password: string) => Promise<any>
  register: (username: string, email: string, password: string) => Promise<any>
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
            console.log('Login response:', res)
          set({
            user: data.user,
            token: data.token,
            isLoading: false
          })

          return {
            status: res.status,
            isAutenticated: res.status === 200,
            message: res.statusText || "Login successful"
          }

        } catch (err:any) {
          console.error("Login failed", err)
          set({ isLoading: false })

          return {
            status: 500,
            message: err.message || "Login failed" 
          }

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

          return {
            status: res.status,
            isAutenticated: res.status === 200,
            message: res.statusText || "Registration successful"
          }

        } catch (err:any) {
          console.error("Register failed", err)
          set({ isLoading: false })

          return {
            status: 500,
            message: err.message || "Registration failed" 
          }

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