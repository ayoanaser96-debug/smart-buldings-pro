import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { 
  Zap, Battery, Sun, Wind, Droplets, Leaf, 
  TrendingUp, TrendingDown, Activity, Target
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

interface EnergyData {
  realTime: number
  baseline: number
  efficiency: number
  renewablePercent: number
}

interface EnergyFlowVisualizationProps {
  data: EnergyData
}

interface EnergySource {
  id: string
  name: string
  type: 'solar' | 'grid' | 'wind' | 'battery'
  percentage: number
  status: 'active' | 'standby' | 'maintenance'
  output: number
}

const energySources: EnergySource[] = [
  { id: '1', name: 'Solar Panels', type: 'solar', percentage: 34, status: 'active', output: 967 },
  { id: '2', name: 'Grid Power', type: 'grid', percentage: 52, status: 'active', output: 1480 },
  { id: '3', name: 'Wind Turbine', type: 'wind', percentage: 8, status: 'active', output: 228 },
  { id: '4', name: 'Battery Storage', type: 'battery', percentage: 6, status: 'standby', output: 172 }
]

const energyConsumers = [
  { name: 'HVAC Systems', percentage: 45, consumption: 1281 },
  { name: 'Lighting', percentage: 28, consumption: 797 },
  { name: 'Equipment', percentage: 18, consumption: 512 },
  { name: 'Other', percentage: 9, consumption: 257 }
]

export function EnergyFlowVisualization({ data }: EnergyFlowVisualizationProps) {
  const [selectedSource, setSelectedSource] = useState<string | null>(null)
  const [flowAnimation, setFlowAnimation] = useState(true)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Set canvas size
    canvas.width = canvas.offsetWidth
    canvas.height = canvas.offsetHeight

    // Particle system for energy flow
    const particles: Array<{
      x: number
      y: number
      vx: number
      vy: number
      size: number
      color: string
      alpha: number
    }> = []

    const createParticle = (source: EnergySource) => {
      const sourceX = (energySources.indexOf(source) + 1) * (canvas.width / (energySources.length + 1))
      const targetY = canvas.height * 0.7

      return {
        x: sourceX,
        y: canvas.height * 0.2,
        vx: (Math.random() - 0.5) * 2,
        vy: 2 + Math.random() * 2,
        size: 2 + Math.random() * 3,
        color: source.type === 'solar' ? '#fbbf24' : 
               source.type === 'wind' ? '#60a5fa' :
               source.type === 'battery' ? '#34d399' : '#8b5cf6',
        alpha: 1
      }
    }

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Add new particles
      if (flowAnimation && Math.random() < 0.3) {
        const activeSource = energySources.find(s => s.status === 'active')
        if (activeSource) {
          particles.push(createParticle(activeSource))
        }
      }

      // Update and draw particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const particle = particles[i]
        
        particle.x += particle.vx
        particle.y += particle.vy
        particle.alpha -= 0.01

        // Draw particle
        ctx.globalAlpha = particle.alpha
        ctx.fillStyle = particle.color
        ctx.beginPath()
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2)
        ctx.fill()

        // Add particle glow
        ctx.shadowColor = particle.color
        ctx.shadowBlur = 10
        ctx.fill()
        ctx.shadowBlur = 0

        // Remove particle if too low or faded
        if (particle.y > canvas.height || particle.alpha <= 0) {
          particles.splice(i, 1)
        }
      }

      ctx.globalAlpha = 1
      requestAnimationFrame(animate)
    }

    animate()
  }, [flowAnimation])

  const getSourceIcon = (type: string) => {
    switch (type) {
      case 'solar': return <Sun className="h-5 w-5 text-yellow-400" />
      case 'wind': return <Wind className="h-5 w-5 text-blue-400" />
      case 'battery': return <Battery className="h-5 w-5 text-green-400" />
      case 'grid': return <Zap className="h-5 w-5 text-purple-400" />
      default: return <Activity className="h-5 w-5" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-600/20 text-green-200 border-green-400/30'
      case 'standby': return 'bg-yellow-600/20 text-yellow-200 border-yellow-400/30'
      case 'maintenance': return 'bg-red-600/20 text-red-200 border-red-400/30'
      default: return 'bg-gray-600/20 text-gray-200 border-gray-400/30'
    }
  }

  return (
    <Card className="h-full bg-gradient-to-br from-cyan-900/90 to-teal-900/90 backdrop-blur-xl border-white/10">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center space-x-2 text-white">
            <Zap className="h-6 w-6 text-cyan-400 animate-pulse" />
            <span>Energy Flow Visualization</span>
          </CardTitle>
          
          <div className="flex items-center space-x-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setFlowAnimation(!flowAnimation)}
              className={`border-white/20 text-white ${flowAnimation ? 'bg-cyan-600/20' : 'hover:bg-white/10'}`}
            >
              {flowAnimation ? 'Pause Flow' : 'Start Flow'}
            </Button>
            <Badge className="bg-cyan-600/20 text-cyan-200 border-cyan-400/30">
              Real-time
            </Badge>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Main Energy Metrics */}
        <div className="grid grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-white">{data.realTime.toLocaleString()}</div>
            <div className="text-xs text-cyan-300">kWh Current</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-400">{data.efficiency}%</div>
            <div className="text-xs text-cyan-300">Efficiency</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-400">{data.renewablePercent}%</div>
            <div className="text-xs text-cyan-300">Renewable</div>
          </div>
          <div className="text-center">
            <div className={`text-2xl font-bold ${data.realTime < data.baseline ? 'text-green-400' : 'text-red-400'}`}>
              {((data.realTime - data.baseline) / data.baseline * 100).toFixed(1)}%
            </div>
            <div className="text-xs text-cyan-300">vs Baseline</div>
          </div>
        </div>

        {/* Energy Flow Canvas */}
        <div className="relative">
          <canvas
            ref={canvasRef}
            className="w-full h-32 bg-gradient-to-b from-transparent to-black/20 rounded-lg border border-white/10"
          />
          <div className="absolute top-2 left-2 text-xs text-cyan-300">
            Energy Flow Animation
          </div>
        </div>

        {/* Energy Sources */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-cyan-200 flex items-center space-x-2">
            <Target className="h-4 w-4" />
            <span>Energy Sources</span>
          </h4>
          
          <div className="grid grid-cols-2 gap-3">
            {energySources.map((source) => (
              <motion.div
                key={source.id}
                className={`p-3 rounded-lg border cursor-pointer transition-all duration-300 ${
                  selectedSource === source.id
                    ? 'border-white/40 bg-white/10'
                    : 'border-white/10 bg-white/5 hover:bg-white/10'
                }`}
                onClick={() => setSelectedSource(
                  selectedSource === source.id ? null : source.id
                )}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    {getSourceIcon(source.type)}
                    <span className="text-sm font-medium text-white">{source.name}</span>
                  </div>
                  <Badge className={getStatusColor(source.status)} variant="outline">
                    {source.status}
                  </Badge>
                </div>
                
                <div className="flex justify-between items-center text-xs">
                  <div>
                    <span className="text-gray-300">Output: </span>
                    <span className="text-white font-medium">{source.output} kW</span>
                  </div>
                  <div>
                    <span className="text-gray-300">Share: </span>
                    <span className="text-cyan-400 font-medium">{source.percentage}%</span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="mt-2 h-1 bg-white/20 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-cyan-400 to-teal-400"
                    initial={{ width: 0 }}
                    animate={{ width: `${source.percentage}%` }}
                    transition={{ duration: 1, delay: 0.2 }}
                  />
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Energy Consumption */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-cyan-200 flex items-center space-x-2">
            <Activity className="h-4 w-4" />
            <span>Energy Consumption</span>
          </h4>
          
          <div className="space-y-2">
            {energyConsumers.map((consumer, index) => (
              <div key={index} className="flex items-center justify-between p-2 bg-white/5 rounded border border-white/10">
                <div className="flex items-center space-x-2">
                  <div 
                    className="w-3 h-3 rounded-full"
                    style={{ 
                      backgroundColor: `hsl(${180 + index * 30}, 70%, 60%)` 
                    }}
                  />
                  <span className="text-sm text-white">{consumer.name}</span>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium text-white">{consumer.consumption} kW</div>
                  <div className="text-xs text-gray-400">{consumer.percentage}%</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Environmental Impact */}
        <div className="bg-white/5 backdrop-blur-sm rounded-lg p-4 border border-white/10">
          <h4 className="font-medium text-cyan-200 mb-3 flex items-center space-x-2">
            <Leaf className="h-4 w-4 text-green-400" />
            <span>Environmental Impact</span>
          </h4>
          
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="text-center">
              <div className="text-lg font-bold text-green-400">2.3 tons</div>
              <div className="text-xs text-gray-300">CO₂ Saved Today</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-blue-400">847 kWh</div>
              <div className="text-xs text-gray-300">Renewable Generated</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}



