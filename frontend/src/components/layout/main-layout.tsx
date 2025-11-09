import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Moon, Sun, Wifi, WifiOff, AlertTriangle } from 'lucide-react'
import { Sidebar } from './sidebar'
import { CommandPalette } from './command-palette'
import { NotificationCenter } from './notification-center'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Toaster } from 'sonner'

interface MainLayoutProps {
  children: React.ReactNode
}

export function MainLayout({ children }: MainLayoutProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [commandOpen, setCommandOpen] = useState(false)
  const [isDarkMode, setIsDarkMode] = useState(false)
  const [isOnline, setIsOnline] = useState(navigator.onLine)
  const [systemStatus, setSystemStatus] = useState<'online' | 'warning' | 'error'>('online')

  // Handle keyboard shortcuts
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setCommandOpen(true)
      }
      if (e.key === 'b' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setSidebarCollapsed(!sidebarCollapsed)
      }
    }

    document.addEventListener('keydown', down)
    return () => document.removeEventListener('keydown', down)
  }, [sidebarCollapsed])

  // Monitor online status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  // Theme toggle
  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode)
    document.documentElement.classList.toggle('dark')
  }

  // Simulate system status updates
  useEffect(() => {
    const interval = setInterval(() => {
      const statuses: Array<'online' | 'warning' | 'error'> = ['online', 'online', 'online', 'warning', 'online']
      const randomStatus = statuses[Math.floor(Math.random() * statuses.length)]
      setSystemStatus(randomStatus)
    }, 30000) // Update every 30 seconds

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="min-h-screen bg-background font-sans antialiased">
      <div className="flex h-screen overflow-hidden">
        {/* Sidebar */}
        <Sidebar 
          collapsed={sidebarCollapsed}
          onToggle={setSidebarCollapsed}
          onCommandOpen={() => setCommandOpen(true)}
        />

        {/* Main Content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Top Bar */}
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="h-16 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 flex items-center justify-between px-6"
          >
            <div className="flex items-center space-x-4">
              {/* Breadcrumb could go here */}
              <div className="hidden md:flex items-center space-x-2">
                <Badge 
                  variant={systemStatus === 'online' ? 'default' : systemStatus === 'warning' ? 'secondary' : 'destructive'}
                  className="gap-1"
                >
                  {systemStatus === 'online' && <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />}
                  {systemStatus === 'warning' && <AlertTriangle className="h-3 w-3" />}
                  {systemStatus === 'error' && <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />}
                  {systemStatus === 'online' ? 'All Systems Operational' : 
                   systemStatus === 'warning' ? 'System Warning' : 'System Error'}
                </Badge>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              {/* Connection Status */}
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0"
                  title={isOnline ? 'Connected' : 'Disconnected'}
                >
                  {isOnline ? (
                    <Wifi className="h-4 w-4 text-green-600" />
                  ) : (
                    <WifiOff className="h-4 w-4 text-red-600" />
                  )}
                </Button>
              </motion.div>

              {/* Notifications */}
              <NotificationCenter />

              {/* Theme Toggle */}
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={toggleTheme}
                  className="h-8 w-8 p-0"
                >
                  <AnimatePresence mode="wait">
                    {isDarkMode ? (
                      <motion.div
                        key="sun"
                        initial={{ rotate: -180, opacity: 0 }}
                        animate={{ rotate: 0, opacity: 1 }}
                        exit={{ rotate: 180, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <Sun className="h-4 w-4" />
                      </motion.div>
                    ) : (
                      <motion.div
                        key="moon"
                        initial={{ rotate: 180, opacity: 0 }}
                        animate={{ rotate: 0, opacity: 1 }}
                        exit={{ rotate: -180, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <Moon className="h-4 w-4" />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </Button>
              </motion.div>

              {/* Quick Actions could go here */}
              <div className="hidden lg:flex items-center space-x-2">
                <kbd className="pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
                  ⌘K
                </kbd>
                <span className="text-xs text-muted-foreground">for commands</span>
              </div>
            </div>
          </motion.div>

          {/* Page Content */}
          <main className="flex-1 overflow-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.1 }}
              className="h-full"
            >
              {children}
            </motion.div>
          </main>
        </div>
      </div>

      {/* Command Palette */}
      <CommandPalette 
        open={commandOpen}
        onOpenChange={setCommandOpen}
      />

      {/* Toast Notifications */}
      <Toaster
        position="top-right"
        expand={true}
        richColors
        closeButton
        toastOptions={{
          duration: 4000,
          style: {
            background: 'hsl(var(--background))',
            border: '1px solid hsl(var(--border))',
            color: 'hsl(var(--foreground))',
          },
        }}
      />

      {/* Connection Status Overlay */}
      <AnimatePresence>
        {!isOnline && (
          <motion.div
            initial={{ opacity: 0, y: -100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -100 }}
            className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50"
          >
            <div className="bg-destructive text-destructive-foreground px-4 py-2 rounded-lg shadow-lg flex items-center space-x-2">
              <WifiOff className="h-4 w-4" />
              <span className="text-sm font-medium">Connection lost</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* System Status Notifications */}
      <AnimatePresence>
        {systemStatus === 'error' && (
          <motion.div
            initial={{ opacity: 0, x: 300 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 300 }}
            className="fixed top-20 right-4 z-50"
          >
            <div className="bg-destructive text-destructive-foreground px-4 py-3 rounded-lg shadow-lg max-w-sm">
              <div className="flex items-center space-x-2">
                <AlertTriangle className="h-4 w-4" />
                <div>
                  <div className="font-medium text-sm">System Alert</div>
                  <div className="text-xs opacity-90">Critical system error detected</div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
