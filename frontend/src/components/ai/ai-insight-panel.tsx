import { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  Brain, Lightbulb, TrendingUp, AlertTriangle, 
  Zap, DollarSign, Clock, Target, BarChart3,
  CheckCircle2, XCircle, ArrowRight
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'

interface AIInsights {
  energyOptimization: {
    potential: string
    savings: string
    confidence: number
    timeline: string
  }
  predictedIssues: Array<{
    type: string
    location: string
    probability: number
    impact: string
    timeline: string
    prevention: string
  }>
  smartAutomation: {
    rulesActive: number
    energySaved: string
    costsReduced: string
    co2Reduced: string
  }
}

interface AIInsightPanelProps {
  insights: AIInsights
}

export function AIInsightPanel({ insights }: AIInsightPanelProps) {
  const [activeTab, setActiveTab] = useState<'optimization' | 'predictions' | 'automation'>('optimization')

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high': return 'text-red-400'
      case 'medium': return 'text-yellow-400'
      case 'low': return 'text-green-400'
      default: return 'text-gray-400'
    }
  }

  const getImpactIcon = (impact: string) => {
    switch (impact) {
      case 'high': return <XCircle className="h-4 w-4 text-red-400" />
      case 'medium': return <AlertTriangle className="h-4 w-4 text-yellow-400" />
      case 'low': return <CheckCircle2 className="h-4 w-4 text-green-400" />
      default: return <AlertTriangle className="h-4 w-4 text-gray-400" />
    }
  }

  return (
    <Card className="h-full bg-gradient-to-br from-purple-900/90 to-pink-900/90 backdrop-blur-xl border-white/10">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2 text-white">
          <Brain className="h-6 w-6 text-purple-400 animate-pulse" />
          <span>AI Insights</span>
          <Badge className="bg-purple-600/20 text-purple-200 border-purple-400/30">
            Live Analysis
          </Badge>
        </CardTitle>
        
        {/* Tab Navigation */}
        <div className="flex space-x-2 mt-4">
          {[
            { id: 'optimization', label: 'Optimization', icon: Lightbulb },
            { id: 'predictions', label: 'Predictions', icon: TrendingUp },
            { id: 'automation', label: 'Automation', icon: Zap }
          ].map((tab) => (
            <Button
              key={tab.id}
              size="sm"
              variant={activeTab === tab.id ? "default" : "outline"}
              onClick={() => setActiveTab(tab.id as any)}
              className={`${
                activeTab === tab.id 
                  ? 'bg-purple-600 text-white' 
                  : 'bg-white/5 border-white/20 text-white hover:bg-white/10'
              }`}
            >
              <tab.icon className="h-3 w-3 mr-1" />
              {tab.label}
            </Button>
          ))}
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4 h-[400px] overflow-y-auto text-white">
        {/* Energy Optimization Tab */}
        {activeTab === 'optimization' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <div className="bg-white/5 backdrop-blur-sm rounded-lg p-4 border border-white/10">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-purple-200 flex items-center space-x-2">
                  <Lightbulb className="h-4 w-4 text-yellow-400" />
                  <span>Energy Optimization Opportunity</span>
                </h3>
                <Badge className="bg-green-600/20 text-green-200 border-green-400/30">
                  {insights.energyOptimization.confidence}% Confidence
                </Badge>
              </div>
              
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <div className="text-2xl font-bold text-green-400">
                    {insights.energyOptimization.potential}
                  </div>
                  <div className="text-xs text-gray-300">Potential Savings</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-green-400">
                    {insights.energyOptimization.savings}
                  </div>
                  <div className="text-xs text-gray-300">Monthly Value</div>
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-300">Implementation Timeline</span>
                  <span className="text-purple-200">{insights.energyOptimization.timeline}</span>
                </div>
                <Progress value={insights.energyOptimization.confidence} className="h-2" />
              </div>
              
              <Button className="w-full mt-3 bg-purple-600 hover:bg-purple-700">
                Implement Optimization
                <ArrowRight className="h-3 w-3 ml-2" />
              </Button>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: 'CO₂ Reduced', value: '2.3t', icon: CheckCircle2, color: 'text-green-400' },
                { label: 'Efficiency', value: '+18%', icon: TrendingUp, color: 'text-blue-400' },
                { label: 'ROI', value: '340%', icon: DollarSign, color: 'text-yellow-400' }
              ].map((stat) => (
                <div key={stat.label} className="bg-white/5 rounded-lg p-3 text-center border border-white/10">
                  <stat.icon className={`h-5 w-5 mx-auto mb-1 ${stat.color}`} />
                  <div className="text-lg font-bold text-white">{stat.value}</div>
                  <div className="text-xs text-gray-400">{stat.label}</div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Predictions Tab */}
        {activeTab === 'predictions' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-3"
          >
            {insights.predictedIssues.map((issue, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white/5 backdrop-blur-sm rounded-lg p-4 border border-white/10"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    {getImpactIcon(issue.impact)}
                    <div>
                      <h4 className="font-medium text-white text-sm">
                        {issue.type.replace('_', ' ')}
                      </h4>
                      <p className="text-xs text-gray-400">{issue.location}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`text-sm font-medium ${getImpactColor(issue.impact)}`}>
                      {Math.round(issue.probability * 100)}%
                    </div>
                    <div className="text-xs text-gray-400">Probability</div>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-300">Timeline:</span>
                    <span className="text-purple-200">{issue.timeline}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-300">Impact:</span>
                    <Badge 
                      variant={issue.impact === 'high' ? 'destructive' : issue.impact === 'medium' ? 'secondary' : 'default'}
                      className="text-xs"
                    >
                      {issue.impact.toUpperCase()}
                    </Badge>
                  </div>
                </div>

                <div className="mt-3 p-2 bg-blue-600/10 rounded border border-blue-400/20">
                  <div className="text-xs text-blue-200">
                    <strong>Recommendation:</strong> {issue.prevention}
                  </div>
                </div>

                <div className="flex space-x-2 mt-3">
                  <Button size="sm" className="flex-1 bg-blue-600 hover:bg-blue-700 text-xs">
                    Schedule Fix
                  </Button>
                  <Button size="sm" variant="outline" className="flex-1 border-white/20 text-white hover:bg-white/10 text-xs">
                    More Info
                  </Button>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* Automation Tab */}
        {activeTab === 'automation' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <div className="bg-white/5 backdrop-blur-sm rounded-lg p-4 border border-white/10">
              <h3 className="font-semibold text-purple-200 mb-3 flex items-center space-x-2">
                <Zap className="h-4 w-4 text-yellow-400" />
                <span>Smart Automation Status</span>
              </h3>
              
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-400">
                    {insights.smartAutomation.rulesActive}
                  </div>
                  <div className="text-xs text-gray-300">Active Rules</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-green-400">
                    {insights.smartAutomation.energySaved}
                  </div>
                  <div className="text-xs text-gray-300">Energy Saved Today</div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-300">Cost Reduction</span>
                  <span className="text-sm font-medium text-green-400">
                    {insights.smartAutomation.costsReduced}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-300">CO₂ Reduction</span>
                  <span className="text-sm font-medium text-green-400">
                    {insights.smartAutomation.co2Reduced}
                  </span>
                </div>
              </div>
            </div>

            {/* Recent Automations */}
            <div className="space-y-2">
              <h4 className="text-sm font-medium text-purple-200">Recent Automations</h4>
              {[
                { action: 'Reduced HVAC load', time: '2 min ago', savings: '+$12' },
                { action: 'Optimized lighting', time: '15 min ago', savings: '+$8' },
                { action: 'Adjusted server cooling', time: '1 hour ago', savings: '+$24' }
              ].map((automation, index) => (
                <div key={index} className="flex items-center justify-between p-2 bg-white/5 rounded border border-white/10">
                  <div>
                    <div className="text-sm text-white">{automation.action}</div>
                    <div className="text-xs text-gray-400">{automation.time}</div>
                  </div>
                  <div className="text-sm font-medium text-green-400">
                    {automation.savings}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </CardContent>
    </Card>
  )
}



