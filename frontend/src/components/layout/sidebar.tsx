import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Building2,
  LayoutDashboard,
  Zap,
  Thermometer,
  Shield,
  Bell,
  Users,
  Settings,
  ChevronLeft,
  ChevronRight,
  Search,
  LogOut,
  User,
  HelpCircle,
  Command
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'

const navigation = [
  {
    name: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
    current: true,
    badge: null,
  },
  {
    name: 'Devices',
    href: '/devices',
    icon: Thermometer,
    current: false,
    badge: { value: '147', variant: 'secondary' as const },
  },
  {
    name: 'Energy',
    href: '/energy',
    icon: Zap,
    current: false,
    badge: null,
  },
  {
    name: 'Security',
    href: '/security',
    icon: Shield,
    current: false,
    badge: { value: '3', variant: 'destructive' as const },
  },
  {
    name: 'Alerts',
    href: '/alerts',
    icon: Bell,
    current: false,
    badge: { value: '12', variant: 'default' as const },
  },
  {
    name: 'Users',
    href: '/users',
    icon: Users,
    current: false,
    badge: null,
  },
]

const secondaryNavigation = [
  {
    name: 'Settings',
    href: '/settings',
    icon: Settings,
  },
  {
    name: 'Help',
    href: '/help',
    icon: HelpCircle,
  },
]

interface SidebarProps {
  collapsed: boolean
  onToggle: (collapsed: boolean) => void
  onCommandOpen: () => void
}

export function Sidebar({ collapsed, onToggle, onCommandOpen }: SidebarProps) {
  const [hoveredItem, setHoveredItem] = useState<string | null>(null)

  return (
    <motion.div
      initial={false}
      animate={{ 
        width: collapsed ? 80 : 280,
        transition: { duration: 0.3, ease: 'easeInOut' }
      }}
      className="relative flex h-screen flex-col border-r bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60"
    >
      {/* Header */}
      <div className="flex h-16 items-center justify-between px-4 border-b">
        <AnimatePresence mode="wait">
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="flex items-center space-x-2"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                <Building2 className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-sm font-semibold">Smart Building</h1>
                <p className="text-xs text-muted-foreground">Management</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onToggle(!collapsed)}
          className="h-8 w-8 p-0"
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </Button>
      </div>

      {/* Command Palette Trigger */}
      <div className="p-4">
        <Button
          variant="outline"
          size="sm"
          onClick={onCommandOpen}
          className={cn(
            "w-full justify-between text-sm font-normal",
            collapsed && "px-2"
          )}
        >
          <div className="flex items-center space-x-2">
            <Search className="h-4 w-4" />
            {!collapsed && <span>Search...</span>}
          </div>
          {!collapsed && (
            <div className="flex items-center space-x-1">
              <kbd className="pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
                <Command className="h-3 w-3" />
                K
              </kbd>
            </div>
          )}
        </Button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-2 px-4">
        <div className="space-y-1">
          {navigation.map((item) => (
            <motion.div
              key={item.name}
              onHoverStart={() => setHoveredItem(item.name)}
              onHoverEnd={() => setHoveredItem(null)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Button
                variant={item.current ? "secondary" : "ghost"}
                size="sm"
                className={cn(
                  "w-full justify-start h-10",
                  collapsed ? "px-2" : "px-3",
                  item.current && "bg-secondary text-secondary-foreground"
                )}
              >
                <item.icon className={cn("h-4 w-4", !collapsed && "mr-3")} />
                <AnimatePresence>
                  {!collapsed && (
                    <motion.div
                      initial={{ opacity: 0, width: 0 }}
                      animate={{ opacity: 1, width: "auto" }}
                      exit={{ opacity: 0, width: 0 }}
                      transition={{ duration: 0.2 }}
                      className="flex items-center justify-between w-full"
                    >
                      <span className="text-sm font-medium">{item.name}</span>
                      {item.badge && (
                        <Badge variant={item.badge.variant} className="text-xs">
                          {item.badge.value}
                        </Badge>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </Button>
              
              {/* Tooltip for collapsed state */}
              <AnimatePresence>
                {collapsed && hoveredItem === item.name && (
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="absolute left-20 z-50 rounded-md border bg-popover px-3 py-2 text-sm text-popover-foreground shadow-md"
                    style={{ top: `${navigation.indexOf(item) * 44 + 120}px` }}
                  >
                    {item.name}
                    {item.badge && (
                      <Badge variant={item.badge.variant} className="ml-2 text-xs">
                        {item.badge.value}
                      </Badge>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>

        <Separator className="my-4" />

        {/* Secondary Navigation */}
        <div className="space-y-1">
          {secondaryNavigation.map((item) => (
            <motion.div
              key={item.name}
              onHoverStart={() => setHoveredItem(item.name)}
              onHoverEnd={() => setHoveredItem(null)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Button
                variant="ghost"
                size="sm"
                className={cn(
                  "w-full justify-start h-10",
                  collapsed ? "px-2" : "px-3"
                )}
              >
                <item.icon className={cn("h-4 w-4", !collapsed && "mr-3")} />
                <AnimatePresence>
                  {!collapsed && (
                    <motion.span
                      initial={{ opacity: 0, width: 0 }}
                      animate={{ opacity: 1, width: "auto" }}
                      exit={{ opacity: 0, width: 0 }}
                      transition={{ duration: 0.2 }}
                      className="text-sm font-medium"
                    >
                      {item.name}
                    </motion.span>
                  )}
                </AnimatePresence>
              </Button>
              
              {/* Tooltip for collapsed state */}
              <AnimatePresence>
                {collapsed && hoveredItem === item.name && (
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="absolute left-20 z-50 rounded-md border bg-popover px-3 py-2 text-sm text-popover-foreground shadow-md"
                    style={{ top: `${(navigation.length + secondaryNavigation.indexOf(item)) * 44 + 160}px` }}
                  >
                    {item.name}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </nav>

      {/* User Profile */}
      <div className="border-t p-4">
        <motion.div
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <Button
            variant="ghost"
            size="sm"
            className={cn(
              "w-full justify-start h-12",
              collapsed ? "px-2" : "px-3"
            )}
          >
            <div className="h-8 w-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center text-white text-sm font-medium">
              <User className="h-4 w-4" />
            </div>
            <AnimatePresence>
              {!collapsed && (
                <motion.div
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: "auto" }}
                  exit={{ opacity: 0, width: 0 }}
                  transition={{ duration: 0.2 }}
                  className="ml-3 flex flex-col items-start"
                >
                  <span className="text-sm font-medium">Admin User</span>
                  <span className="text-xs text-muted-foreground">Building Manager</span>
                </motion.div>
              )}
            </AnimatePresence>
          </Button>
        </motion.div>
        
        {!collapsed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="mt-2"
          >
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start text-muted-foreground hover:text-foreground"
            >
              <LogOut className="h-4 w-4 mr-3" />
              <span className="text-sm">Sign out</span>
            </Button>
          </motion.div>
        )}
      </div>
    </motion.div>
  )
}



