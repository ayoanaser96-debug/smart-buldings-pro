import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Bot, Mic, Send, Sparkles, Brain, Lightbulb, 
  Zap, Building2, TrendingUp, AlertTriangle
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

interface Message {
  id: string
  type: 'user' | 'ai'
  content: string
  timestamp: Date
  suggestions?: string[]
}

const aiResponses = {
  'energy': 'Based on current patterns, I recommend reducing HVAC load by 15% during off-peak hours. This could save $847 monthly.',
  'security': 'All security systems are optimal. I detected unusual patterns at entrance B - would you like me to investigate?',
  'maintenance': 'Predictive analysis shows elevator #2 needs attention in 7 days. Shall I schedule maintenance?',
  'optimization': 'I found 3 optimization opportunities: lighting automation, HVAC scheduling, and server room cooling.',
  'default': 'I\'m ARIA, your AI building assistant. I can help optimize energy, predict maintenance, enhance security, and automate systems.'
}

export function AIAssistant() {
  const [isOpen, setIsOpen] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'ai',
      content: 'Hello! I\'m ARIA, your AI building assistant. How can I help optimize your building today?',
      timestamp: new Date(),
      suggestions: ['Energy optimization', 'Security status', 'Predictive maintenance', 'Smart automation']
    }
  ])
  const [inputValue, setInputValue] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSendMessage = (content: string) => {
    if (!content.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInputValue('')

    // Simulate AI response
    setTimeout(() => {
      const keyword = content.toLowerCase()
      let response = aiResponses.default
      
      if (keyword.includes('energy') || keyword.includes('power')) response = aiResponses.energy
      else if (keyword.includes('security') || keyword.includes('access')) response = aiResponses.security
      else if (keyword.includes('maintenance') || keyword.includes('repair')) response = aiResponses.maintenance
      else if (keyword.includes('optimize') || keyword.includes('improve')) response = aiResponses.optimization

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: response,
        timestamp: new Date(),
        suggestions: ['Tell me more', 'Show analytics', 'Create automation rule', 'Schedule task']
      }

      setMessages(prev => [...prev, aiMessage])
    }, 1000)
  }

  const startListening = () => {
    setIsListening(true)
    // Simulate voice recognition
    setTimeout(() => {
      setIsListening(false)
      setInputValue('Show me energy optimization opportunities')
    }, 3000)
  }

  return (
    <>
      {/* AI Assistant Trigger */}
      <motion.div
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <Button
          onClick={() => setIsOpen(true)}
          className="relative bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white shadow-lg"
        >
          <Brain className="h-4 w-4 mr-2" />
          Ask ARIA
          <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full animate-pulse" />
        </Button>
      </motion.div>

      {/* AI Assistant Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setIsOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-2xl h-[600px] bg-gradient-to-br from-slate-900/95 to-purple-900/95 backdrop-blur-xl rounded-3xl border border-white/20 overflow-hidden shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="p-6 border-b border-white/10 bg-gradient-to-r from-purple-600/20 to-pink-600/20">
                <div className="flex items-center space-x-4">
                  <div className="relative">
                    <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                      <Bot className="h-6 w-6 text-white" />
                    </div>
                    <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-slate-900 animate-pulse" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">ARIA</h3>
                    <p className="text-purple-200 text-sm flex items-center space-x-1">
                      <Sparkles className="h-3 w-3" />
                      <span>AI Building Intelligence</span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 p-6 overflow-y-auto space-y-4 h-[400px]">
                {messages.map((message) => (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[80%] ${message.type === 'user' ? 'bg-purple-600' : 'bg-slate-800/80'} rounded-2xl p-4`}>
                      <p className="text-white text-sm">{message.content}</p>
                      {message.suggestions && (
                        <div className="flex flex-wrap gap-2 mt-3">
                          {message.suggestions.map((suggestion) => (
                            <button
                              key={suggestion}
                              onClick={() => handleSendMessage(suggestion)}
                              className="text-xs bg-white/10 hover:bg-white/20 rounded-full px-3 py-1 text-purple-200 transition-colors"
                            >
                              {suggestion}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="p-6 border-t border-white/10">
                <div className="flex space-x-3">
                  <div className="flex-1 relative">
                    <input
                      type="text"
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSendMessage(inputValue)}
                      placeholder="Ask ARIA anything about your building..."
                      className="w-full bg-white/10 border border-white/20 rounded-2xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-purple-400"
                    />
                  </div>
                  <Button
                    onClick={startListening}
                    variant="outline"
                    className={`border-white/20 hover:bg-white/10 ${isListening ? 'animate-pulse bg-red-500/20' : ''}`}
                  >
                    <Mic className="h-4 w-4" />
                  </Button>
                  <Button
                    onClick={() => handleSendMessage(inputValue)}
                    className="bg-purple-600 hover:bg-purple-700"
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}



