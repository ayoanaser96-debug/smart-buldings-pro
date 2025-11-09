import { motion } from 'framer-motion'
import { Building2, Users, Zap, Award, TrendingUp, Globe } from 'lucide-react'

const stats = [
  {
    icon: Building2,
    value: '500+',
    label: 'Buildings Managed',
    description: 'Smart buildings optimized worldwide',
    color: 'text-blue-600'
  },
  {
    icon: Users,
    value: '100K+',
    label: 'Users Served',
    description: 'Tenants and facility managers',
    color: 'text-green-600'
  },
  {
    icon: Zap,
    value: '30%',
    label: 'Energy Savings',
    description: 'Average reduction in energy costs',
    color: 'text-yellow-600'
  },
  {
    icon: TrendingUp,
    value: '99.9%',
    label: 'System Uptime',
    description: 'Reliable 24/7 operations',
    color: 'text-purple-600'
  },
  {
    icon: Globe,
    value: '25+',
    label: 'Countries',
    description: 'Global presence and support',
    color: 'text-cyan-600'
  },
  {
    icon: Award,
    value: '15+',
    label: 'Awards Won',
    description: 'Industry recognition and certifications',
    color: 'text-orange-600'
  }
]

export function StatsSection() {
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
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mb-4">
            Trusted by Industry Leaders
          </h2>
          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            Join thousands of organizations worldwide who trust our platform to 
            manage their smart building operations.
          </p>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              whileHover={{ y: -5 }}
              className="text-center group"
            >
              <div className={`${stat.color} mb-4 transition-transform group-hover:scale-110`}>
                <stat.icon className="h-8 w-8 mx-auto" />
              </div>
              <div className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
                {stat.value}
              </div>
              <div className="font-medium text-slate-900 dark:text-white mb-1">
                {stat.label}
              </div>
              <div className="text-sm text-slate-600 dark:text-slate-400">
                {stat.description}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}



