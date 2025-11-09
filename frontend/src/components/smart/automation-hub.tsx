import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Settings, Play, Pause, Plus, Trash2, Edit3, 
  Zap, Thermometer, Lightbulb, Shield, Clock,
  CheckCircle2, AlertTriangle, Cpu, Target,
  TrendingUp, DollarSign, Leaf
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

interface AutomationRule {
  id: string
  name: string
  description: string
  category: 'energy' | 'security' | 'comfort' | 'maintenance'
  status: 'active' | 'paused' | 'draft'
  trigger: string
  action: string
  conditions: string[]
  savings: string
  lastTriggered?: Date
  triggerCount: number
}

const automationRules: AutomationRule[] = [
  {
    id: '1',
    name: 'Smart HVAC Optimization',
    description: 'Automatically adjust temperature based on occupancy and weather',
    category: 'energy',
    status: 'active',
    trigger: 'Occupancy < 30% OR External temp < 15°C',
    action: 'Reduce HVAC load by 25%',
    conditions: ['Business hours', 'Weather data available'],
    savings: '$847/month',
    lastTriggered: new Date(Date.now() - 2 * 60 * 60 * 1000),
    triggerCount: 147
  },
  {
    id: '2',
    name: 'Adaptive Lighting Control',
    description: 'Dim lights based on natural light and presence',
    category: 'energy',
    status: 'active',
    trigger: 'Natural light > 70% OR No motion detected for 15min',
    action: 'Dim lights to 40% or turn off',
    conditions: ['Daylight sensor active', 'Motion sensors online'],
    savings: '$320/month',
    lastTriggered: new Date(Date.now() - 45 * 60 * 1000),
    triggerCount: 89
  },
  {
    id: '3',
    name: 'Security Alert Response',
    description: 'Automatic response to security breaches',
    category: 'security',
    status: 'active',
    trigger: 'Unauthorized access detected',
    action: 'Lock down area + Alert security',
    conditions: ['After hours', 'Security system armed'],
    savings: 'Risk mitigation',
    lastTriggered: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    triggerCount: 3
  },
  {
    id: '4',
    name: 'Predictive Maintenance',
    description: 'Schedule maintenance before equipment failure',
    category: 'maintenance',
    status: 'active',
    trigger: 'Equipment efficiency < 85%',
    action: 'Schedule maintenance ticket',
    conditions: ['Maintenance window available', 'Technician on-call'],
    savings: '$2,100/incident',
    lastTriggered: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    triggerCount: 12
  },
  {
    id: '5',
    name: 'Comfort Zone Adjustment',
    description: 'Optimize temperature for maximum comfort and efficiency',
    category: 'comfort',
    status: 'paused',
    trigger: 'Temperature variance > 2°C from setpoint',
    action: 'Gradually adjust to optimal range',
    conditions: ['Occupancy > 50%', 'Normal business hours'],
    savings: '$156/month',
    triggerCount: 0
  }
]

