import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { LucideIcon } from "lucide-react"
import { motion } from "framer-motion"

interface OverviewCardProps {
  title: string
  value: string | number
  description?: string
  icon: LucideIcon
  trend?: {
    value: number
    direction: 'up' | 'down' | 'neutral'
  }
  status?: 'online' | 'offline' | 'warning' | 'error'
  loading?: boolean
  className?: string
  iconColor?: string
  valueColor?: string
}

export function OverviewCard({
  title,
  value,
  description,
  icon: Icon,
  trend,
  status,
  loading = false,
  className,
  iconColor = "text-primary",
  valueColor = "text-foreground"
}: OverviewCardProps) {
  const getStatusBadge = () => {
    if (!status) return null
    
    const statusConfig = {
      online: { variant: 'success' as const, label: 'Online', pulse: true },
      offline: { variant: 'secondary' as const, label: 'Offline', pulse: false },
      warning: { variant: 'warning' as const, label: 'Warning', pulse: true },
      error: { variant: 'danger' as const, label: 'Error', pulse: true },
    }
    
    const config = statusConfig[status]
    
    return (
      <Badge variant={config.variant} pulse={config.pulse} className="text-xs">
        <div className={cn(
          "w-1.5 h-1.5 rounded-full mr-1",
          status === 'online' && "bg-green-500",
          status === 'offline' && "bg-gray-400",
          status === 'warning' && "bg-yellow-500",
          status === 'error' && "bg-red-500"
        )} />
        {config.label}
      </Badge>
    )
  }

  const getTrendIcon = (direction: 'up' | 'down' | 'neutral') => {
    switch (direction) {
      case 'up':
        return (
          <svg className="w-3 h-3 text-green-600" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M5.293 7.707a1 1 0 010-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 01-1.414 1.414L11 5.414V17a1 1 0 11-2 0V5.414L6.707 7.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
          </svg>
        )
      case 'down':
        return (
          <svg className="w-3 h-3 text-red-600" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M14.707 12.293a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 111.414-1.414L9 14.586V3a1 1 0 012 0v11.586l2.293-2.293a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
        )
      default:
        return (
          <div className="w-3 h-3 bg-gray-400 rounded-full" />
        )
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      whileHover={{ y: -2 }}
      className={cn("h-full", className)}
    >
      <Card className="relative overflow-hidden h-full hover:shadow-lg transition-all duration-300 group border-l-4 border-l-primary/20 hover:border-l-primary">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/[0.02] via-transparent to-transparent" />
        
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
          <div className="flex items-center space-x-2">
            <div className={cn(
              "p-2 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors",
              iconColor
            )}>
              <Icon className="h-4 w-4" />
            </div>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {title}
            </CardTitle>
          </div>
          
          {getStatusBadge()}
        </CardHeader>
        
        <CardContent className="pb-4">
          <div className="space-y-3">
            {/* Main value */}
            <div className="flex items-baseline space-x-2">
              {loading ? (
                <div className="h-8 w-24 bg-muted animate-pulse rounded" />
              ) : (
                <div className={cn("text-2xl font-bold tracking-tight", valueColor)}>
                  {value}
                </div>
              )}
              
              {/* Trend indicator */}
              {trend && !loading && (
                <div className="flex items-center space-x-1 text-sm">
                  {getTrendIcon(trend.direction)}
                  <span className={cn(
                    "text-xs font-medium",
                    trend.direction === 'up' && "text-green-600",
                    trend.direction === 'down' && "text-red-600",
                    trend.direction === 'neutral' && "text-muted-foreground"
                  )}>
                    {trend.value.toFixed(1)}%
                  </span>
                </div>
              )}
            </div>
            
            {/* Description */}
            {description && (
              <p className="text-xs text-muted-foreground leading-relaxed">
                {description}
              </p>
            )}
          </div>
        </CardContent>
        
        {/* Hover effect indicator */}
        <div className="absolute bottom-0 left-0 w-full h-0.5 bg-gradient-to-r from-primary/50 via-primary to-primary/50 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300" />
      </Card>
    </motion.div>
  )
}



