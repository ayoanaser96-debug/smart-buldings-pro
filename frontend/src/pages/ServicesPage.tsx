import { motion } from 'framer-motion'
import { 
  Zap, Shield, BarChart3, Users, Building2, 
  CheckCircle, ArrowRight, Star, Target
} from 'lucide-react'
import { Link } from 'react-router-dom'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

const services = [
  {
    id: 'energy',
    icon: Zap,
    title: 'Energy Management',
    description: 'Optimize your building\'s energy consumption with AI-powered monitoring and automation.',
    color: 'from-yellow-500 to-orange-600',
    bgColor: 'bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-950/20 dark:to-orange-950/20',
    features: [
      'Real-time energy monitoring across all systems',
      'AI-powered load prediction and optimization',
      'Automated HVAC and lighting controls',
      'Peak demand management and load shifting',
      'Renewable energy integration and tracking',
      'Carbon footprint monitoring and reporting'
    ],
    benefits: [
      'Up to 30% reduction in energy costs',
      'Improved system efficiency and lifespan',
      'Enhanced occupant comfort',
      'Compliance with sustainability standards'
    ],
    pricing: 'Starting at $2,000/month'
  },
  {
    id: 'security',
    icon: Shield,
    title: 'Security & Access Control',
    description: 'Advanced security systems with intelligent access management and real-time monitoring.',
    color: 'from-red-500 to-pink-600',
    bgColor: 'bg-gradient-to-br from-red-50 to-pink-50 dark:from-red-950/20 dark:to-pink-950/20',
    features: [
      'Biometric access control systems',
      'Video surveillance with AI analytics',
      'Visitor management and tracking',
      'Emergency response automation',
      'Integration with existing security systems',
      'Mobile access and remote monitoring'
    ],
    benefits: [
      '99.9% system uptime and reliability',
      'Reduced security incidents by 70%',
      'Streamlined visitor processes',
      'Complete audit trail and reporting'
    ],
    pricing: 'Starting at $1,500/month'
  },
  {
    id: 'analytics',
    icon: BarChart3,
    title: 'Analytics & Insights',
    description: 'Comprehensive analytics platform with predictive insights and custom reporting.',
    color: 'from-blue-500 to-cyan-600',
    bgColor: 'bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950/20 dark:to-cyan-950/20',
    features: [
      'Predictive maintenance algorithms',
      'Custom dashboards and KPI tracking',
      'Automated report generation',
      'Usage pattern analysis and optimization',
      'Benchmarking against industry standards',
      'API integration for third-party tools'
    ],
    benefits: [
      'ROI visible within 6 months',
      'Prevent 89% of critical failures',
      'Data-driven decision making',
      'Improved operational efficiency'
    ],
    pricing: 'Starting at $1,200/month'
  },
  {
    id: 'users',
    icon: Users,
    title: 'Tenant Management',
    description: 'Streamlined tenant services with digital portals and automated workflows.',
    color: 'from-green-500 to-emerald-600',
    bgColor: 'bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20',
    features: [
      'Self-service tenant portals',
      'Digital maintenance request system',
      'Automated billing and payment processing',
      'Communication and notification tools',
      'Space booking and resource management',
      'Satisfaction surveys and feedback'
    ],
    benefits: [
      '50% reduction in administrative overhead',
      'Improved tenant satisfaction scores',
      'Faster resolution of maintenance issues',
      'Enhanced communication and transparency'
    ],
    pricing: 'Starting at $800/month'
  }
]

export default function ServicesPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="py-24 bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-950 dark:to-blue-950">
        <div className="container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Badge variant="outline" className="mb-4">
              Our Services
            </Badge>
            <h1 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white mb-6">
              Complete Smart Building Solutions
            </h1>
            <p className="text-xl text-slate-600 dark:text-slate-400 max-w-3xl mx-auto">
              Transform your building with our comprehensive suite of AI-powered 
              services designed to optimize efficiency, enhance security, and improve occupant experience.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <div className="space-y-24">
            {services.map((service, index) => (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                id={service.id}
                className="scroll-mt-24"
              >
                <div className={`rounded-3xl p-8 md:p-12 ${service.bgColor}`}>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                    <div className={index % 2 === 1 ? 'lg:order-2' : ''}>
                      <div className={`inline-flex p-4 rounded-2xl bg-gradient-to-r ${service.color} text-white mb-6`}>
                        <service.icon className="h-8 w-8" />
                      </div>
                      
                      <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mb-4">
                        {service.title}
                      </h2>
                      
                      <p className="text-lg text-slate-600 dark:text-slate-400 mb-8">
                        {service.description}
                      </p>

                      <div className="space-y-6">
                        <div>
                          <h3 className="font-semibold text-slate-900 dark:text-white mb-3">
                            Key Benefits:
                          </h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                            {service.benefits.map((benefit) => (
                              <div key={benefit} className="flex items-center space-x-2">
                                <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                                <span className="text-sm text-slate-600 dark:text-slate-400">{benefit}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-6 border-t border-slate-200 dark:border-slate-700">
                          <div>
                            <div className="text-sm text-slate-500 dark:text-slate-400">Starting at</div>
                            <div className="text-2xl font-bold text-slate-900 dark:text-white">
                              {service.pricing}
                            </div>
                          </div>
                          <Button asChild className={`bg-gradient-to-r ${service.color} text-white hover:opacity-90`}>
                            <Link to="/contact">
                              Get Started
                              <ArrowRight className="h-4 w-4 ml-2" />
                            </Link>
                          </Button>
                        </div>
                      </div>
                    </div>

                    <div className={index % 2 === 1 ? 'lg:order-1' : ''}>
                      <Card className="bg-white dark:bg-slate-800 shadow-xl border-0">
                        <CardHeader>
                          <CardTitle className="flex items-center space-x-2">
                            <Target className="h-5 w-5 text-blue-600" />
                            <span>Features Included</span>
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-3">
                            {service.features.map((feature) => (
                              <div key={feature} className="flex items-start space-x-3">
                                <Star className="h-4 w-4 text-yellow-500 flex-shrink-0 mt-0.5" />
                                <span className="text-sm text-slate-600 dark:text-slate-400">{feature}</span>
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <Building2 className="h-16 w-16 mx-auto mb-6 text-blue-200" />
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Ready to Transform Your Building?
            </h2>
            <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
              Let's discuss how our smart building solutions can optimize your property's 
              performance and reduce operational costs.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                asChild
                size="lg"
                className="bg-white text-blue-600 hover:bg-blue-50"
              >
                <Link to="/contact">
                  Schedule Consultation
                  <ArrowRight className="h-5 w-5 ml-2" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="border-white text-white hover:bg-white/10"
              >
                <Link to="/dashboard">
                  View Live Demo
                </Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  )
}



