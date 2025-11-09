import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
 
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatBytes(bytes: number, decimals = 2) {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const dm = decimals < 0 ? 0 : decimals
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i]
}

export function formatNumber(number: number, decimals = 0) {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(number)
}

export function formatCurrency(amount: number, currency = 'USD') {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(amount)
}

export function formatPercentage(value: number, decimals = 1) {
  return new Intl.NumberFormat('en-US', {
    style: 'percent',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value / 100)
}

export function formatDateTime(date: Date | string) {
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(date))
}

export function formatRelativeTime(date: Date | string) {
  const now = new Date()
  const diffInSeconds = Math.floor((now.getTime() - new Date(date).getTime()) / 1000)
  
  if (diffInSeconds < 60) return 'Just now'
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`
  
  return formatDateTime(date)
}

export function getStatusColor(status: string) {
  switch (status.toLowerCase()) {
    case 'online':
    case 'active':
    case 'connected':
      return 'text-green-600 bg-green-50 border-green-200'
    case 'offline':
    case 'inactive':
    case 'disconnected':
      return 'text-gray-600 bg-gray-50 border-gray-200'
    case 'warning':
    case 'maintenance':
      return 'text-yellow-600 bg-yellow-50 border-yellow-200'
    case 'error':
    case 'critical':
    case 'failed':
      return 'text-red-600 bg-red-50 border-red-200'
    default:
      return 'text-gray-600 bg-gray-50 border-gray-200'
  }
}

export function getEfficiencyColor(efficiency: number) {
  if (efficiency >= 90) return 'efficiency-excellent'
  if (efficiency >= 75) return 'efficiency-good'
  if (efficiency >= 60) return 'efficiency-fair'
  return 'efficiency-poor'
}

export function truncateText(text: string, maxLength: number) {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength) + '...'
}

export function generateId() {
  return Math.random().toString(36).substr(2, 9)
}

export function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null
  
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout)
    timeout = setTimeout(() => func(...args), wait)
  }
}

export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean
  
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args)
      inThrottle = true
      setTimeout(() => inThrottle = false, limit)
    }
  }
}

// Device and energy utilities
export function calculateEnergyEfficiency(current: number, baseline: number): number {
  if (baseline === 0) return 100
  return Math.max(0, Math.min(100, (baseline / current) * 100))
}

export function getDeviceHealthColor(health: number) {
  if (health >= 90) return 'text-green-600'
  if (health >= 70) return 'text-yellow-600'
  if (health >= 50) return 'text-orange-600'
  return 'text-red-600'
}

export function formatEnergyValue(value: number, unit = 'kWh') {
  if (value >= 1000000) {
    return `${(value / 1000000).toFixed(1)}M ${unit}`
  }
  if (value >= 1000) {
    return `${(value / 1000).toFixed(1)}k ${unit}`
  }
  return `${value.toFixed(1)} ${unit}`
}

export function calculateTrend(current: number, previous: number): {
  direction: 'up' | 'down' | 'neutral'
  percentage: number
} {
  if (previous === 0) return { direction: 'neutral', percentage: 0 }
  
  const percentage = ((current - previous) / previous) * 100
  
  if (Math.abs(percentage) < 1) return { direction: 'neutral', percentage: 0 }
  
  return {
    direction: percentage > 0 ? 'up' : 'down',
    percentage: Math.abs(percentage)
  }
}



