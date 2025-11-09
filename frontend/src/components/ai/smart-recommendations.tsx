import { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  Lightbulb, Star, TrendingUp, Zap, DollarSign, 
  CheckCircle2, Clock, ArrowRight, Sparkles
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

interface Recommendation {
  id: string
  title: string
  description: string
  category: 'energy' | 'cost' | 'efficiency' | 'maintenance'
  priority: 'high' | 'medium' | 'low'
  impact: string
  effort: string
  savings: string
  timeline: string
  confidence: number
}

const smartRecommendations: Recommendation[] = [
  {
    id: '1',
    title: 'Optimize HVAC Schedule',
    description: 'Reduce heating during low occupancy hours on weekends',
    category: 'energy',
    priority: 'high',
    impact: 'High',
    effort: 'Low',
    savings: '$847/month',
    timeline: '1 week',
    confidence: 94
  },
  {
    id: '2',
    title: 'LED Lighting Upgrade',
    description: 'Replace remaining fluorescent lights in Zone B',
    category: 'cost',
    priority: 'medium',
    impact: 'Medium',
    effort: 'Medium',
    savings: '$320/month',
    timeline: '3 weeks',
    confidence: 87
  },
  {
    id: '3',
    title: 'Smart Window Blinds',
    description: 'Install automated blinds to reduce cooling load',
    category: 'efficiency',
    priority: 'medium',
    impact: 'Medium',
    effort: 'High',
    savings: '$450/month',
    timeline: '6 weeks',
    confidence: 82
  },
  {
    id: '4',
    title: 'Preventive Maintenance',
    description: 'Schedule elevator maintenance to prevent breakdown',
    category: 'maintenance',
    priority: 'high',
    impact: 'High',
    effort: 'Low',
    savings: '$2,100/incident',
    timeline: '2 days',
    confidence: 96
  }
]

export function SmartRecommendations() {
  const [selectedRec, setSelectedRec] = useState<string | null>(null)

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'energy': return <Zap className="h-4 w-4 text-yellow-400" />
      case 'cost': return <DollarSign className="h-4 w-4 text-green-400" />
      case 'efficiency': return <TrendingUp className="h-4 w-4 text-blue-400" />
      case 'maintenance': return <CheckCircle2 className="h-4 w-4 text-purple-400" />
      default: return <Lightbulb className="h-4 w-4" />
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'border-red-400/30 bg-red-600/10'
      case 'medium': return 'border-yellow-400/30 bg-yellow-600/10'
      case 'low': return 'border-green-400/30 bg-green-600/10'
      default: return 'border-gray-400/30 bg-gray-600/10'
    }
  }

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'high': return 'destructive'
      case 'medium': return 'secondary'
      case 'low': return 'default'
      default: return 'default'
    }
  }

  return (
    <Card className="h-full bg-gradient-to-br from-green-900/90 to-emerald-900/90 backdrop-blur-xl border-white/10">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2 text-white">
          <Sparkles className="h-6 w-6 text-green-400 animate-pulse" />
          <span>Smart Recommendations</span>
          <Badge className="bg-green-600/20 text-green-200 border-green-400/30">
            AI Generated
          </Badge>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-3 h-[500px] overflow-y-auto">
        {smartRecommendations.map((rec, index) => (
          <motion.div
            key={rec.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`p-4 rounded-lg border cursor-pointer transition-all duration-300 ${
              selectedRec === rec.id 
                ? 'border-white/40 bg-white/10 scale-105' 
                : `${getPriorityColor(rec.priority)} hover:border-white/20 hover:bg-white/5`
            }`}
            onClick={() => setSelectedRec(selectedRec === rec.id ? null : rec.id)}
            whileHover={{ scale: selectedRec === rec.id ? 1.05 : 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center space-x-2">
                {getCategoryIcon(rec.category)}
                <div>
                  <h4 className="font-medium text-white text-sm">{rec.title}</h4>
                  <p className="text-xs text-gray-300 mt-1">{rec.description}</p>
                </div>
              </div>
              <div className="flex flex-col items-end space-y-1">
                <Badge variant={getPriorityBadge(rec.priority) as any} className="text-xs">
                  {rec.priority.toUpperCase()}
                </Badge>
                <div className="text-xs text-green-400 font-medium">
                  {rec.confidence}% confidence
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs text-gray-300 mb-3">
              <div className="flex items-center justify-between">
                <span>Impact:</span>
                <span className="font-medium text-white">{rec.impact}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Effort:</span>
                <span className="font-medium text-white">{rec.effort}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Savings:</span>
                <span className="font-medium text-green-400">{rec.savings}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Timeline:</span>
                <span className="font-medium text-white">{rec.timeline}</span>
              </div>
            </div>

            {selectedRec === rec.id && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-3 pt-3 border-t border-white/10"
              >
                <div className="flex space-x-2">
                  <Button size="sm" className="flex-1 bg-green-600 hover:bg-green-700 text-xs">
                    Implement Now
                    <ArrowRight className="h-3 w-3 ml-1" />
                  </Button>
                  <Button size="sm" variant="outline" className="flex-1 border-white/20 text-white hover:bg-white/10 text-xs">
                    Schedule Later
                    <Clock className="h-3 w-3 ml-1" />
                  </Button>
                </div>
                
                <div className="p-2 bg-green-600/10 rounded border border-green-400/20">
                  <div className="text-xs text-green-200">
                    <strong>AI Analysis:</strong> This recommendation is based on 30 days of energy usage patterns and similar building optimizations.
                  </div>
                </div>
              </motion.div>
            )}
          </motion.div>
        ))}

        {/* Summary Statistics */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-6 p-4 bg-white/5 rounded-lg border border-white/10"
        >
          <h4 className="font-medium text-white mb-3 flex items-center space-x-2">
            <Star className="h-4 w-4 text-yellow-400" />
            <span>Total Potential Impact</span>
          </h4>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-400">$3,717</div>
              <div className="text-xs text-gray-300">Monthly Savings</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-400">18.7%</div>
              <div className="text-xs text-gray-300">Efficiency Gain</div>
            </div>
          </div>
          
          <Button className="w-full mt-3 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-xs">
            Implement All High Priority
            <Sparkles className="h-3 w-3 ml-2" />
          </Button>
        </motion.div>
      </CardContent>
    </Card>
  )
}



