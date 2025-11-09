import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  Building2,
  LayoutDashboard,
  Zap,
  Thermometer,
  Shield,
  Bell,
  Users,
  Settings,
  Search,
  Calculator,
  Calendar,
  CreditCard,
  Smile,
  User,
  FileText,
  Lightbulb,
  Activity,
  TrendingUp,
  BarChart3,
  AlertTriangle,
} from 'lucide-react'

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from '@/components/ui/command'

interface CommandPaletteProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const commands = [
  // Navigation
  {
    id: 'dashboard',
    title: 'Dashboard',
    description: 'Go to main dashboard',
    icon: LayoutDashboard,
    group: 'Navigation',
    shortcut: ['g', 'd'],
    action: () => console.log('Navigate to dashboard')
  },
  {
    id: 'devices',
    title: 'Devices',
    description: 'Manage IoT devices',
    icon: Thermometer,
    group: 'Navigation',
    shortcut: ['g', 'e'],
    action: () => console.log('Navigate to devices')
  },
  {
    id: 'energy',
    title: 'Energy Management',
    description: 'View energy consumption',
    icon: Zap,
    group: 'Navigation',
    shortcut: ['g', 'n'],
    action: () => console.log('Navigate to energy')
  },
  {
    id: 'security',
    title: 'Security',
    description: 'Access control and monitoring',
    icon: Shield,
    group: 'Navigation',
    shortcut: ['g', 's'],
    action: () => console.log('Navigate to security')
  },
  {
    id: 'alerts',
    title: 'Alerts',
    description: 'View system alerts',
    icon: Bell,
    group: 'Navigation',
    shortcut: ['g', 'a'],
    action: () => console.log('Navigate to alerts')
  },
  {
    id: 'users',
    title: 'Users',
    description: 'Manage users and permissions',
    icon: Users,
    group: 'Navigation',
    shortcut: ['g', 'u'],
    action: () => console.log('Navigate to users')
  },
  
  // Quick Actions
  {
    id: 'add-device',
    title: 'Add New Device',
    description: 'Register a new IoT device',
    icon: Thermometer,
    group: 'Quick Actions',
    shortcut: ['n', 'd'],
    action: () => console.log('Add new device')
  },
  {
    id: 'create-alert',
    title: 'Create Alert Rule',
    description: 'Set up a new alert rule',
    icon: AlertTriangle,
    group: 'Quick Actions',
    shortcut: ['n', 'a'],
    action: () => console.log('Create alert')
  },
  {
    id: 'energy-report',
    title: 'Generate Energy Report',
    description: 'Create energy consumption report',
    icon: BarChart3,
    group: 'Quick Actions',
    shortcut: ['n', 'r'],
    action: () => console.log('Generate report')
  },
  {
    id: 'system-health',
    title: 'Check System Health',
    description: 'Run system diagnostics',
    icon: Activity,
    group: 'Quick Actions',
    shortcut: ['s', 'h'],
    action: () => console.log('Check system health')
  },
  
  // Tools
  {
    id: 'calculator',
    title: 'Calculator',
    description: 'Open calculator',
    icon: Calculator,
    group: 'Tools',
    action: () => console.log('Open calculator')
  },
  {
    id: 'calendar',
    title: 'Calendar',
    description: 'View calendar',
    icon: Calendar,
    group: 'Tools',
    action: () => console.log('Open calendar')
  },
  
  // Settings
  {
    id: 'settings',
    title: 'Settings',
    description: 'System settings',
    icon: Settings,
    group: 'Settings',
    shortcut: ['g', 'comma'],
    action: () => console.log('Navigate to settings')
  },
  {
    id: 'profile',
    title: 'Profile',
    description: 'User profile settings',
    icon: User,
    group: 'Settings',
    action: () => console.log('Open profile')
  },
  
  // Smart Suggestions
  {
    id: 'optimize-energy',
    title: 'Optimize Energy Usage',
    description: 'AI-powered energy optimization',
    icon: Lightbulb,
    group: 'AI Suggestions',
    action: () => console.log('Optimize energy')
  },
  {
    id: 'maintenance-schedule',
    title: 'Schedule Maintenance',
    description: 'AI-recommended maintenance tasks',
    icon: FileText,
    group: 'AI Suggestions',
    action: () => console.log('Schedule maintenance')
  },
]

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  const [search, setSearch] = useState('')

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        onOpenChange(!open)
      }
    }

    document.addEventListener('keydown', down)
    return () => document.removeEventListener('keydown', down)
  }, [open, onOpenChange])

  const runCommand = (command: typeof commands[0]) => {
    onOpenChange(false)
    command.action()
  }

  const groupedCommands = commands.reduce((acc, command) => {
    if (!acc[command.group]) {
      acc[command.group] = []
    }
    acc[command.group].push(command)
    return acc
  }, {} as Record<string, typeof commands>)

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.2 }}
      >
        <CommandInput 
          placeholder="Type a command or search..." 
          value={search}
          onValueChange={setSearch}
        />
        <CommandList>
          <CommandEmpty>
            <div className="flex flex-col items-center justify-center py-6 text-center">
              <Search className="h-8 w-8 text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground">No results found.</p>
              <p className="text-xs text-muted-foreground mt-1">
                Try searching for devices, energy, or alerts
              </p>
            </div>
          </CommandEmpty>
          
          {Object.entries(groupedCommands).map(([group, groupCommands], index) => (
            <div key={group}>
              <CommandGroup heading={group}>
                {groupCommands.map((command) => (
                  <CommandItem
                    key={command.id}
                    value={`${command.title} ${command.description}`}
                    onSelect={() => runCommand(command)}
                    className="flex items-center space-x-3 px-3 py-2"
                  >
                    <motion.div
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.95 }}
                      className="h-8 w-8 rounded-md bg-muted flex items-center justify-center"
                    >
                      <command.icon className="h-4 w-4" />
                    </motion.div>
                    <div className="flex-1">
                      <div className="font-medium text-sm">{command.title}</div>
                      <div className="text-xs text-muted-foreground">
                        {command.description}
                      </div>
                    </div>
                    {command.shortcut && (
                      <div className="flex space-x-1">
                        {command.shortcut.map((key, i) => (
                          <CommandShortcut key={i}>
                            {key === 'comma' ? ',' : key.toUpperCase()}
                          </CommandShortcut>
                        ))}
                      </div>
                    )}
                  </CommandItem>
                ))}
              </CommandGroup>
              {index < Object.entries(groupedCommands).length - 1 && (
                <CommandSeparator />
              )}
            </div>
          ))}
          
          {/* Recent Items */}
          {search === '' && (
            <>
              <CommandSeparator />
              <CommandGroup heading="Recent">
                <CommandItem className="flex items-center space-x-3 px-3 py-2">
                  <div className="h-8 w-8 rounded-md bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
                    <TrendingUp className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div className="flex-1">
                    <div className="font-medium text-sm">Energy Report - October</div>
                    <div className="text-xs text-muted-foreground">
                      Generated 2 hours ago
                    </div>
                  </div>
                </CommandItem>
                <CommandItem className="flex items-center space-x-3 px-3 py-2">
                  <div className="h-8 w-8 rounded-md bg-green-100 dark:bg-green-900 flex items-center justify-center">
                    <Thermometer className="h-4 w-4 text-green-600 dark:text-green-400" />
                  </div>
                  <div className="flex-1">
                    <div className="font-medium text-sm">HVAC System Check</div>
                    <div className="text-xs text-muted-foreground">
                      Completed yesterday
                    </div>
                  </div>
                </CommandItem>
              </CommandGroup>
            </>
          )}
        </CommandList>
      </motion.div>
    </CommandDialog>
  )
}



