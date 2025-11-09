import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { 
  BarChart3, TrendingUp, Brain, Zap, AlertTriangle, 
  Calendar, Target, Activity, ArrowUp, ArrowDown
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

interface PredictiveAnalyticsProps {
  mode: 'overview' | 'deep-analysis' | 'predictive'
}

interface PredictionData {
  metric: string
  current: number
  predicted: number
  trend: 'up' | 'down' | 'stable'
  confidence: number
  timeframe: string
}

const mockPredictions: PredictionData[] = [
  {
    metric: 'Energy Consumption',
    current: 2847,
    predicted: 2650,
    trend: 'down',
    confidence: 94,
    timeframe: 'Next 30 days'
  },
  {
    metric: 'Operating Costs',
    current: 12400,
    predicted: 11200,
    trend: 'down',
    confidence: 87,
    timeframe: 'Next 30 days'
  },
  {
    metric: 'System Efficiency',
    current: 91.8,
    predicted: 95.2,
    trend: 'up',
    confidence: 92,
    timeframe: 'Next 30 days'
  },
  {
    metric: 'Maintenance Events',
    current: 3,
    predicted: 1,
    trend: 'down',
    confidence: 89,
    timeframe: 'Next 30 days'
  }
]

export function PredictiveAnalytics({ mode }: PredictiveAnalyticsProps) {
  const [selectedMetric, setSelectedMetric] = useState<string | null>(null)
  const [timeframe, setTimeframe] = useState<'7d' | '30d' | '90d'>('30d')

  const generateTimeSeriesData = (prediction: PredictionData) => {
    const points = 30
    const data = []
    const change = (prediction.predicted - prediction.current) / points
    
    for (let i = 0; i <= points; i++) {
      const variance = (Math.random() - 0.5) * 0.1 * prediction.current
      data.push({
        day: i,
        value: prediction.current + (change * i) + variance,
        confidence: prediction.confidence + (Math.random() - 0.5) * 10
      })
    }
    return data
  }

  const chartData = useMemo(() => {
    return mockPredictions.reduce((acc, pred) => {
      acc[pred.metric] = generateTimeSeriesData(pred)
      return acc
    }, {} as Record<string, any[]>)
  }, [])

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <ArrowUp className="h-4 w-4 text-green-400" />
      case 'down': return <ArrowDown className="h-4 w-4 text-red-400" />
      default: return <Activity className="h-4 w-4 text-gray-400" />
    }
  }

  const getTrendColor = (trend: string, metric: string) => {
    // For cost and energy, down is good
    if (metric.includes('Cost') || metric.includes('Energy') || metric.includes('Maintenance')) {
      return trend === 'down' ? 'text-green-400' : trend === 'up' ? 'text-red-400' : 'text-gray-400'
    }
    // For efficiency, up is good
    return trend === 'up' ? 'text-green-400' : trend === 'down' ? 'text-red-400' : 'text-gray-400'
  }

  return (
    <Card className="h-full bg-gradient-to-br from-orange-900/90 to-red-900/90 backdrop-blur-xl border-white/10">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center space-x-2 text-white">
            <Brain className="h-6 w-6 text-orange-400 animate-pulse" />
            <span>Predictive Analytics</span>
            <Badge className="bg-orange-600/20 text-orange-200 border-orange-400/30">
              {mode.replace('-', ' ').toUpperCase()}
            </Badge>
          </CardTitle>
          
          <div className="flex space-x-2">
            {['7d', '30d', '90d'].map((period) => (
              <Button
                key={period}
                size="sm"
                variant={timeframe === period ? "default" : "outline"}
                onClick={() => setTimeframe(period as any)}
                className={timeframe === period ? 'bg-orange-600' : 'border-orange-400 text-orange-400'}
              >
                {period}
              </Button>
            ))}
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4 h-[300px] overflow-y-auto">
        {/* Mode-specific content */}
        {mode === 'overview' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-3"
          >
            {mockPredictions.map((prediction, index) => (
              <motion.div
                key={prediction.metric}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`p-3 rounded-lg border cursor-pointer transition-all duration-300 ${
                  selectedMetric === prediction.metric
                    ? 'border-white/40 bg-white/10'
                    : 'border-white/10 bg-white/5 hover:bg-white/10'
                }`}
                onClick={() => setSelectedMetric(
                  selectedMetric === prediction.metric ? null : prediction.metric
                )}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <BarChart3 className="h-4 w-4 text-orange-400" />
                    <span className="text-sm font-medium text-white">
                      {prediction.metric}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    {getTrendIcon(prediction.trend)}
                    <Badge 
                      variant="outline" 
                      className="text-xs border-white/20 text-white"
                    >
                      {prediction.confidence}%
                    </Badge>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 text-xs">
                  <div>
                    <div className="text-gray-300">Current</div>
                    <div className="font-medium text-white">
                      {typeof prediction.current === 'number' && prediction.current > 100 
                        ? prediction.current.toLocaleString() 
                        : prediction.current}
                      {prediction.metric.includes('Efficiency') && '%'}
                      {prediction.metric.includes('Cost') && '$'}
                      {prediction.metric.includes('Energy') && 'kWh'}
                    </div>
                  </div>
                  <div>
                    <div className="text-gray-300">Predicted</div>
                    <div className={`font-medium ${getTrendColor(prediction.trend, prediction.metric)}`}>
                      {typeof prediction.predicted === 'number' && prediction.predicted > 100 
                        ? prediction.predicted.toLocaleString() 
                        : prediction.predicted}
                      {prediction.metric.includes('Efficiency') && '%'}
                      {prediction.metric.includes('Cost') && '$'}
                      {prediction.metric.includes('Energy') && 'kWh'}
                    </div>
                  </div>
                  <div>
                    <div className="text-gray-300">Change</div>
                    <div className={`font-medium ${getTrendColor(prediction.trend, prediction.metric)}`}>
                      {prediction.trend === 'up' ? '+' : prediction.trend === 'down' ? '-' : '±'}
                      {Math.abs(
                        ((prediction.predicted - prediction.current) / prediction.current) * 100
                      ).toFixed(1)}%
                    </div>
                  </div>
                </div>

                {selectedMetric === prediction.metric && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="mt-3 pt-3 border-t border-white/10"
                  >
                    {/* Simple chart visualization */}
                    <div className="h-20 flex items-end space-x-1">
                      {chartData[prediction.metric]?.slice(0, 15).map((point: any, i: number) => (
                        <div
                          key={i}
                          className="flex-1 bg-gradient-to-t from-orange-600 to-orange-400 rounded-t opacity-70 hover:opacity-100 transition-opacity"
                          style={{ 
                            height: `${(point.value / prediction.current) * 60}px`,
                            minHeight: '4px'
                          }}
                        />
                      ))}
                    </div>
                    <div className="text-xs text-gray-400 mt-2">
                      30-day prediction trend
                    </div>
                  </motion.div>
                )}
              </motion.div>
            ))}
          </motion.div>
        )}

        {mode === 'deep-analysis' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4 text-white"
          >
            <div className="bg-white/5 rounded-lg p-4 border border-white/10">
              <h3 className="font-semibold mb-3 flex items-center space-x-2">
                <Target className="h-4 w-4 text-orange-400" />
                <span>Deep Learning Insights</span>
              </h3>
              
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-300">Model Accuracy:</span>
                  <span className="text-green-400 font-medium">94.7%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-300">Data Points Analyzed:</span>
                  <span className="text-blue-400 font-medium">2.3M</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-300">Pattern Recognition:</span>
                  <span className="text-purple-400 font-medium">47 Patterns</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-300">Anomaly Detection:</span>
                  <span className="text-yellow-400 font-medium">3 Detected</span>
                </div>
              </div>
            </div>

            <div className="bg-white/5 rounded-lg p-4 border border-white/10">
              <h4 className="font-medium mb-2 text-orange-200">Key Findings</h4>
              <div className="space-y-2 text-xs text-gray-300">
                <div className="flex items-start space-x-2">
                  <div className="w-1 h-1 bg-orange-400 rounded-full mt-2 flex-shrink-0" />
                  <span>Energy consumption shows 23% seasonal variation correlation</span>
                </div>
                <div className="flex items-start space-x-2">
                  <div className="w-1 h-1 bg-orange-400 rounded-full mt-2 flex-shrink-0" />
                  <span>HVAC efficiency improves 15% with predictive scheduling</span>
                </div>
                <div className="flex items-start space-x-2">
                  <div className="w-1 h-1 bg-orange-400 rounded-full mt-2 flex-shrink-0" />
                  <span>Maintenance predictions prevent 89% of critical failures</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {mode === 'predictive' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4 text-white"
          >
            <div className="bg-white/5 rounded-lg p-4 border border-white/10">
              <h3 className="font-semibold mb-3 flex items-center space-x-2">
                <Calendar className="h-4 w-4 text-orange-400" />
                <span>Future Predictions</span>
              </h3>
              
              <div className="space-y-3">
                {[
                  { event: 'HVAC Maintenance Required', probability: 87, days: 7, impact: 'High' },
                  { event: 'Energy Spike Likely', probability: 73, days: 3, impact: 'Medium' },
                  { event: 'Optimal Efficiency Window', probability: 95, days: 14, impact: 'Low' }
                ].map((event, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-white/5 rounded border border-white/10">
                    <div>
                      <div className="text-sm font-medium">{event.event}</div>
                      <div className="text-xs text-gray-400">In {event.days} days</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-orange-400">{event.probability}%</div>
                      <Badge 
                        variant={event.impact === 'High' ? 'destructive' : event.impact === 'Medium' ? 'secondary' : 'default'}
                        className="text-xs"
                      >
                        {event.impact}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </CardContent>
    </Card>
  )
}



