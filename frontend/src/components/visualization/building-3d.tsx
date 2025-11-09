import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { 
  Building2, Zap, Thermometer, Droplets, Wind, 
  Layers, Eye, RotateCcw, ZoomIn, ZoomOut
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

interface FloorData {
  id: string
  name: string
  temperature: number
  humidity: number
  occupancy: number
  energyUsage: number
  status: 'optimal' | 'warning' | 'critical'
}

const buildingFloors: FloorData[] = [
  { id: 'roof', name: 'Roof', temperature: 18, humidity: 45, occupancy: 0, energyUsage: 120, status: 'optimal' },
  { id: 'f5', name: 'Floor 5', temperature: 22, humidity: 55, occupancy: 85, energyUsage: 340, status: 'optimal' },
  { id: 'f4', name: 'Floor 4', temperature: 23, humidity: 58, occupancy: 92, energyUsage: 380, status: 'warning' },
  { id: 'f3', name: 'Floor 3', temperature: 21, humidity: 52, occupancy: 78, energyUsage: 295, status: 'optimal' },
  { id: 'f2', name: 'Floor 2', temperature: 24, humidity: 62, occupancy: 95, energyUsage: 420, status: 'critical' },
  { id: 'f1', name: 'Floor 1', temperature: 22, humidity: 48, occupancy: 88, energyUsage: 365, status: 'optimal' },
  { id: 'basement', name: 'Basement', temperature: 19, humidity: 70, occupancy: 12, energyUsage: 180, status: 'warning' }
]

export function BuildingVisualization3D() {
  const [selectedFloor, setSelectedFloor] = useState<string | null>(null)
  const [viewMode, setViewMode] = useState<'energy' | 'temperature' | 'occupancy'>('energy')
  const [isRotating, setIsRotating] = useState(false)

  const getFloorColor = (floor: FloorData) => {
    switch (viewMode) {
      case 'energy':
        return floor.energyUsage > 400 ? 'bg-red-500' : 
               floor.energyUsage > 300 ? 'bg-yellow-500' : 'bg-green-500'
      case 'temperature':
        return floor.temperature > 23 ? 'bg-red-500' : 
               floor.temperature < 20 ? 'bg-blue-500' : 'bg-green-500'
      case 'occupancy':
        return floor.occupancy > 90 ? 'bg-red-500' : 
               floor.occupancy > 70 ? 'bg-yellow-500' : 'bg-green-500'
      default:
        return 'bg-gray-500'
    }
  }

  const getStatusIcon = (status: FloorData['status']) => {
    switch (status) {
      case 'optimal': return '✅'
      case 'warning': return '⚠️'
      case 'critical': return '🚨'
    }
  }

  return (
    <Card className="h-full bg-gradient-to-br from-slate-900/90 to-blue-900/90 backdrop-blur-xl border-white/10">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center space-x-2 text-white">
            <Building2 className="h-6 w-6 text-blue-400" />
            <span>Smart Building 3D</span>
          </CardTitle>
          <div className="flex space-x-2">
            {['energy', 'temperature', 'occupancy'].map((mode) => (
              <Button
                key={mode}
                size="sm"
                variant={viewMode === mode ? "default" : "outline"}
                onClick={() => setViewMode(mode as any)}
                className={viewMode === mode ? 'bg-blue-600' : 'border-blue-400 text-blue-400'}
              >
                {mode === 'energy' && <Zap className="h-3 w-3 mr-1" />}
                {mode === 'temperature' && <Thermometer className="h-3 w-3 mr-1" />}
                {mode === 'occupancy' && <Eye className="h-3 w-3 mr-1" />}
                {mode.charAt(0).toUpperCase() + mode.slice(1)}
              </Button>
            ))}
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="relative h-[500px] flex items-center justify-center">
        {/* Controls */}
        <div className="absolute top-4 right-4 flex flex-col space-y-2 z-20">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setIsRotating(!isRotating)}
            className="bg-white/10 border-white/20 text-white hover:bg-white/20"
          >
            <RotateCcw className="h-3 w-3" />
          </Button>
        </div>

        {/* 3D Building Container */}
        <div className="relative perspective-1000">
          <motion.div
            className="relative transform-gpu"
            animate={{ rotateY: isRotating ? 360 : 0 }}
            transition={{ duration: 10, repeat: isRotating ? Infinity : 0, ease: "linear" }}
            style={{ transformStyle: 'preserve-3d' }}
          >
            {/* Building Base */}
            <div className="relative w-64 h-80">
              {buildingFloors.map((floor, index) => {
                const floorHeight = 40
                const yPosition = (buildingFloors.length - index - 1) * floorHeight
                
                return (
                  <motion.div
                    key={floor.id}
                    className={`absolute w-full h-10 border-2 border-white/30 cursor-pointer transition-all duration-300 ${getFloorColor(floor)} ${
                      selectedFloor === floor.id ? 'scale-105 border-yellow-400 shadow-lg shadow-yellow-400/50' : ''
                    }`}
                    style={{ 
                      bottom: `${yPosition}px`,
                      transform: selectedFloor === floor.id ? 'translateZ(10px)' : 'translateZ(0px)'
                    }}
                    onClick={() => setSelectedFloor(selectedFloor === floor.id ? null : floor.id)}
                    whileHover={{ scale: 1.02, translateZ: 5 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {/* Floor Label */}
                    <div className="absolute inset-0 flex items-center justify-between px-3 text-white text-xs font-medium">
                      <span>{floor.name}</span>
                      <span>{getStatusIcon(floor.status)}</span>
                    </div>
                    
                    {/* Floor Details Popup */}
                    {selectedFloor === floor.id && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="absolute left-full ml-4 top-0 bg-slate-800/95 backdrop-blur-xl border border-white/20 rounded-lg p-3 min-w-48 z-50 shadow-xl"
                      >
                        <div className="space-y-2 text-sm text-white">
                          <div className="font-medium text-yellow-400">{floor.name}</div>
                          <div className="grid grid-cols-2 gap-2 text-xs">
                            <div className="flex items-center space-x-1">
                              <Thermometer className="h-3 w-3 text-red-400" />
                              <span>{floor.temperature}°C</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Droplets className="h-3 w-3 text-blue-400" />
                              <span>{floor.humidity}%</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Eye className="h-3 w-3 text-green-400" />
                              <span>{floor.occupancy}%</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Zap className="h-3 w-3 text-yellow-400" />
                              <span>{floor.energyUsage}kW</span>
                            </div>
                          </div>
                          <Badge 
                            variant={floor.status === 'optimal' ? 'default' : floor.status === 'warning' ? 'secondary' : 'destructive'}
                            className="text-xs"
                          >
                            {floor.status.toUpperCase()}
                          </Badge>
                        </div>
                      </motion.div>
                    )}
                  </motion.div>
                )
              })}
              
              {/* Building Outline Effects */}
              <div className="absolute inset-0 border-2 border-cyan-400/30 pointer-events-none">
                <div className="absolute inset-0 animate-pulse bg-gradient-to-t from-cyan-400/10 to-transparent" />
              </div>
              
              {/* Energy Flow Animation */}
              <div className="absolute -inset-4">
                {[...Array(6)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="absolute w-1 h-1 bg-yellow-400 rounded-full"
                    animate={{
                      y: [0, -300],
                      opacity: [0, 1, 1, 0],
                    }}
                    transition={{
                      duration: 3,
                      repeat: Infinity,
                      delay: i * 0.5,
                    }}
                    style={{
                      left: `${20 + i * 40}px`,
                      bottom: 0,
                    }}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Legend */}
        <div className="absolute bottom-4 left-4 bg-black/50 backdrop-blur-xl rounded-lg p-3">
          <div className="text-xs text-white space-y-1">
            <div className="font-medium mb-2">{viewMode.charAt(0).toUpperCase() + viewMode.slice(1)} View</div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded"></div>
              <span>Optimal</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-yellow-500 rounded"></div>
              <span>Warning</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-red-500 rounded"></div>
              <span>Critical</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}



