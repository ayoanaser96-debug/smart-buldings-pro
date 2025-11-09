import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Brain, Sparkles, Zap, Building2, Eye, Cpu, Wind, 
  Sun, Droplets, Activity, TrendingUp, BarChart3,
  Mic, Camera, Globe, Layers, Map, Lightbulb,
  Shield, Lock, Users, Bell, Search, Play,
  ArrowUp, ArrowDown, MoreHorizontal, Bot,
  Thermometer, AlertTriangle, CheckCircle2
} from 'lucide-react'

// Advanced AI-powered components
import { AIInsightPanel } from '@/components/ai/ai-insight-panel'
import { BuildingVisualization3D } from '@/components/visualization/building-3d'
import { PredictiveAnalytics } from '@/components/analytics/predictive-analytics'
import { SmartAutomationHub } from '@/components/smart/automation-hub'
import { AIAssistant } from '@/components/ai/ai-assistant'
import { LiveWeatherLandscape } from '@/components/landscape/weather-landscape'
import { EnergyFlowVisualization } from '@/components/visualization/energy-flow'
import { SmartRecommendations } from '@/components/ai/smart-recommendations'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

// AI-Generated Smart Data
const aiGeneratedInsights = {
  energyOptimization: {
    potential: '23%',
    savings: '$4,200/month',
    confidence: 95,
    timeline: '2 weeks'
  },
  predictedIssues: [
    {
      type: 'HVAC_MAINTENANCE',
      location: 'Building A - Floor 3',
      probability: 0.87,
      impact: 'high',
      timeline: '7 days',
      prevention: 'Schedule preventive maintenance'
    },
    {
      type: 'ENERGY_SPIKE',
      location: 'Server Room',
      probability: 0.73,
      impact: 'medium',
      timeline: '3 days',
      prevention: 'Optimize cooling schedule'
    }
  ],
  smartAutomation: {
    rulesActive: 47,
    energySaved: '18.7 kWh today',
    costsReduced: '$156 this week',
    co2Reduced: '2.3 tons this month'
  }
}

