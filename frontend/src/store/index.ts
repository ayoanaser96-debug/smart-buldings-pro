import { configureStore } from '@reduxjs/toolkit'
import { TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux'

// Slices
import authSlice from './slices/authSlice'
import devicesSlice from './slices/devicesSlice'
import energySlice from './slices/energySlice'
import alertsSlice from './slices/alertsSlice'
import uiSlice from './slices/uiSlice'

// API
import { api } from './api'

export const store = configureStore({
  reducer: {
    auth: authSlice,
    devices: devicesSlice,
    energy: energySlice,
    alerts: alertsSlice,
    ui: uiSlice,
    [api.reducerPath]: api.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [api.util.resetApiState.type],
      },
    }).concat(api.middleware),
  devTools: process.env.NODE_ENV !== 'production',
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch

// Typed hooks
export const useAppDispatch = () => useDispatch<AppDispatch>()
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector



