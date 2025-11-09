import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Building2, Menu, X, ChevronDown, 
  Zap, Shield, BarChart3, Users, 
  Phone, Mail, ArrowRight
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ThemeToggle } from '@/components/ui/theme-toggle'
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from '@/components/ui/navigation-menu'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'

const services = [
  {
    title: 'Energy Management',
    description: 'AI-powered energy optimization and monitoring',
    icon: Zap,
    href: '/services#energy',
    color: 'text-yellow-500'
  },
  {
    title: 'Security & Access',
    description: 'Advanced security systems and access control',
    icon: Shield,
    href: '/services#security',
    color: 'text-red-500'
  },
  {
    title: 'Analytics & Insights',
    description: 'Predictive analytics and smart reporting',
    icon: BarChart3,
    href: '/services#analytics',
    color: 'text-blue-500'
  },
  {
    title: 'User Management',
    description: 'Comprehensive user and tenant management',
    icon: Users,
    href: '/services#users',
    color: 'text-green-500'
  }
]

export function WebsiteHeader() {
  const [isOpen, setIsOpen] = useState(false)
  const location = useLocation()

  const isActive = (path: string) => {
    return location.pathname === path
  }

  return (
    <header className="sticky top-0 z-50 w-full glass border-b border-border/50 shadow-lg shadow-black/5">
      <div className="container flex h-16 items-center">
        {/* Logo */}
        <Link to="/" className="flex items-center space-x-2">
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-r from-blue-600 to-purple-600"
          >
            <Building2 className="h-6 w-6 text-white" />
          </motion.div>
          <div className="hidden font-bold sm:inline-block">
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Smart Building
            </span>
            <Badge variant="secondary" className="ml-2 text-xs">
              AI-Powered
            </Badge>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <div className="flex flex-1 items-center justify-between space-x-2 md:justify-end">
          <div className="w-full flex-1 md:w-auto md:flex-none">
            <NavigationMenu className="hidden md:flex">
              <NavigationMenuList>
                <NavigationMenuItem>
                  <Link to="/">
                    <NavigationMenuLink 
                      className={`group inline-flex h-10 w-max items-center justify-center rounded-md bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground focus:outline-none disabled:pointer-events-none disabled:opacity-50 data-[active]:bg-accent/50 data-[state=open]:bg-accent/50 ${
                        isActive('/') ? 'bg-accent text-accent-foreground' : ''
                      }`}
                    >
                      Home
                    </NavigationMenuLink>
                  </Link>
                </NavigationMenuItem>

                <NavigationMenuItem>
                  <NavigationMenuTrigger 
                    className={isActive('/services') ? 'bg-accent text-accent-foreground' : ''}
                  >
                    Services
                  </NavigationMenuTrigger>
                  <NavigationMenuContent>
                    <div className="grid gap-3 p-6 md:w-[400px] lg:w-[500px]">
                      <div className="row-span-3">
                        <NavigationMenuLink asChild>
                          <Link
                            className="flex h-full w-full select-none flex-col justify-end rounded-md bg-gradient-to-b from-muted/50 to-muted p-6 no-underline outline-none focus:shadow-md"
                            to="/services"
                          >
                            <Building2 className="h-6 w-6" />
                            <div className="mb-2 mt-4 text-lg font-medium">
                              Smart Building Solutions
                            </div>
                            <p className="text-sm leading-tight text-muted-foreground">
                              Comprehensive AI-powered building management platform
                            </p>
                          </Link>
                        </NavigationMenuLink>
                      </div>
                      <div className="grid gap-1">
                        {services.map((service) => (
                          <NavigationMenuLink key={service.title} asChild>
                            <Link
                              to={service.href}
                              className="block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground"
                            >
                              <div className="flex items-center space-x-2">
                                <service.icon className={`h-4 w-4 ${service.color}`} />
                                <div className="text-sm font-medium leading-none">
                                  {service.title}
                                </div>
                              </div>
                              <p className="line-clamp-2 text-sm leading-snug text-muted-foreground">
                                {service.description}
                              </p>
                            </Link>
                          </NavigationMenuLink>
                        ))}
                      </div>
                    </div>
                  </NavigationMenuContent>
                </NavigationMenuItem>

                <NavigationMenuItem>
                  <Link to="/about">
                    <NavigationMenuLink 
                      className={`group inline-flex h-10 w-max items-center justify-center rounded-md bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground focus:outline-none disabled:pointer-events-none disabled:opacity-50 ${
                        isActive('/about') ? 'bg-accent text-accent-foreground' : ''
                      }`}
                    >
                      About
                    </NavigationMenuLink>
                  </Link>
                </NavigationMenuItem>

                <NavigationMenuItem>
                  <Link to="/contact">
                    <NavigationMenuLink 
                      className={`group inline-flex h-10 w-max items-center justify-center rounded-md bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground focus:outline-none disabled:pointer-events-none disabled:opacity-50 ${
                        isActive('/contact') ? 'bg-accent text-accent-foreground' : ''
                      }`}
                    >
                      Contact
                    </NavigationMenuLink>
                  </Link>
                </NavigationMenuItem>
              </NavigationMenuList>
            </NavigationMenu>
          </div>

          {/* CTA Buttons */}
          <div className="flex items-center space-x-2">
            <ThemeToggle />
            <Button variant="outline" asChild className="hidden sm:inline-flex glass-card border-border/50 hover:bg-card/80">
              <Link to="/contact">
                <Phone className="h-4 w-4 mr-2" />
                Get Quote
              </Link>
            </Button>
            <Button asChild className="btn-modern">
              <Link to="/dashboard">
                Dashboard
                <ArrowRight className="h-4 w-4 ml-2" />
              </Link>
            </Button>
          </div>

          {/* Mobile Menu */}
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                className="mr-2 px-0 text-base hover:bg-transparent focus-visible:bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 md:hidden"
              >
                <Menu className="h-6 w-6" />
                <span className="sr-only">Toggle menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="pl-1 pr-0">
              <div className="px-7">
                <Link
                  to="/"
                  className="flex items-center space-x-2"
                  onClick={() => setIsOpen(false)}
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-r from-blue-600 to-purple-600">
                    <Building2 className="h-5 w-5 text-white" />
                  </div>
                  <span className="font-bold">Smart Building</span>
                </Link>
              </div>
              <div className="my-4 h-[calc(100vh-8rem)] pb-10 pl-6">
                <div className="flex flex-col space-y-2">
                  <Link
                    to="/"
                    className={`flex items-center py-2 text-sm font-medium hover:text-primary ${
                      isActive('/') ? 'text-primary' : ''
                    }`}
                    onClick={() => setIsOpen(false)}
                  >
                    Home
                  </Link>
                  
                  <div className="py-2">
                    <div className="text-sm font-medium text-muted-foreground mb-2">Services</div>
                    {services.map((service) => (
                      <Link
                        key={service.title}
                        to={service.href}
                        className="flex items-center space-x-2 py-1 pl-4 text-sm hover:text-primary"
                        onClick={() => setIsOpen(false)}
                      >
                        <service.icon className={`h-4 w-4 ${service.color}`} />
                        <span>{service.title}</span>
                      </Link>
                    ))}
                  </div>

                  <Link
                    to="/about"
                    className={`flex items-center py-2 text-sm font-medium hover:text-primary ${
                      isActive('/about') ? 'text-primary' : ''
                    }`}
                    onClick={() => setIsOpen(false)}
                  >
                    About
                  </Link>

                  <Link
                    to="/contact"
                    className={`flex items-center py-2 text-sm font-medium hover:text-primary ${
                      isActive('/contact') ? 'text-primary' : ''
                    }`}
                    onClick={() => setIsOpen(false)}
                  >
                    Contact
                  </Link>

                  <div className="pt-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-muted-foreground">Theme</span>
                      <ThemeToggle />
                    </div>
                    <Button variant="outline" asChild className="w-full justify-start glass-card border-border/50">
                      <Link to="/contact" onClick={() => setIsOpen(false)}>
                        <Phone className="h-4 w-4 mr-2" />
                        Get Quote
                      </Link>
                    </Button>
                    <Button asChild className="w-full justify-start btn-modern">
                      <Link to="/dashboard" onClick={() => setIsOpen(false)}>
                        Dashboard
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
