import { create } from 'zustand'

interface AppState {
  // Add state properties here
}

interface AppActions {
  // Add actions here
}

type AppStore = AppState & AppActions

export const useAppStore = create<AppStore>((set) => ({
  // Initialize state and actions
}))
