import { motion } from 'framer-motion'
import { 
  Brain, Zap, Shield, BarChart3, Users, Settings, 
  Smartphone, Cloud, Bell, TrendingUp, Target, 
  Lightbulb, Activity, Globe
} from 'lucide-react'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

const features = [
  {
    category: 'AI & Intelligence',
    icon: Brain,
    color: 'from-purple-500 to-indigo-600',
    bgColor: 'bg-purple-50 dark:bg-purple-950/20',
    items: [
      {
        icon: Brain,
        title: 'AI-Powered Insights',
        description: 'Machine learning algorithms analyze building patterns and optimize performance automatically.',
        badge: 'Smart'
      },
      {
        icon: TrendingUp,
        title: 'Predictive Analytics',
        description: 'Forecast maintenance needs, energy consumption, and system failures before they occur.',
        badge: 'Predictive'
      },
      {
        icon: Target,
        title: 'Automated Optimization',
        description: 'Self-adjusting systems that learn from usage patterns and environmental conditions.',
        badge: 'Autonomous'
      }
    ]
  },
  {
    category: 'Energy Management',
    icon: Zap,
    color: 'from-yellow-500 to-orange-600',
    bgColor: 'bg-yellow-50 dark:bg-yellow-950/20',
    items: [
      {
        icon: Zap,
        title: 'Smart Energy Monitoring',
        description: 'Real-time tracking of energy consumption across all building systems and zones.',
        badge: 'Real-time'
      },
      {
        icon: Lightbulb,
        title: 'Intelligent Lighting',
        description: 'Adaptive lighting that responds to occupancy, time of day, and natural light levels.',
        badge: 'Adaptive'
      },
      {
        icon: Activity,
        title: 'Load Balancing',
        description: 'Optimize power distribution and reduce peak demand charges automatically.',
        badge: 'Efficient'
      }
    ]
  },
  {
    category: 'Security & Access',
    icon: Shield,
    color: 'from-red-500 to-pink-600',
    bgColor: 'bg-red-50 dark:bg-red-950/20',
    items: [
      {
        icon: Shield,
        title: 'Advanced Security',
        description: 'Multi-layered security with biometric access, surveillance, and threat detection.',
        badge: 'Secure'
      },
      {
        icon: Users,
        title: 'Access Control',
        description: 'Granular permissions and visitor management with real-time monitoring.',
        badge: 'Controlled'
      },
      {
        icon: Bell,
        title: 'Smart Alerts',
        description: 'Instant notifications for security breaches, system failures, and maintenance needs.',
        badge: 'Instant'
      }
    ]
  },
  {
    category: 'Analytics & Reporting',
    icon: BarChart3,
    color: 'from-blue-500 to-cyan-600',
    bgColor: 'bg-blue-50 dark:bg-blue-950/20',
    items: [
      {
        icon: BarChart3,
        title: 'Advanced Analytics',
        description: 'Comprehensive dashboards with customizable KPIs and performance metrics.',
        badge: 'Analytics'
      },
      {
        icon: Globe,
        title: 'Multi-Site Management',
        description: 'Centralized control and monitoring of multiple buildings from a single platform.',
        badge: 'Scalable'
      },
      {
        icon: Smartphone,
        title: 'Mobile Access',
        description: 'Full functionality on mobile devices with responsive design and native apps.',
        badge: 'Mobile'
      }
    ]
  }
]

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      delayChildren: 0.1,
      staggerChildren: 0.1
    }
  }
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5
    }
  }
}

export function FeaturesSection() {
  return (
    <section className="py-24 bg-white dark:bg-slate-950">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <Badge variant="outline" className="mb-4">
            Features & Capabilities
          </Badge>
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mb-4">
            Comprehensive Smart Building Platform
          </h2>
          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            Everything you need to transform your building into an intelligent, 
            efficient, and secure environment powered by cutting-edge AI technology.
          </p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-8"
        >
          {features.map((category, categoryIndex) => (
            <motion.div
              key={category.category}
              variants={itemVariants}
              className={`p-8 rounded-2xl ${category.bgColor} border border-slate-200 dark:border-slate-800`}
            >
              {/* Category Header */}
              <div className="flex items-center space-x-3 mb-6">
                <div className={`p-3 rounded-lg bg-gradient-to-r ${category.color} text-white`}>
                  <category.icon className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-slate-900 dark:text-white">
                    {category.category}
                  </h3>
                </div>
              </div>

              {/* Features List */}
              <div className="space-y-4">
                {category.items.map((item, itemIndex) => (
                  <motion.div
                    key={item.title}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ 
                      duration: 0.5, 
                      delay: categoryIndex * 0.1 + itemIndex * 0.05 
                    }}
                    className="flex items-start space-x-3 p-4 rounded-lg bg-white/50 dark:bg-slate-800/50 hover:bg-white/80 dark:hover:bg-slate-800/80 transition-colors duration-200"
                  >
                    <div className="flex-shrink-0">
                      <div className="p-2 rounded-md bg-gradient-to-r from-slate-100 to-slate-200 dark:from-slate-700 dark:to-slate-600">
                        <item.icon className="h-4 w-4 text-slate-700 dark:text-slate-300" />
                      </div>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <h4 className="font-medium text-slate-900 dark:text-white">
                          {item.title}
                        </h4>
                        <Badge variant="secondary" className="text-xs">
                          {item.badge}
                        </Badge>
                      </div>
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        {item.description}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="text-center mt-16"
        >
          <div className="inline-flex items-center space-x-2 px-6 py-3 rounded-full bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950/20 dark:to-purple-950/20 border border-blue-200 dark:border-blue-800">
            <Settings className="h-5 w-5 text-blue-600" />
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Fully customizable and scalable to your needs
            </span>
          </div>
        </motion.div>
      </div>
    </section>
  )
}



