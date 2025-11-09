import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
  BarChart,
  Bar
} from 'recharts'
import { motion } from "framer-motion"
import { Calendar, TrendingUp, Zap } from "lucide-react"

interface EnergyData {
  timestamp: string
  consumption: number
  cost: number
  demand: number
  baseline?: number
}

interface EnergyChartProps {
  data: EnergyData[]
  loading?: boolean
  timeRange?: '24h' | '7d' | '30d' | '12m'
  chartType?: 'line' | 'area' | 'bar' 
  showBaseline?: boolean
  className?: string
}

export function EnergyChart({
  data,
  loading = false,
  timeRange = '24h',
  chartType = 'area',
  showBaseline = true,
  className
}: EnergyChartProps) {
  const totalConsumption = data.reduce((sum, entry) => sum + entry.consumption, 0)
  const totalCost = data.reduce((sum, entry) => sum + entry.cost, 0)
  const avgDemand = data.length > 0 ? data.reduce((sum, entry) => sum + entry.demand, 0) / data.length : 0
  
  const formatTooltipValue = (value: number, name: string) => {
    switch (name) {
      case 'consumption':
        return [`${value.toFixed(1)} kWh`, 'Consumption']
      case 'cost':
        return [`$${value.toFixed(2)}`, 'Cost']
      case 'demand':
        return [`${value.toFixed(1)} kW`, 'Demand']
      case 'baseline':
        return [`${value.toFixed(1)} kWh`, 'Baseline']
      default:
        return [value, name]
    }
  }

  const formatXAxisLabel = (tickItem: string) => {
    const date = new Date(tickItem)
    switch (timeRange) {
      case '24h':
        return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
      case '7d':
        return date.toLocaleDateString('en-US', { weekday: 'short' })
      case '30d':
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      case '12m':
        return date.toLocaleDateString('en-US', { month: 'short' })
      default:
        return tickItem
    }
  }

  const renderChart = () => {
    const commonProps = {
      data,
      margin: { top: 10, right: 30, left: 0, bottom: 0 }
    }

    switch (chartType) {
      case 'line':
        return (
          <LineChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted/30" />
            <XAxis 
              dataKey="timestamp" 
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
              tickFormatter={formatXAxisLabel}
            />
            <YAxis 
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
            />
            <Tooltip
              content={({ active, payload, label }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="bg-background border border-border rounded-lg shadow-lg p-3">
                      <p className="text-sm font-medium mb-2">
                        {formatXAxisLabel(label)}
                      </p>
                      {payload.map((entry, index) => (
                        <p key={index} className="text-xs" style={{ color: entry.color }}>
                          {formatTooltipValue(entry.value as number, entry.dataKey as string)[1]}: {formatTooltipValue(entry.value as number, entry.dataKey as string)[0]}
                        </p>
                      ))}
                    </div>
                  )
                }
                return null
              }}
            />
            <Line 
              type="monotone" 
              dataKey="consumption" 
              stroke="hsl(var(--primary))" 
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, fill: "hsl(var(--primary))" }}
            />
            {showBaseline && (
              <Line 
                type="monotone" 
                dataKey="baseline" 
                stroke="hsl(var(--muted-foreground))" 
                strokeWidth={1}
                strokeDasharray="5 5"
                dot={false}
              />
            )}
          </LineChart>
        )
      
      case 'bar':
        return (
          <BarChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted/30" />
            <XAxis 
              dataKey="timestamp" 
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
              tickFormatter={formatXAxisLabel}
            />
            <YAxis 
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
            />
            <Tooltip
              content={({ active, payload, label }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="bg-background border border-border rounded-lg shadow-lg p-3">
                      <p className="text-sm font-medium mb-2">
                        {formatXAxisLabel(label)}
                      </p>
                      {payload.map((entry, index) => (
                        <p key={index} className="text-xs" style={{ color: entry.color }}>
                          {formatTooltipValue(entry.value as number, entry.dataKey as string)[1]}: {formatTooltipValue(entry.value as number, entry.dataKey as string)[0]}
                        </p>
                      ))}
                    </div>
                  )
                }
                return null
              }}
            />
            <Bar 
              dataKey="consumption" 
              fill="hsl(var(--primary))"
              radius={[2, 2, 0, 0]} 
            />
          </BarChart>
        )
      
      default: // area
        return (
          <AreaChart {...commonProps}>
            <defs>
              <linearGradient id="consumptionGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0.05}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted/30" />
            <XAxis 
              dataKey="timestamp" 
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
              tickFormatter={formatXAxisLabel}
            />
            <YAxis 
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
            />
            <Tooltip
              content={({ active, payload, label }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="bg-background border border-border rounded-lg shadow-lg p-3">
                      <p className="text-sm font-medium mb-2">
                        {formatXAxisLabel(label)}
                      </p>
                      {payload.map((entry, index) => (
                        <p key={index} className="text-xs" style={{ color: entry.color }}>
                          {formatTooltipValue(entry.value as number, entry.dataKey as string)[1]}: {formatTooltipValue(entry.value as number, entry.dataKey as string)[0]}
                        </p>
                      ))}
                    </div>
                  )
                }
                return null
              }}
            />
            <Area
              type="monotone"
              dataKey="consumption"
              stroke="hsl(var(--primary))"
              strokeWidth={2}
              fill="url(#consumptionGradient)"
            />
            {showBaseline && (
              <Line 
                type="monotone" 
                dataKey="baseline" 
                stroke="hsl(var(--muted-foreground))" 
                strokeWidth={1}
                strokeDasharray="5 5"
                dot={false}
              />
            )}
          </AreaChart>
        )
    }
  }

  if (loading) {
    return (
      <Card className={className}>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-primary" />
              Energy Consumption
            </CardTitle>
            <Badge variant="outline" className="animate-pulse">
              Loading...
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-80 bg-muted/20 rounded-lg animate-pulse" />
        </CardContent>
      </Card>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={className}
    >
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-primary" />
              Energy Consumption
            </CardTitle>
            
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="gap-1">
                <Calendar className="h-3 w-3" />
                {timeRange}
              </Badge>
              <Badge variant="success" className="gap-1">
                <TrendingUp className="h-3 w-3" />
                {totalConsumption.toFixed(1)} kWh
              </Badge>
            </div>
          </div>
          
          {/* Summary metrics */}
          <div className="grid grid-cols-3 gap-4 pt-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-primary">
                {totalConsumption.toFixed(1)}
              </p>
              <p className="text-xs text-muted-foreground">Total kWh</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">
                ${totalCost.toFixed(2)}
              </p>
              <p className="text-xs text-muted-foreground">Total Cost</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">
                {avgDemand.toFixed(1)}
              </p>
              <p className="text-xs text-muted-foreground">Avg Demand kW</p>
            </div>
          </div>
        </CardHeader>
        
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              {renderChart()}
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}