export function SmartAutomationHub() {
  const [selectedRule, setSelectedRule] = useState<string | null>(null)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [filterCategory, setFilterCategory] = useState<string>('all')

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'energy': return <Zap className="h-4 w-4 text-yellow-400" />
      case 'security': return <Shield className="h-4 w-4 text-red-400" />
      case 'comfort': return <Thermometer className="h-4 w-4 text-blue-400" />
      case 'maintenance': return <Settings className="h-4 w-4 text-purple-400" />
      default: return <Cpu className="h-4 w-4" />
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active': return { variant: 'default' as const, color: 'text-green-400' }
      case 'paused': return { variant: 'secondary' as const, color: 'text-yellow-400' }
      case 'draft': return { variant: 'outline' as const, color: 'text-gray-400' }
      default: return { variant: 'outline' as const, color: 'text-gray-400' }
    }
  }

  const filteredRules = filterCategory === 'all' 
    ? automationRules 
    : automationRules.filter(rule => rule.category === filterCategory)

  const activeRulesCount = automationRules.filter(r => r.status === 'active').length
  const totalSavings = automationRules
    .filter(r => r.savings.includes('$'))
    .reduce((sum, r) => sum + parseInt(r.savings.replace(/[^0-9]/g, '')), 0)

  return (
    <Card className="bg-gradient-to-br from-indigo-900/90 to-purple-900/90 backdrop-blur-xl border-white/10">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center space-x-2 text-white">
            <Cpu className="h-6 w-6 text-indigo-400 animate-pulse" />
            <span>Smart Automation Hub</span>
            <Badge className="bg-indigo-600/20 text-indigo-200 border-indigo-400/30">
              {activeRulesCount} Active Rules
            </Badge>
          </CardTitle>
          
          <div className="flex items-center space-x-2">
            <Button
              size="sm"
              onClick={() => setShowCreateForm(true)}
              className="bg-indigo-600 hover:bg-indigo-700"
            >
              <Plus className="h-3 w-3 mr-1" />
              New Rule
            </Button>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-4 gap-4 mt-4">
          <div className="text-center p-3 bg-white/5 rounded-lg border border-white/10">
            <div className="text-lg font-bold text-indigo-400">{activeRulesCount}</div>
            <div className="text-xs text-gray-300">Active Rules</div>
          </div>
          <div className="text-center p-3 bg-white/5 rounded-lg border border-white/10">
            <div className="text-lg font-bold text-green-400">${totalSavings.toLocaleString()}</div>
            <div className="text-xs text-gray-300">Monthly Savings</div>
          </div>
          <div className="text-center p-3 bg-white/5 rounded-lg border border-white/10">
            <div className="text-lg font-bold text-blue-400">
              {automationRules.reduce((sum, r) => sum + r.triggerCount, 0)}
            </div>
            <div className="text-xs text-gray-300">Total Triggers</div>
          </div>
          <div className="text-center p-3 bg-white/5 rounded-lg border border-white/10">
            <div className="text-lg font-bold text-purple-400">94.7%</div>
            <div className="text-xs text-gray-300">Success Rate</div>
          </div>
        </div>

        {/* Category Filter */}
        <div className="flex space-x-2 mt-4">
          {['all', 'energy', 'security', 'comfort', 'maintenance'].map((category) => (
            <Button
              key={category}
              size="sm"
              variant={filterCategory === category ? "default" : "outline"}
              onClick={() => setFilterCategory(category)}
              className={filterCategory === category 
                ? 'bg-indigo-600' 
                : 'border-white/20 text-white hover:bg-white/10'
              }
            >
              {category === 'all' ? 'All' : category.charAt(0).toUpperCase() + category.slice(1)}
            </Button>
          ))}
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4 max-h-96 overflow-y-auto">
        <AnimatePresence>
          {filteredRules.map((rule, index) => (
            <motion.div
              key={rule.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ delay: index * 0.05 }}
              className={`p-4 rounded-lg border cursor-pointer transition-all duration-300 ${
                selectedRule === rule.id
                  ? 'border-white/40 bg-white/10'
                  : 'border-white/10 bg-white/5 hover:bg-white/10'
              }`}
              onClick={() => setSelectedRule(selectedRule === rule.id ? null : rule.id)}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center space-x-3">
                  {getCategoryIcon(rule.category)}
                  <div>
                    <h4 className="font-medium text-white text-sm">{rule.name}</h4>
                    <p className="text-xs text-gray-300 mt-1">{rule.description}</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Badge 
                    variant={getStatusBadge(rule.status).variant}
                    className={`text-xs ${getStatusBadge(rule.status).color}`}
                  >
                    {rule.status.toUpperCase()}
                  </Badge>
                  <div className="flex space-x-1">
                    {rule.status === 'active' && (
                      <Button size="sm" variant="outline" className="h-6 w-6 p-0 border-white/20">
                        <Pause className="h-3 w-3" />
                      </Button>
                    )}
                    {rule.status === 'paused' && (
                      <Button size="sm" variant="outline" className="h-6 w-6 p-0 border-white/20">
                        <Play className="h-3 w-3" />
                      </Button>
                    )}
                    <Button size="sm" variant="outline" className="h-6 w-6 p-0 border-white/20">
                      <Edit3 className="h-3 w-3" />
                    </Button>
                    <Button size="sm" variant="outline" className="h-6 w-6 p-0 border-white/20 hover:border-red-400 hover:text-red-400">
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 text-xs text-gray-300 mb-3">
                <div>
                  <span className="text-gray-400">Savings:</span>
                  <div className="font-medium text-green-400">{rule.savings}</div>
                </div>
                <div>
                  <span className="text-gray-400">Triggers:</span>
                  <div className="font-medium text-white">{rule.triggerCount}</div>
                </div>
                <div>
                  <span className="text-gray-400">Last Run:</span>
                  <div className="font-medium text-white">
                    {rule.lastTriggered ? rule.lastTriggered.toLocaleDateString() : 'Never'}
                  </div>
                </div>
              </div>

              {selectedRule === rule.id && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-3 pt-3 border-t border-white/10"
                >
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="text-gray-400 font-medium">Trigger:</span>
                      <div className="text-white bg-white/5 rounded p-2 mt-1 border border-white/10">
                        {rule.trigger}
                      </div>
                    </div>
                    <div>
                      <span className="text-gray-400 font-medium">Action:</span>
                      <div className="text-white bg-white/5 rounded p-2 mt-1 border border-white/10">
                        {rule.action}
                      </div>
                    </div>
                    <div>
                      <span className="text-gray-400 font-medium">Conditions:</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {rule.conditions.map((condition, i) => (
                          <Badge key={i} variant="outline" className="text-xs border-white/20 text-white">
                            {condition}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex space-x-2">
                    <Button size="sm" className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-xs">
                      <Settings className="h-3 w-3 mr-1" />
                      Configure
                    </Button>
                    <Button size="sm" variant="outline" className="flex-1 border-white/20 text-white hover:bg-white/10 text-xs">
                      <Target className="h-3 w-3 mr-1" />
                      Test Run
                    </Button>
                  </div>
                </motion.div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Quick Actions */}
        <div className="mt-6 p-4 bg-white/5 backdrop-blur-sm rounded-lg border border-white/10">
          <h4 className="font-medium text-indigo-200 mb-3 flex items-center space-x-2">
            <TrendingUp className="h-4 w-4" />
            <span>Quick Actions</span>
          </h4>
          
          <div className="grid grid-cols-2 gap-3">
            <Button size="sm" className="bg-green-600 hover:bg-green-700 text-xs">
              <Play className="h-3 w-3 mr-1" />
              Enable All Energy Rules
            </Button>
            <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-xs">
              <CheckCircle2 className="h-3 w-3 mr-1" />
              Run System Check
            </Button>
            <Button size="sm" className="bg-purple-600 hover:bg-purple-700 text-xs">
              <Lightbulb className="h-3 w-3 mr-1" />
              AI Suggestions
            </Button>
            <Button size="sm" className="bg-orange-600 hover:bg-orange-700 text-xs">
              <Clock className="h-3 w-3 mr-1" />
              Schedule Review
            </Button>
          </div>

          <div className="mt-3 p-2 bg-indigo-600/10 rounded border border-indigo-400/20">
            <div className="text-xs text-indigo-200">
              <strong>AI Insight:</strong> Your automation rules have saved 23% energy this month. 
              Consider adding a humidity control rule for optimal comfort.
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}



