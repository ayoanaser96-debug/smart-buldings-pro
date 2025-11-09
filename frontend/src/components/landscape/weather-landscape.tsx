import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Sun, Cloud, CloudRain, Wind, Thermometer, 
  Droplets, Eye, Gauge, ChevronDown
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

interface WeatherData {
  temperature: number
  humidity: number
  airQuality: string
  windSpeed: number
  forecast: string
}

interface LiveWeatherLandscapeProps {
  weather: WeatherData
}

export function LiveWeatherLandscape({ weather }: LiveWeatherLandscapeProps) {
  const [isExpanded, setIsExpanded] = useState(false)

  const getWeatherIcon = (forecast: string) => {
    switch (forecast.toLowerCase()) {
      case 'sunny': return <Sun className="h-5 w-5 text-yellow-400 animate-pulse" />
      case 'cloudy': return <Cloud className="h-5 w-5 text-gray-300" />
      case 'rainy': return <CloudRain className="h-5 w-5 text-blue-400" />
      default: return <Sun className="h-5 w-5 text-yellow-400" />
    }
  }

  const getAirQualityColor = (quality: string) => {
    switch (quality.toLowerCase()) {
      case 'good': return 'text-green-400'
      case 'moderate': return 'text-yellow-400'
      case 'poor': return 'text-red-400'
      default: return 'text-gray-400'
    }
  }

  return (
    <div className="relative">
      {/* Weather Trigger Button */}
      <motion.div
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <Button
          onClick={() => setIsExpanded(!isExpanded)}
          className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white shadow-lg relative"
        >
          {getWeatherIcon(weather.forecast)}
          <span className="ml-2">{weather.temperature}°C</span>
          <ChevronDown className={`h-3 w-3 ml-2 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
          
          {/* Weather particles background */}
          <div className="absolute inset-0 overflow-hidden rounded-md">
            {weather.forecast.toLowerCase() === 'sunny' && (
              <>
                {[...Array(6)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="absolute w-1 h-1 bg-yellow-300 rounded-full opacity-60"
                    animate={{
                      y: [0, -20, 0],
                      opacity: [0.6, 1, 0.6],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      delay: i * 0.3,
                    }}
                    style={{
                      left: `${10 + i * 15}%`,
                      top: '50%',
                    }}
                  />
                ))}
              </>
            )}
          </div>
        </Button>
      </motion.div>

      {/* Expanded Weather Landscape */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            className="absolute top-full right-0 mt-2 z-50"
          >
            <Card className="w-80 bg-gradient-to-br from-blue-900/95 to-cyan-900/95 backdrop-blur-xl border-white/20 shadow-2xl overflow-hidden">
              {/* Landscape Background */}
              <div className="relative h-32 overflow-hidden">
                {/* Sky Gradient */}
                <div className={`absolute inset-0 ${
                  weather.forecast.toLowerCase() === 'sunny' 
                    ? 'bg-gradient-to-b from-blue-400 via-blue-300 to-yellow-200' 
                    : weather.forecast.toLowerCase() === 'cloudy'
                    ? 'bg-gradient-to-b from-gray-600 via-gray-400 to-gray-300'
                    : 'bg-gradient-to-b from-gray-700 via-gray-500 to-blue-300'
                }`} />
                
                {/* Sun */}
                {weather.forecast.toLowerCase() === 'sunny' && (
                  <motion.div
                    className="absolute top-4 right-6 w-8 h-8 bg-yellow-400 rounded-full shadow-lg"
                    animate={{ 
                      scale: [1, 1.1, 1],
                      rotate: [0, 360]
                    }}
                    transition={{ 
                      scale: { duration: 2, repeat: Infinity },
                      rotate: { duration: 20, repeat: Infinity, ease: "linear" }
                    }}
                  >
                    {/* Sun rays */}
                    {[...Array(8)].map((_, i) => (
                      <div
                        key={i}
                        className="absolute w-0.5 h-3 bg-yellow-300 rounded-full"
                        style={{
                          top: '-6px',
                          left: '50%',
                          transformOrigin: '50% 22px',
                          transform: `translateX(-50%) rotate(${i * 45}deg)`
                        }}
                      />
                    ))}
                  </motion.div>
                )}

                {/* Clouds */}
                {(weather.forecast.toLowerCase() === 'cloudy' || weather.forecast.toLowerCase() === 'rainy') && (
                  <>
                    <motion.div
                      className="absolute top-2 left-4 w-12 h-6 bg-white/80 rounded-full"
                      animate={{ x: [0, 10, 0] }}
                      transition={{ duration: 8, repeat: Infinity }}
                    />
                    <motion.div
                      className="absolute top-4 right-8 w-8 h-4 bg-white/60 rounded-full"
                      animate={{ x: [0, -8, 0] }}
                      transition={{ duration: 6, repeat: Infinity }}
                    />
                  </>
                )}

                {/* Rain drops */}
                {weather.forecast.toLowerCase() === 'rainy' && (
                  <>
                    {[...Array(12)].map((_, i) => (
                      <motion.div
                        key={i}
                        className="absolute w-0.5 h-4 bg-blue-300 rounded-full opacity-70"
                        animate={{
                          y: [0, 120],
                          opacity: [0, 0.7, 0],
                        }}
                        transition={{
                          duration: 1.5,
                          repeat: Infinity,
                          delay: i * 0.1,
                        }}
                        style={{
                          left: `${10 + i * 8}%`,
                          top: -16,
                        }}
                      />
                    ))}
                  </>
                )}

                {/* Building silhouette */}
                <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-gray-800 to-gray-600">
                  <div className="absolute bottom-0 w-full h-6 bg-gray-900" />
                  {/* Building windows */}
                  {[...Array(8)].map((_, i) => (
                    <motion.div
                      key={i}
                      className="absolute bottom-1 w-2 h-2 bg-yellow-200 rounded-sm"
                      style={{ left: `${15 + i * 10}%` }}
                      animate={{ opacity: [0.5, 1, 0.5] }}
                      transition={{ duration: 3, repeat: Infinity, delay: i * 0.2 }}
                    />
                  ))}
                </div>
              </div>

              {/* Weather Details */}
              <div className="p-4 space-y-3 text-white">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-lg flex items-center space-x-2">
                    {getWeatherIcon(weather.forecast)}
                    <span>{weather.forecast}</span>
                  </h3>
                  <div className="text-2xl font-bold">{weather.temperature}°C</div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center space-x-2">
                    <Droplets className="h-4 w-4 text-blue-400" />
                    <span>Humidity: {weather.humidity}%</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Wind className="h-4 w-4 text-gray-300" />
                    <span>Wind: {weather.windSpeed} km/h</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Eye className="h-4 w-4 text-green-400" />
                    <span className={getAirQualityColor(weather.airQuality)}>
                      Air: {weather.airQuality}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Gauge className="h-4 w-4 text-purple-400" />
                    <span>Pressure: 1013 hPa</span>
                  </div>
                </div>

                {/* Environmental Impact */}
                <div className="p-3 bg-white/5 rounded-lg border border-white/10">
                  <h4 className="text-sm font-medium mb-2 text-blue-200">Building Impact</h4>
                  <div className="text-xs space-y-1 text-gray-300">
                    <div className="flex justify-between">
                      <span>Solar Panel Efficiency:</span>
                      <span className="text-green-400">
                        {weather.forecast.toLowerCase() === 'sunny' ? '95%' : '40%'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>HVAC Load Adjustment:</span>
                      <span className="text-blue-400">
                        {weather.temperature > 25 ? '+15%' : weather.temperature < 18 ? '+25%' : 'Normal'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}



