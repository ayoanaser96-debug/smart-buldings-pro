import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { motion } from "framer-motion"
import { 
  Thermometer, 
  Droplets, 
  Zap, 
  Lock, 
  Eye, 
  Wifi, 
  WifiOff,
  AlertTriangle,
  CheckCircle2,
  Settings,
  MoreVertical
} from "lucide-react"
import { cn } from "@/lib/utils"

interface Device {
  id: string
  name: string
  type: 'temperature_sensor' | 'humidity_sensor' | 'power_meter' | 'door_sensor' | 'occupancy_sensor' | 'air_quality_sensor'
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

interface DeviceStatusGridProps {
  devices: Device[]
  loading?: boolean
  onDeviceClick?: (device: Device) => void
  onDeviceControl?: (deviceId: string, action: string) => void
  className?: string
}

export function DeviceStatusGrid({
  devices,
  loading = false,
  onDeviceClick,
  onDeviceControl,
  className
}: DeviceStatusGridProps) {
  const getDeviceIcon = (type: Device['type']) => {
    const iconMap = {
      temperature_sensor: Thermometer,
      humidity_sensor: Droplets,
      power_meter: Zap,
      door_sensor: Lock,
      occupancy_sensor: Eye,
      air_quality_sensor: Thermometer
    }
    return iconMap[type] || Thermometer
  }

  const getStatusConfig = (status: Device['status']) => {
    const statusConfigs = {
      online: {
        color: 'text-green-600',
        bgColor: 'bg-green-50 dark:bg-green-900/20',
        borderColor: 'border-green-200 dark:border-green-800',
        badge: { variant: 'success' as const, label: 'Online' },
        icon: CheckCircle2
      },
      offline: {
        color: 'text-gray-600',
        bgColor: 'bg-gray-50 dark:bg-gray-900/20',
        borderColor: 'border-gray-200 dark:border-gray-800',
        badge: { variant: 'secondary' as const, label: 'Offline' },
        icon: WifiOff
      },
      warning: {
        color: 'text-yellow-600',
        bgColor: 'bg-yellow-50 dark:bg-yellow-900/20',
        borderColor: 'border-yellow-200 dark:border-yellow-800',
        badge: { variant: 'warning' as const, label: 'Warning' },
        icon: AlertTriangle
      },
      error: {
        color: 'text-red-600',
        bgColor: 'bg-red-50 dark:bg-red-900/20',
        borderColor: 'border-red-200 dark:border-red-800',
        badge: { variant: 'danger' as const, label: 'Error' },
        icon: AlertTriangle
      }
    }
    return statusConfigs[status]
  }

  const formatLastReading = (device: Device) => {
    if (!device.lastReading) return null
    
    const { value, unit, timestamp } = device.lastReading
    const timeAgo = new Date(timestamp).toLocaleString()
    
    return {
      display: `${value}${unit}`,
      timestamp: timeAgo
    }
  }

  const getHealthScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600'
    if (score >= 70) return 'text-yellow-600'
    if (score >= 50) return 'text-orange-600'
    return 'text-red-600'
  }

