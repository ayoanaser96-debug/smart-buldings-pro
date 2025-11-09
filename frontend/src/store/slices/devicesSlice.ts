import { createSlice, PayloadAction } from '@reduxjs/toolkit'

interface Device {
  id: string
  name: string
  type: string
  status: 'online' | 'offline' | 'warning' | 'error'
  location: {
    building: string
    floor: number
    room: string
  }
  lastReading?: {
    value: number
    unit: string
    timestamp: string
  }
  healthScore: number
  batteryLevel?: number
}

interface DevicesState {
  devices: Device[]
  selectedDevice: Device | null
  loading: boolean
  error: string | null
  filters: {
    status?: string
    type?: string
    building?: string
  }
  searchQuery: string
}

const initialState: DevicesState = {
  devices: [],
  selectedDevice: null,
  loading: false,
  error: null,
  filters: {},
  searchQuery: '',
}

const devicesSlice = createSlice({
  name: 'devices',
  initialState,
  reducers: {
    setDevices: (state, action: PayloadAction<Device[]>) => {
      state.devices = action.payload
    },
    addDevice: (state, action: PayloadAction<Device>) => {
      state.devices.push(action.payload)
    },
    updateDevice: (state, action: PayloadAction<Device>) => {
      const index = state.devices.findIndex(d => d.id === action.payload.id)
      if (index >= 0) {
        state.devices[index] = action.payload
      }
    },
    removeDevice: (state, action: PayloadAction<string>) => {
      state.devices = state.devices.filter(d => d.id !== action.payload)
    },
    setSelectedDevice: (state, action: PayloadAction<Device | null>) => {
      state.selectedDevice = action.payload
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
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload
    },
    clearFilters: (state) => {
      state.filters = {}
      state.searchQuery = ''
    }
  },
})

export const {
  setDevices,
  addDevice,
  updateDevice,
  removeDevice,
  setSelectedDevice,
  setLoading,
  setError,
  setFilters,
  setSearchQuery,
  clearFilters,
} = devicesSlice.actions

export default devicesSlice.reducer



