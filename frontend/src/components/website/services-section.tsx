import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { 
  Zap, Shield, BarChart3, Users, ArrowRight, 
  Building2, Gauge, TrendingUp, Lock
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

const services = [
  {
    icon: Zap,
    title: 'Energy Management',
    description: 'Optimize energy consumption with AI-powered monitoring and automated controls.',
    features: [
      'Real-time energy monitoring',
      'Automated HVAC optimization',
      'Smart lighting controls',
      'Peak demand management'
    ],
    savings: '30% Energy Reduction',
    color: 'from-yellow-500 to-orange-600',
    bgColor: 'bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-950/20 dark:to-orange-950/20'
  },
  {
    icon: Shield,
    title: 'Security & Access Control',
    description: 'Advanced security systems with intelligent access management and monitoring.',
    features: [
      'Biometric access control',
      'Video surveillance integration',
      'Visitor management system',
      'Threat detection alerts'
    ],
    savings: '99.9% Security Uptime',
    color: 'from-red-500 to-pink-600',
    bgColor: 'bg-gradient-to-br from-red-50 to-pink-50 dark:from-red-950/20 dark:to-pink-950/20'
  },
  {
    icon: BarChart3,
    title: 'Analytics & Insights',
    description: 'Comprehensive analytics platform with predictive insights and reporting.',
    features: [
      'Predictive maintenance',
      'Usage pattern analysis',
      'Custom dashboards',
      'Automated reporting'
    ],
    savings: 'ROI in 6 Months',
    color: 'from-blue-500 to-cyan-600',
    bgColor: 'bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950/20 dark:to-cyan-950/20'
  },
  {
    icon: Users,
    title: 'Tenant Management',
    description: 'Streamlined tenant services with digital portals and automated workflows.',
    features: [
      'Tenant service portals',
      'Maintenance requests',
      'Billing integration',
      'Communication tools'
    ],
    savings: '50% Admin Reduction',
    color: 'from-green-500 to-emerald-600',
    bgColor: 'bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20'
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

export function ServicesSection() {
  return (
    <section className="py-24 bg-slate-50 dark:bg-slate-900">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <Badge variant="outline" className="mb-4">
            Our Services
          </Badge>
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mb-4">
            Complete Smart Building Solutions
          </h2>
          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            From energy optimization to security management, we provide end-to-end 
            solutions for modern smart buildings.
          </p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-2 gap-8"
        >
          {services.map((service, index) => (
            <motion.div
              key={service.title}
              variants={itemVariants}
              whileHover={{ y: -5 }}
              transition={{ duration: 0.3 }}
            >
              <Card className={`h-full ${service.bgColor} border-0 shadow-lg hover:shadow-xl transition-all duration-300`}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className={`p-3 rounded-lg bg-gradient-to-r ${service.color} text-white`}>
                      <service.icon className="h-6 w-6" />
                    </div>
                    <Badge className={`bg-gradient-to-r ${service.color} text-white border-0`}>
                      {service.savings}
                    </Badge>
                  </div>
                  <CardTitle className="text-xl text-slate-900 dark:text-white">
                    {service.title}
                  </CardTitle>
                  <CardDescription className="text-slate-600 dark:text-slate-400">
                    {service.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 mb-6">
                    {service.features.map((feature) => (
                      <li key={feature} className="flex items-center space-x-2 text-sm text-slate-600 dark:text-slate-400">
                        <div className="w-1.5 h-1.5 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Button 
                    asChild
                    variant="outline" 
                    className="w-full group hover:bg-white/80 dark:hover:bg-slate-800/80"
                  >
                    <Link to="/services">
                      Learn More
                      <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        {/* Integration Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-20 text-center"
        >
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-lg border border-slate-200 dark:border-slate-700">
            <Building2 className="h-12 w-12 text-blue-600 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
              Seamless Integration
            </h3>
            <p className="text-slate-600 dark:text-slate-400 mb-6 max-w-2xl mx-auto">
              Our platform integrates with existing building systems and IoT devices, 
              providing a unified management experience without expensive retrofitting.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              {[
                { icon: Gauge, label: 'BACnet' },
                { icon: TrendingUp, label: 'Modbus' },
                { icon: Lock, label: 'MQTT' },
                { icon: BarChart3, label: 'HTTP/REST' }
              ].map((protocol) => (
                <div key={protocol.label} className="flex items-center space-x-2 px-3 py-1 bg-slate-100 dark:bg-slate-700 rounded-full text-sm">
                  <protocol.icon className="h-4 w-4 text-slate-600 dark:text-slate-400" />
                  <span className="text-slate-700 dark:text-slate-300">{protocol.label}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}