  if (loading) {
    return (
      <div className={cn("grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4", className)}>
        {Array.from({ length: 8 }).map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="h-4 bg-muted rounded w-20" />
                <div className="h-6 bg-muted rounded w-16" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="h-8 bg-muted rounded w-16" />
                <div className="h-3 bg-muted rounded w-24" />
                <div className="h-2 bg-muted rounded w-full" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className={cn("grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4", className)}>
      {devices.map((device, index) => {
        const DeviceIcon = getDeviceIcon(device.type)
        const statusConfig = getStatusConfig(device.status)
        const StatusIcon = statusConfig.icon
        const reading = formatLastReading(device)
        
        return (
          <motion.div
            key={device.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
            whileHover={{ y: -2 }}
          >
            <Card 
              className={cn(
                "relative overflow-hidden cursor-pointer transition-all duration-300 hover:shadow-lg group",
                statusConfig.borderColor,
                statusConfig.bgColor
              )}
              onClick={() => onDeviceClick?.(device)}
            >
              {/* Status indicator line */}
              <div className={cn(
                "absolute top-0 left-0 w-full h-1",
                device.status === 'online' && "bg-green-500",
                device.status === 'offline' && "bg-gray-400",
                device.status === 'warning' && "bg-yellow-500",
                device.status === 'error' && "bg-red-500"
              )} />
              
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className={cn(
                      "p-2 rounded-lg",
                      statusConfig.color,
                      statusConfig.bgColor
                    )}>
                      <DeviceIcon className="h-4 w-4" />
                    </div>
                    <div>
                      <CardTitle className="text-sm font-medium truncate">
                        {device.name}
                      </CardTitle>
                      <p className="text-xs text-muted-foreground">
                        {device.location.building} • Floor {device.location.floor}
                      </p>
                    </div>
                  </div>
                  
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={(e) => {
                      e.stopPropagation()
                      onDeviceControl?.(device.id, 'configure')
                    }}
                  >
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </div>
                
                <Badge variant={statusConfig.badge.variant} className="w-fit">
                  <StatusIcon className="h-3 w-3 mr-1" />
                  {statusConfig.badge.label}
                </Badge>
              </CardHeader>
              
              <CardContent className="pt-0">
                <div className="space-y-3">
                  {/* Last reading */}
                  {reading && (
                    <div>
                      <div className="text-xl font-bold text-foreground">
                        {reading.display}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Last reading
                      </div>
                    </div>
                  )}
                  
                  {/* Location */}
                  <div className="text-xs text-muted-foreground">
                    📍 {device.location.room}
                  </div>
                  
                  {/* Health score bar */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Health</span>
                      <span className={getHealthScoreColor(device.healthScore)}>
                        {device.healthScore}%
                      </span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-1.5">
                      <div
                        className={cn(
                          "h-1.5 rounded-full transition-all duration-300",
                          device.healthScore >= 90 && "bg-green-500",
                          device.healthScore >= 70 && device.healthScore < 90 && "bg-yellow-500",
                          device.healthScore >= 50 && device.healthScore < 70 && "bg-orange-500",
                          device.healthScore < 50 && "bg-red-500"
                        )}
                        style={{ width: `${device.healthScore}%` }}
                      />
                    </div>
                  </div>
                  
                  {/* Battery level if applicable */}
                  {device.batteryLevel !== undefined && (
                    <div className="flex items-center space-x-2 text-xs">
                      <div className={cn(
                        "w-4 h-2 border border-current rounded-sm",
                        device.batteryLevel > 20 ? "text-green-600" : "text-red-600"
                      )}>
                        <div 
                          className="h-full bg-current rounded-sm"
                          style={{ width: `${device.batteryLevel}%` }}
                        />
                      </div>
                      <span className="text-muted-foreground">
                        {device.batteryLevel}%
                      </span>
                    </div>
                  )}
                </div>
                
                {/* Action buttons */}
                <div className="flex justify-between items-center mt-4 pt-3 border-t border-border/50">
                  <div className="flex items-center space-x-1">
                    {device.status === 'online' ? (
                      <Wifi className="h-3 w-3 text-green-500" />
                    ) : (
                      <WifiOff className="h-3 w-3 text-gray-400" />
                    )}
                    <span className="text-xs text-muted-foreground">
                      {device.status === 'online' ? 'Connected' : 'Disconnected'}
                    </span>
                  </div>
                  
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 px-2 text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={(e) => {
                      e.stopPropagation()
                      onDeviceControl?.(device.id, 'settings')
                    }}
                  >
                    <Settings className="h-3 w-3 mr-1" />
                    Config
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )
      })}
      
      {devices.length === 0 && (
        <div className="col-span-full flex flex-col items-center justify-center py-12 text-center">
          <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center mb-4">
            <Zap className="h-6 w-6 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-medium text-foreground mb-2">No devices found</h3>
          <p className="text-sm text-muted-foreground max-w-sm">
            No devices are currently registered for this site. Add devices to start monitoring your building systems.
          </p>
        </div>
      )}
    </div>
  )
}



