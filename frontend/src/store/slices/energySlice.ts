import { createSlice, PayloadAction } from '@reduxjs/toolkit'

interface EnergyReading {
  timestamp: string
  consumption: number
  cost: number
  demand: number
  baseline?: number
}

interface EnergyState {
  currentUsage: EnergyReading[]
  historicalData: EnergyReading[]
  analytics: {
    totalConsumption: number
    totalCost: number
    avgDemand: number
    efficiency: number
    trend: 'up' | 'down' | 'stable'
  }
  loading: boolean
  error: string | null
  timeRange: '24h' | '7d' | '30d' | '12m'
  selectedSite: string | null
}

const initialState: EnergyState = {
  currentUsage: [],
  historicalData: [],
  analytics: {
    totalConsumption: 0,
    totalCost: 0,
    avgDemand: 0,
    efficiency: 0,
    trend: 'stable',
  },
  loading: false,
  error: null,
  timeRange: '24h',
  selectedSite: null,
}

const energySlice = createSlice({
  name: 'energy',
  initialState,
  reducers: {
    setCurrentUsage: (state, action: PayloadAction<EnergyReading[]>) => {
      state.currentUsage = action.payload
    },
    addReading: (state, action: PayloadAction<EnergyReading>) => {
      state.currentUsage.push(action.payload)
      // Keep only last 100 readings for current usage
      if (state.currentUsage.length > 100) {
        state.currentUsage = state.currentUsage.slice(-100)
      }
    },
    setHistoricalData: (state, action: PayloadAction<EnergyReading[]>) => {
      state.historicalData = action.payload
    },
    setAnalytics: (state, action: PayloadAction<typeof initialState.analytics>) => {
      state.analytics = action.payload
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload
    },
    setTimeRange: (state, action: PayloadAction<typeof initialState.timeRange>) => {
      state.timeRange = action.payload
    },
    setSelectedSite: (state, action: PayloadAction<string | null>) => {
      state.selectedSite = action.payload
    },
  },
})

export const {
  setCurrentUsage,
  addReading,
  setHistoricalData,
  setAnalytics,
  setLoading,
  setError,
  setTimeRange,
  setSelectedSite,
} = energySlice.actions

export default energySlice.reducer



