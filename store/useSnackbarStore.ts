import { create } from "zustand"

export type SnackbarType = "success" | "error"

type SnackbarState = {
  message: string
  type: SnackbarType
  isVisible: boolean
  duration: number
  show: (message: string, type: SnackbarType, duration?: number) => void
  hide: () => void
}

export const useSnackbarStore = create<SnackbarState>((set) => ({
  message: "",
  type: "success",
  isVisible: false,
  duration: 4000,
  show: (message, type, duration = 4000) =>
    set({ message, type, isVisible: true, duration }),
  hide: () => set({ isVisible: false }),
}))


//  show("Project saved successfully.", "success")
//   show("Failed to connect to server.", "error")