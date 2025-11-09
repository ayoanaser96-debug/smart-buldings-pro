import { createSlice, PayloadAction } from '@reduxjs/toolkit'

interface UIState {
  theme: 'light' | 'dark' | 'system'
  sidebarOpen: boolean
  sidebarCollapsed: boolean
  selectedSite: string | null
  notifications: {
    enabled: boolean
    sound: boolean
    desktop: boolean
  }
  dashboardLayout: {
    compactMode: boolean
    autoRefresh: boolean
    refreshInterval: number // seconds
  }
  modals: {
    deviceDetails: boolean
    energySettings: boolean
    userProfile: boolean
    notifications: boolean
  }
}

const initialState: UIState = {
  theme: (localStorage.getItem('theme') as UIState['theme']) || 'system',
  sidebarOpen: true,
  sidebarCollapsed: false,
  selectedSite: localStorage.getItem('selectedSite'),
  notifications: {
    enabled: true,
    sound: true,
    desktop: true,
  },
  dashboardLayout: {
    compactMode: false,
    autoRefresh: true,
    refreshInterval: 30,
  },
  modals: {
    deviceDetails: false,
    energySettings: false,
    userProfile: false,
    notifications: false,
  },
}

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setTheme: (state, action: PayloadAction<UIState['theme']>) => {
      state.theme = action.payload
      localStorage.setItem('theme', action.payload)
    },
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen
    },
    setSidebarOpen: (state, action: PayloadAction<boolean>) => {
      state.sidebarOpen = action.payload
    },
    toggleSidebarCollapsed: (state) => {
      state.sidebarCollapsed = !state.sidebarCollapsed
    },
    setSidebarCollapsed: (state, action: PayloadAction<boolean>) => {
      state.sidebarCollapsed = action.payload
    },
    setSelectedSite: (state, action: PayloadAction<string | null>) => {
      state.selectedSite = action.payload
      if (action.payload) {
        localStorage.setItem('selectedSite', action.payload)
      } else {
        localStorage.removeItem('selectedSite')
      }
    },
    updateNotificationSettings: (state, action: PayloadAction<Partial<UIState['notifications']>>) => {
      state.notifications = { ...state.notifications, ...action.payload }
    },
    updateDashboardLayout: (state, action: PayloadAction<Partial<UIState['dashboardLayout']>>) => {
      state.dashboardLayout = { ...state.dashboardLayout, ...action.payload }
    },
    openModal: (state, action: PayloadAction<keyof UIState['modals']>) => {
      state.modals[action.payload] = true
    },
    closeModal: (state, action: PayloadAction<keyof UIState['modals']>) => {
      state.modals[action.payload] = false
    },
    closeAllModals: (state) => {
      Object.keys(state.modals).forEach(key => {
        state.modals[key as keyof UIState['modals']] = false
      })
    },
  },
})

export const {
  setTheme,
  toggleSidebar,
  setSidebarOpen,
  toggleSidebarCollapsed,
  setSidebarCollapsed,
  setSelectedSite,
  updateNotificationSettings,
  updateDashboardLayout,
  openModal,
  closeModal,
  closeAllModals,
} = uiSlice.actions

export default uiSlice.reducer



