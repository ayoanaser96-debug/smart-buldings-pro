import { createSlice, PayloadAction } from '@reduxjs/toolkit'

interface Alert {
  id: string
  title: string
  description: string
  severity: 'info' | 'warning' | 'error' | 'critical'
  timestamp: Date
  resolved: boolean
  deviceId?: string
  siteId?: string
  category: 'energy' | 'device' | 'security' | 'maintenance' | 'system'
}

interface AlertsState {
  alerts: Alert[]
  unreadCount: number
  loading: boolean
  error: string | null
  filters: {
    severity?: string[]
    category?: string[]
    resolved?: boolean
  }
}

const initialState: AlertsState = {
  alerts: [],
  unreadCount: 0,
  loading: false,
  error: null,
  filters: {},
}

const alertsSlice = createSlice({
  name: 'alerts',
  initialState,
  reducers: {
    setAlerts: (state, action: PayloadAction<Alert[]>) => {
      state.alerts = action.payload
      state.unreadCount = action.payload.filter(alert => !alert.resolved).length
    },
    addAlert: (state, action: PayloadAction<Alert>) => {
      state.alerts.unshift(action.payload)
      if (!action.payload.resolved) {
        state.unreadCount += 1
      }
    },
    updateAlert: (state, action: PayloadAction<Alert>) => {
      const index = state.alerts.findIndex(a => a.id === action.payload.id)
      if (index >= 0) {
        const wasUnread = !state.alerts[index].resolved
        const isNowRead = action.payload.resolved
        
        state.alerts[index] = action.payload
        
        if (wasUnread && isNowRead) {
          state.unreadCount -= 1
        } else if (!wasUnread && !isNowRead) {
          state.unreadCount += 1
        }
      }
    },
    removeAlert: (state, action: PayloadAction<string>) => {
      const alertIndex = state.alerts.findIndex(a => a.id === action.payload)
      if (alertIndex >= 0) {
        const alert = state.alerts[alertIndex]
        if (!alert.resolved) {
          state.unreadCount -= 1
        }
        state.alerts.splice(alertIndex, 1)
      }
    },
    markAsRead: (state, action: PayloadAction<string>) => {
      const alert = state.alerts.find(a => a.id === action.payload)
      if (alert && !alert.resolved) {
        alert.resolved = true
        state.unreadCount -= 1
      }
    },
    markAllAsRead: (state) => {
      state.alerts.forEach(alert => {
        alert.resolved = true
      })
      state.unreadCount = 0
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload
    },
    setFilters: (state, action: PayloadAction<typeof initialState.filters>) => {
      state.filters = action.payload
    },
    clearFilters: (state) => {
      state.filters = {}
    }
  },
})

export const {
  setAlerts,
  addAlert,
  updateAlert,
  removeAlert,
  markAsRead,
  markAllAsRead,
  setLoading,
  setError,
  setFilters,
  clearFilters,
} = alertsSlice.actions

export default alertsSlice.reducer