export default function DashboardPage() {
  const [aiMode, setAiMode] = useState<'overview' | 'deep-analysis' | 'predictive'>('overview')
  const [weatherData, setWeatherData] = useState({
    temperature: 22,
    humidity: 65,
    airQuality: 'Good',
    windSpeed: 12,
    forecast: 'Sunny'
  })
  const [buildingEnergy, setBuildingEnergy] = useState({
    realTime: 2847,
    baseline: 3100,
    efficiency: 91.8,
    renewablePercent: 34
  })

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        delayChildren: 0.1,
        staggerChildren: 0.05
      }
    }
  }

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 100
      }
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-0 left-0 w-96 h-96 bg-blue-500 rounded-full filter blur-3xl animate-pulse" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-500 rounded-full filter blur-3xl animate-pulse delay-1000" />
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-green-500 rounded-full filter blur-3xl animate-pulse delay-2000" />
      </div>

      {/* AI Neural Network Background */}
      <div className="absolute inset-0 opacity-10">
        <svg width="100%" height="100%" className="animate-pulse">
          <defs>
            <pattern id="neural" x="0" y="0" width="100" height="100" patternUnits="userSpaceOnUse">
              <circle cx="50" cy="50" r="2" fill="white" opacity="0.3">
                <animate attributeName="r" values="2;4;2" dur="3s" repeatCount="indefinite" />
              </circle>
              <line x1="50" y1="50" x2="100" y2="0" stroke="white" strokeWidth="1" opacity="0.2" />
              <line x1="50" y1="50" x2="0" y2="100" stroke="white" strokeWidth="1" opacity="0.2" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#neural)" />
        </svg>
      </div>

      <motion.div 
        className="relative z-10 p-6 space-y-8"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* AI-Powered Header */}
        <motion.div variants={itemVariants} className="flex items-center justify-between">
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Brain className="h-12 w-12 text-purple-400 animate-pulse" />
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full animate-ping" />
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent">
                  AI Smart Building
                </h1>
                <p className="text-gray-300 flex items-center space-x-2">
                  <Sparkles className="h-4 w-4 text-yellow-400" />
                  <span>Autonomous Intelligence Active</span>
                </p>
              </div>
            </div>
            
            <div className="flex space-x-3">
              {['overview', 'deep-analysis', 'predictive'].map((mode) => (
                <Button
                  key={mode}
                  variant={aiMode === mode ? "default" : "outline"}
                  onClick={() => setAiMode(mode as any)}
                  className={`capitalize ${aiMode === mode ? 'bg-purple-600 hover:bg-purple-700' : 'border-purple-400 text-purple-400 hover:bg-purple-600/20'}`}
                >
                  {mode.replace('-', ' ')}
                </Button>
              ))}
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <AIAssistant />
            <LiveWeatherLandscape weather={weatherData} />
          </div>
        </motion.div>

        {/* Real-time AI Metrics */}
        <motion.div variants={itemVariants} className="grid grid-cols-6 gap-6">
          {[
            { 
              label: 'AI Efficiency Score', 
              value: '94.7%', 
              trend: +2.3, 
              icon: Brain, 
              color: 'purple',
              description: 'Neural network optimization'
            },
            { 
              label: 'Energy Intelligence', 
              value: '2,847 kWh', 
              trend: -8.2, 
              icon: Zap, 
              color: 'yellow',
              description: 'AI-optimized consumption'
            },
            { 
              label: 'Predictive Health', 
              value: '98.2%', 
              trend: +1.5, 
              icon: Activity, 
              color: 'green',
              description: 'Predictive maintenance score'
            },
            { 
              label: 'Smart Automation', 
              value: '47 Rules', 
              trend: +12, 
              icon: Cpu, 
              color: 'blue',
              description: 'Active AI automations'
            },
            { 
              label: 'Carbon Intelligence', 
              value: '2.3t Saved', 
              trend: +15, 
              icon: Layers, 
              color: 'emerald',
              description: 'AI carbon optimization'
            },
            { 
              label: 'Security AI', 
              value: '0 Threats', 
              trend: 0, 
              icon: Shield, 
              color: 'red',
              description: 'AI threat detection'
            }
          ].map((metric, index) => (
            <motion.div
              key={metric.label}
              variants={itemVariants}
              whileHover={{ scale: 1.05, y: -5 }}
              className="relative group"
            >
              <Card className="bg-white/5 backdrop-blur-xl border-white/10 hover:border-white/20 transition-all duration-500 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <CardContent className="p-6 relative z-10">
                  <div className="flex items-center justify-between mb-4">
                    <metric.icon className={`h-8 w-8 text-${metric.color}-400`} />
                    <div className={`flex items-center space-x-1 ${metric.trend > 0 ? 'text-green-400' : metric.trend < 0 ? 'text-red-400' : 'text-gray-400'}`}>
                      {metric.trend > 0 ? <ArrowUp className="h-4 w-4" /> : metric.trend < 0 ? <ArrowDown className="h-4 w-4" /> : null}
                      <span className="text-sm font-medium">{Math.abs(metric.trend)}%</span>
                    </div>
                  </div>
                  <div className="text-3xl font-bold text-white mb-2">{metric.value}</div>
                  <div className="text-sm text-gray-300">{metric.label}</div>
                  <div className="text-xs text-gray-400 mt-1">{metric.description}</div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        {/* Main AI Dashboard Grid */}
        <div className="grid grid-cols-12 gap-6 h-[600px]">
          {/* 3D Building Visualization */}
          <motion.div variants={itemVariants} className="col-span-5">
            <BuildingVisualization3D />
          </motion.div>

          {/* AI Insights Panel */}
          <motion.div variants={itemVariants} className="col-span-4">
            <AIInsightPanel insights={aiGeneratedInsights} />
          </motion.div>

          {/* Smart Recommendations */}
          <motion.div variants={itemVariants} className="col-span-3">
            <SmartRecommendations />
          </motion.div>
        </div>

        {/* Advanced Analytics Row */}
        <div className="grid grid-cols-2 gap-6 h-[400px]">
          <motion.div variants={itemVariants}>
            <PredictiveAnalytics mode={aiMode} />
          </motion.div>
          
          <motion.div variants={itemVariants}>
            <EnergyFlowVisualization data={buildingEnergy} />
          </motion.div>
        </div>

        {/* Smart Automation Hub */}
        <motion.div variants={itemVariants}>
          <SmartAutomationHub />
        </motion.div>
      </motion.div>
    </div>
  )
}
