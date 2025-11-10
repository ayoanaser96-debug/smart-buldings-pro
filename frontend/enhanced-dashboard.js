// Enhanced Interactive Building Control Dashboard
function createEnhancedBuildingDashboard() {
  return `
    <div class="min-h-screen relative overflow-hidden" style="
      min-height: 100vh; 
      background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 50%, #312e81 100%); 
      position: relative; 
      overflow: hidden;
    ">
      <!-- Animated Background Particles -->
      <div style="position: absolute; inset: 0; overflow: hidden;">
        <div style="
          position: absolute; 
          top: -10rem; 
          right: -10rem; 
          width: 20rem; 
          height: 20rem; 
          background: #a855f7; 
          border-radius: 50%; 
          filter: blur(40px); 
          opacity: 0.2; 
          animation: blob 7s infinite;
        "></div>
        <div style="
          position: absolute; 
          bottom: -10rem; 
          left: -10rem; 
          width: 20rem; 
          height: 20rem; 
          background: #eab308; 
          border-radius: 50%; 
          filter: blur(40px); 
          opacity: 0.2; 
          animation: blob 7s infinite;
          animation-delay: 2s;
        "></div>
        <div style="
          position: absolute; 
          top: 10rem; 
          left: 10rem; 
          width: 20rem; 
          height: 20rem; 
          background: #ec4899; 
          border-radius: 50%; 
          filter: blur(40px); 
          opacity: 0.2; 
          animation: blob 7s infinite;
          animation-delay: 4s;
        "></div>
      </div>

      <!-- Dashboard Header -->
      <header class="relative z-10 sticky top-0" style="
        position: relative; 
        z-index: 10; 
        background: rgba(255, 255, 255, 0.1); 
        backdrop-filter: blur(16px); 
        border-bottom: 1px solid rgba(255, 255, 255, 0.2); 
        position: sticky; 
        top: 0;
      ">
        <div class="max-w-7xl mx-auto px-6 py-4">
          <div class="flex items-center justify-between">
            <!-- Logo & Title -->
            <div class="flex items-center space-x-4">
              <div class="w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center cursor-pointer hover:scale-110 transition-all duration-300 shadow-lg hover:shadow-blue-500/50" onclick="showPage('home')">
                <span class="text-white text-xl font-bold animate-pulse">🏢</span>
              </div>
              <div>
                <h1 class="text-2xl font-bold text-white bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">Building Control Center</h1>
                <p class="text-blue-200 text-sm flex items-center">
                  <span class="w-2 h-2 bg-green-400 rounded-full animate-pulse mr-2"></span>
                  Real-time system management
                </p>
              </div>
            </div>
            
            <!-- Status & Controls -->
            <div class="flex items-center space-x-4">
              <div class="bg-white/10 rounded-lg px-4 py-2 flex items-center space-x-2 hover:bg-white/20 transition-colors">
                <div class="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                <span class="text-white text-sm font-medium">All Systems Online</span>
              </div>
              <div class="bg-white/10 rounded-lg px-4 py-2 hover:bg-white/20 transition-colors">
                <span id="header-time" class="text-white text-sm font-mono"></span>
              </div>
              <button onclick="showPage('home')" class="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg transition-all duration-300 hover:scale-105 active:scale-95">
                ← Home
              </button>
            </div>
          </div>
        </div>
      </header>

      <!-- Main Dashboard Content -->
      <main class="relative z-10 max-w-7xl mx-auto px-6 py-8 space-y-8" style="
        position: relative; 
        z-index: 10; 
        max-width: 80rem; 
        margin: 0 auto; 
        padding: 2rem 1.5rem;
      ">
        
        <!-- Interactive System Overview Cards -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" style="
          display: grid; 
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); 
          gap: 1.5rem;
        ">
          
          <!-- Energy Card -->
          <div class="group relative cursor-pointer transform transition-all duration-500 hover:scale-105" 
               onclick="showSystemDetails('energy')"
               style="
                 position: relative;
                 background: rgba(255, 255, 255, 0.1);
                 backdrop-filter: blur(16px);
                 border-radius: 1rem;
                 padding: 1.5rem;
                 border: 1px solid rgba(255, 255, 255, 0.2);
                 cursor: pointer;
                 transition: all 0.5s ease;
               "
               onmouseover="this.style.background='rgba(255, 255, 255, 0.15)'; this.style.transform='scale(1.05)'; this.style.boxShadow='0 25px 50px -12px rgba(34, 197, 94, 0.2)'"
               onmouseout="this.style.background='rgba(255, 255, 255, 0.1)'; this.style.transform='scale(1)'; this.style.boxShadow='none'">
            <div style="
              position: absolute;
              inset: 0;
              background: linear-gradient(to bottom right, rgba(34, 197, 94, 0.2), rgba(16, 185, 129, 0.2));
              border-radius: 1rem;
              opacity: 0;
              transition: opacity 0.5s ease;
            "></div>
            <div style="position: relative; z-index: 10; color: white;">
              <div class="flex items-center justify-between mb-4">
                <div class="w-12 h-12 bg-green-600 rounded-xl flex items-center justify-center group-hover:animate-bounce">
                  <span class="text-white text-xl">⚡</span>
                </div>
                <div class="text-right">
                  <p class="text-3xl font-bold text-white group-hover:text-green-300 transition-colors">2.4 MW</p>
                  <p class="text-green-400 text-sm flex items-center justify-end">
                    <span class="w-0 h-0 border-l-4 border-r-4 border-b-4 border-transparent border-b-green-400 mr-1"></span>
                    12% savings
                  </p>
                </div>
              </div>
              <p class="text-blue-200 text-sm font-medium mb-3">Total Energy Usage</p>
              <div class="bg-white/10 rounded-full h-2 overflow-hidden">
                <div class="bg-gradient-to-r from-green-400 to-emerald-500 h-2 rounded-full w-3/4 animate-pulse"></div>
              </div>
              <div class="mt-3 flex items-center text-xs text-green-300">
                <span class="animate-pulse">●</span>
                <span class="ml-1">Click to manage energy systems</span>
              </div>
            </div>
          </div>

          <!-- HVAC Card -->
          <div class="group relative bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 cursor-pointer transform transition-all duration-500 hover:scale-105 hover:bg-white/15 hover:shadow-2xl hover:shadow-blue-500/20" onclick="showSystemDetails('hvac')">
            <div class="absolute inset-0 bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <div class="relative z-10">
              <div class="flex items-center justify-between mb-4">
                <div class="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center group-hover:animate-spin group-hover:animate-slow">
                  <span class="text-white text-xl">🌡️</span>
                </div>
                <div class="text-right">
                  <p class="text-3xl font-bold text-white group-hover:text-blue-300 transition-colors">22°C</p>
                  <p class="text-blue-400 text-sm">Target: 21°C</p>
                </div>
              </div>
              <p class="text-blue-200 text-sm font-medium mb-3">Climate Control</p>
              <div class="bg-white/10 rounded-full h-2 overflow-hidden">
                <div class="bg-gradient-to-r from-blue-400 to-cyan-500 h-2 rounded-full w-4/5 animate-pulse"></div>
              </div>
              <div class="mt-3 flex items-center text-xs text-blue-300">
                <span class="animate-pulse">●</span>
                <span class="ml-1">Click to control HVAC systems</span>
              </div>
            </div>
          </div>

          <!-- Security Card -->
          <div class="group relative bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 cursor-pointer transform transition-all duration-500 hover:scale-105 hover:bg-white/15 hover:shadow-2xl hover:shadow-orange-500/20" onclick="showSystemDetails('security')">
            <div class="absolute inset-0 bg-gradient-to-br from-orange-500/20 to-red-500/20 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <div class="relative z-10">
              <div class="flex items-center justify-between mb-4">
                <div class="w-12 h-12 bg-orange-600 rounded-xl flex items-center justify-center group-hover:animate-pulse">
                  <span class="text-white text-xl">🔒</span>
                </div>
                <div class="text-right">
                  <p class="text-3xl font-bold text-white group-hover:text-orange-300 transition-colors">47</p>
                  <p class="text-orange-400 text-sm flex items-center justify-end">
                    <span class="w-2 h-2 bg-green-400 rounded-full animate-ping mr-1"></span>
                    3 recent entries
                  </p>
                </div>
              </div>
              <p class="text-blue-200 text-sm font-medium mb-3">Security Status</p>
              <div class="bg-white/10 rounded-full h-2 overflow-hidden">
                <div class="bg-gradient-to-r from-orange-400 to-red-500 h-2 rounded-full w-5/6 animate-pulse"></div>
              </div>
              <div class="mt-3 flex items-center text-xs text-orange-300">
                <span class="animate-pulse">●</span>
                <span class="ml-1">Click to manage security</span>
              </div>
            </div>
          </div>

          <!-- Lighting Card -->
          <div class="group relative bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 cursor-pointer transform transition-all duration-500 hover:scale-105 hover:bg-white/15 hover:shadow-2xl hover:shadow-purple-500/20" onclick="showSystemDetails('lighting')">
            <div class="absolute inset-0 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <div class="relative z-10">
              <div class="flex items-center justify-between mb-4">
                <div class="w-12 h-12 bg-purple-600 rounded-xl flex items-center justify-center group-hover:animate-bounce">
                  <span class="text-white text-xl">💡</span>
                </div>
                <div class="text-right">
                  <p class="text-3xl font-bold text-white group-hover:text-purple-300 transition-colors">85%</p>
                  <p class="text-purple-400 text-sm">4000K Cool White</p>
                </div>
              </div>
              <p class="text-blue-200 text-sm font-medium mb-3">Lighting Control</p>
              <div class="bg-white/10 rounded-full h-2 overflow-hidden">
                <div class="bg-gradient-to-r from-purple-400 to-pink-500 h-2 rounded-full w-5/6 animate-pulse"></div>
              </div>
              <div class="mt-3 flex items-center text-xs text-purple-300">
                <span class="animate-pulse">●</span>
                <span class="ml-1">Click to control lighting</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Smart Zoning Card -->
        <div class="group relative cursor-pointer transform transition-all duration-500 hover:scale-105" 
             onclick="showSmartZoning()"
             style="
               position: relative;
               background: rgba(255, 255, 255, 0.1);
               backdrop-filter: blur(16px);
               border-radius: 1rem;
               padding: 1.5rem;
               border: 1px solid rgba(255, 255, 255, 0.2);
               cursor: pointer;
               transition: all 0.5s ease;
             "
             onmouseover="this.style.background='rgba(255, 255, 255, 0.15)'; this.style.transform='scale(1.05)'; this.style.boxShadow='0 25px 50px -12px rgba(34, 197, 94, 0.2)'"
             onmouseout="this.style.background='rgba(255, 255, 255, 0.1)'; this.style.transform='scale(1)'; this.style.boxShadow='none'">
          <div style="
            position: absolute;
            inset: 0;
            background: linear-gradient(to bottom right, rgba(34, 197, 94, 0.2), rgba(16, 185, 129, 0.2));
            border-radius: 1rem;
            opacity: 0;
            transition: opacity 0.5s ease;
          "></div>
          <div style="position: relative; z-index: 10; color: white;">
            <div class="flex items-center justify-between mb-4">
              <div class="w-12 h-12 bg-green-600 rounded-xl flex items-center justify-center group-hover:animate-bounce">
                <span class="text-white text-xl">🌐</span>
              </div>
              <div class="text-right">
                <p class="text-3xl font-bold text-white group-hover:text-green-300 transition-colors">15</p>
                <p class="text-green-400 text-sm">Active Zones</p>
              </div>
            </div>
            <p class="text-blue-200 text-sm font-medium mb-3">Smart Zoning</p>
            <div class="bg-white/10 rounded-full h-2 overflow-hidden">
              <div class="bg-gradient-to-r from-green-400 to-emerald-500 h-2 rounded-full w-3/4 animate-pulse"></div>
            </div>
            <div class="mt-3 flex items-center text-xs text-green-300">
              <span class="animate-pulse">●</span>
              <span class="ml-1">73% energy efficiency</span>
            </div>
          </div>
        </div>

        <!-- Predictive Maintenance Card -->
        <div class="group relative cursor-pointer transform transition-all duration-500 hover:scale-105" 
             onclick="showPredictiveMaintenance()"
             style="
               position: relative;
               background: rgba(255, 255, 255, 0.1);
               backdrop-filter: blur(16px);
               border-radius: 1rem;
               padding: 1.5rem;
               border: 1px solid rgba(255, 255, 255, 0.2);
               cursor: pointer;
               transition: all 0.5s ease;
             "
             onmouseover="this.style.background='rgba(255, 255, 255, 0.15)'; this.style.transform='scale(1.05)'; this.style.boxShadow='0 25px 50px -12px rgba(239, 68, 68, 0.2)'"
             onmouseout="this.style.background='rgba(255, 255, 255, 0.1)'; this.style.transform='scale(1)'; this.style.boxShadow='none'">
          <div style="
            position: absolute;
            inset: 0;
            background: linear-gradient(to bottom right, rgba(239, 68, 68, 0.2), rgba(220, 38, 127, 0.2));
            border-radius: 1rem;
            opacity: 0;
            transition: opacity 0.5s ease;
          "></div>
          <div style="position: relative; z-index: 10; color: white;">
            <div class="flex items-center justify-between mb-4">
              <div class="w-12 h-12 bg-red-600 rounded-xl flex items-center justify-center group-hover:animate-bounce">
                <span class="text-white text-xl">🔧</span>
              </div>
              <div class="text-right">
                <p class="text-3xl font-bold text-white group-hover:text-red-300 transition-colors">23</p>
                <p class="text-red-400 text-sm">Monitored Equipment</p>
              </div>
            </div>
            <p class="text-blue-200 text-sm font-medium mb-3">Predictive Maintenance</p>
            <div class="bg-white/10 rounded-full h-2 overflow-hidden">
              <div class="bg-gradient-to-r from-red-400 to-orange-500 h-2 rounded-full w-4/5 animate-pulse"></div>
            </div>
            <div class="mt-3 flex items-center text-xs text-red-300">
              <span class="animate-pulse">●</span>
              <span class="ml-1">1 critical alert active</span>
            </div>
          </div>
        </div>

              <!-- Occupancy Automation Card -->
              <div class="group relative cursor-pointer transform transition-all duration-500 hover:scale-105" 
                   onclick="showOccupancyAutomation()"
                   style="
                     position: relative;
                     background: rgba(255, 255, 255, 0.1);
                     backdrop-filter: blur(16px);
                     border-radius: 1rem;
                     padding: 1.5rem;
                     border: 1px solid rgba(255, 255, 255, 0.2);
                     cursor: pointer;
                     transition: all 0.5s ease;
                   "
                   onmouseover="this.style.background='rgba(255, 255, 255, 0.15)'; this.style.transform='scale(1.05)'; this.style.boxShadow='0 25px 50px -12px rgba(147, 51, 234, 0.2)'"
                   onmouseout="this.style.background='rgba(255, 255, 255, 0.1)'; this.style.transform='scale(1)'; this.style.boxShadow='none'">
                <div style="
                  position: absolute;
                  inset: 0;
                  background: linear-gradient(to bottom right, rgba(147, 51, 234, 0.2), rgba(79, 70, 229, 0.2));
                  border-radius: 1rem;
                  opacity: 0;
                  transition: opacity 0.5s ease;
                "></div>
                <div style="position: relative; z-index: 10; color: white;">
                  <div class="flex items-center justify-between mb-4">
                    <div class="w-12 h-12 bg-purple-600 rounded-xl flex items-center justify-center group-hover:animate-bounce">
                      <span class="text-white text-xl">👥</span>
                    </div>
                    <div class="text-right">
                      <p class="text-3xl font-bold text-white group-hover:text-purple-300 transition-colors">142</p>
                      <p class="text-purple-400 text-sm">People Detected</p>
                    </div>
                  </div>
                  <p class="text-blue-200 text-sm font-medium mb-3">Occupancy Automation</p>
                  <div class="bg-white/10 rounded-full h-2 overflow-hidden">
                    <div class="bg-gradient-to-r from-purple-400 to-indigo-500 h-2 rounded-full w-11/12 animate-pulse"></div>
                  </div>
                  <div class="mt-3 flex items-center text-xs text-purple-300">
                    <span class="animate-pulse">●</span>
                    <span class="ml-1">94.7% detection accuracy</span>
                  </div>
                </div>
              </div>

              <!-- Room Booking Card -->
              <div class="group relative cursor-pointer transform transition-all duration-500 hover:scale-105" 
                   onclick="showRoomBooking()"
                   style="
                     position: relative;
                     background: rgba(255, 255, 255, 0.1);
                     backdrop-filter: blur(16px);
                     border-radius: 1rem;
                     padding: 1.5rem;
                     border: 1px solid rgba(255, 255, 255, 0.2);
                     cursor: pointer;
                     transition: all 0.5s ease;
                   "
                   onmouseover="this.style.background='rgba(255, 255, 255, 0.15)'; this.style.transform='scale(1.05)'; this.style.boxShadow='0 25px 50px -12px rgba(59, 130, 246, 0.2)'"
                   onmouseout="this.style.background='rgba(255, 255, 255, 0.1)'; this.style.transform='scale(1)'; this.style.boxShadow='none'">
                <div style="position: relative; z-index: 10; color: white;">
                  <div class="flex items-center justify-between mb-4">
                    <div class="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center group-hover:animate-bounce">
                      <span class="text-white text-xl">📅</span>
                    </div>
                    <div class="text-right">
                      <p class="text-3xl font-bold text-white group-hover:text-blue-300 transition-colors">12</p>
                      <p class="text-blue-400 text-sm">Rooms Available</p>
                    </div>
                  </div>
                  <p class="text-blue-200 text-sm font-medium mb-3">Room Booking System</p>
                  <div class="bg-white/10 rounded-full h-2 overflow-hidden">
                    <div class="bg-gradient-to-r from-blue-400 to-cyan-500 h-2 rounded-full w-4/5 animate-pulse"></div>
                  </div>
                  <div class="mt-3 flex items-center text-xs text-blue-300">
                    <span class="animate-pulse">●</span>
                    <span class="ml-1">QR access codes ready</span>
                  </div>
                </div>
              </div>

              <!-- Live Alerts Card -->
              <div class="group relative cursor-pointer transform transition-all duration-500 hover:scale-105" 
                   onclick="showLiveAlerts()"
                   style="
                     position: relative;
                     background: rgba(255, 255, 255, 0.1);
                     backdrop-filter: blur(16px);
                     border-radius: 1rem;
                     padding: 1.5rem;
                     border: 1px solid rgba(255, 255, 255, 0.2);
                     cursor: pointer;
                     transition: all 0.5s ease;
                   "
                   onmouseover="this.style.background='rgba(255, 255, 255, 0.15)'; this.style.transform='scale(1.05)'; this.style.boxShadow='0 25px 50px -12px rgba(239, 68, 68, 0.2)'"
                   onmouseout="this.style.background='rgba(255, 255, 255, 0.1)'; this.style.transform='scale(1)'; this.style.boxShadow='none'">
                <div style="position: relative; z-index: 10; color: white;">
                  <div class="flex items-center justify-between mb-4">
                    <div class="w-12 h-12 bg-red-600 rounded-xl flex items-center justify-center group-hover:animate-bounce">
                      <span class="text-white text-xl">🚨</span>
                    </div>
                    <div class="text-right">
                      <p class="text-3xl font-bold text-white group-hover:text-red-300 transition-colors">5</p>
                      <p class="text-red-400 text-sm">Active Alerts</p>
                    </div>
                  </div>
                  <p class="text-blue-200 text-sm font-medium mb-3">Live Safety & Maintenance</p>
                  <div class="bg-white/10 rounded-full h-2 overflow-hidden">
                    <div class="bg-gradient-to-r from-red-400 to-orange-500 h-2 rounded-full w-3/5 animate-pulse"></div>
                  </div>
                  <div class="mt-3 flex items-center text-xs text-red-300">
                    <span class="animate-pulse">●</span>
                    <span class="ml-1">2 high priority alerts</span>
                  </div>
                </div>
              </div>

              <!-- Voice Control Card -->
              <div class="group relative cursor-pointer transform transition-all duration-500 hover:scale-105" 
                   onclick="showVoiceControl()"
                   style="
                     position: relative;
                     background: rgba(255, 255, 255, 0.1);
                     backdrop-filter: blur(16px);
                     border-radius: 1rem;
                     padding: 1.5rem;
                     border: 1px solid rgba(255, 255, 255, 0.2);
                     cursor: pointer;
                     transition: all 0.5s ease;
                   "
                   onmouseover="this.style.background='rgba(255, 255, 255, 0.15)'; this.style.transform='scale(1.05)'; this.style.boxShadow='0 25px 50px -12px rgba(34, 197, 94, 0.2)'"
                   onmouseout="this.style.background='rgba(255, 255, 255, 0.1)'; this.style.transform='scale(1)'; this.style.boxShadow='none'">
                <div style="position: relative; z-index: 10; color: white;">
                  <div class="flex items-center justify-between mb-4">
                    <div class="w-12 h-12 bg-green-600 rounded-xl flex items-center justify-center group-hover:animate-bounce">
                      <span class="text-white text-xl">🎤</span>
                    </div>
                    <div class="text-right">
                      <p class="text-3xl font-bold text-white group-hover:text-green-300 transition-colors">94%</p>
                      <p class="text-green-400 text-sm">Recognition Rate</p>
                    </div>
                  </div>
                  <p class="text-blue-200 text-sm font-medium mb-3">Voice & AI Assistant</p>
                  <div class="bg-white/10 rounded-full h-2 overflow-hidden">
                    <div class="bg-gradient-to-r from-green-400 to-emerald-500 h-2 rounded-full w-11/12 animate-pulse"></div>
                  </div>
                  <div class="mt-3 flex items-center text-xs text-green-300">
                    <span class="animate-pulse">●</span>
                    <span class="ml-1">AI assistant ready</span>
                  </div>
                </div>
              </div>

              <!-- Visitor Management Card -->
              <div class="group relative cursor-pointer transform transition-all duration-500 hover:scale-105" 
                   onclick="showVisitorManagement()"
                   style="
                     position: relative;
                     background: rgba(255, 255, 255, 0.1);
                     backdrop-filter: blur(16px);
                     border-radius: 1rem;
                     padding: 1.5rem;
                     border: 1px solid rgba(255, 255, 255, 0.2);
                     cursor: pointer;
                     transition: all 0.5s ease;
                   "
                   onmouseover="this.style.background='rgba(255, 255, 255, 0.15)'; this.style.transform='scale(1.05)'; this.style.boxShadow='0 25px 50px -12px rgba(168, 85, 247, 0.2)'"
                   onmouseout="this.style.background='rgba(255, 255, 255, 0.1)'; this.style.transform='scale(1)'; this.style.boxShadow='none'">
                <div style="position: relative; z-index: 10; color: white;">
                  <div class="flex items-center justify-between mb-4">
                    <div class="w-12 h-12 bg-purple-600 rounded-xl flex items-center justify-center group-hover:animate-bounce">
                      <span class="text-white text-xl">👤</span>
                    </div>
                    <div class="text-right">
                      <p class="text-3xl font-bold text-white group-hover:text-purple-300 transition-colors">8</p>
                      <p class="text-purple-400 text-sm">Today's Visitors</p>
                    </div>
                  </div>
                  <p class="text-blue-200 text-sm font-medium mb-3">Smart Visitor System</p>
                  <div class="bg-white/10 rounded-full h-2 overflow-hidden">
                    <div class="bg-gradient-to-r from-purple-400 to-pink-500 h-2 rounded-full w-2/3 animate-pulse"></div>
                  </div>
                  <div class="mt-3 flex items-center text-xs text-purple-300">
                    <span class="animate-pulse">●</span>
                    <span class="ml-1">5 checked in, 3 pending</span>
                  </div>
                </div>
              </div>

              <!-- Personalized Environment Card -->
              <div class="group relative cursor-pointer transform transition-all duration-500 hover:scale-105" 
                   onclick="showPersonalizedEnvironments()"
                   style="
                     position: relative;
                     background: rgba(255, 255, 255, 0.1);
                     backdrop-filter: blur(16px);
                     border-radius: 1rem;
                     padding: 1.5rem;
                     border: 1px solid rgba(255, 255, 255, 0.2);
                     cursor: pointer;
                     transition: all 0.5s ease;
                   "
                   onmouseover="this.style.background='rgba(255, 255, 255, 0.15)'; this.style.transform='scale(1.05)'; this.style.boxShadow='0 25px 50px -12px rgba(6, 182, 212, 0.2)'"
                   onmouseout="this.style.background='rgba(255, 255, 255, 0.1)'; this.style.transform='scale(1)'; this.style.boxShadow='none'">
                <div style="position: relative; z-index: 10; color: white;">
                  <div class="flex items-center justify-between mb-4">
                    <div class="w-12 h-12 bg-cyan-600 rounded-xl flex items-center justify-center group-hover:animate-bounce">
                      <span class="text-white text-xl">⚙️</span>
                    </div>
                    <div class="text-right">
                      <p class="text-3xl font-bold text-white group-hover:text-cyan-300 transition-colors">22°C</p>
                      <p class="text-cyan-400 text-sm">Your Preference</p>
                    </div>
                  </div>
                  <p class="text-blue-200 text-sm font-medium mb-3">Personal Environment</p>
                  <div class="bg-white/10 rounded-full h-2 overflow-hidden">
                    <div class="bg-gradient-to-r from-cyan-400 to-blue-500 h-2 rounded-full w-5/6 animate-pulse"></div>
                  </div>
                  <div class="mt-3 flex items-center text-xs text-cyan-300">
                    <span class="animate-pulse">●</span>
                    <span class="ml-1">Auto-adjusting to your profile</span>
                  </div>
                </div>
              </div>

        <!-- Interactive Control Panels -->
        <div id="control-panels" class="space-y-8">
          <!-- This will be populated when cards are clicked -->
        </div>

        <!-- System Status Dashboard -->
        <div class="bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 p-6">
          <div class="flex items-center justify-between mb-6">
            <div class="flex items-center space-x-3">
              <div class="w-8 h-8 bg-gradient-to-r from-green-500 to-blue-500 rounded-lg flex items-center justify-center">
                <span class="text-white text-sm">📊</span>
              </div>
              <h3 class="text-xl font-bold text-white">Live System Status</h3>
            </div>
            <button onclick="refreshSystemStatus()" class="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg transition-all duration-300 hover:scale-105 active:scale-95 flex items-center space-x-2">
              <span id="refresh-icon" class="text-sm">🔄</span>
              <span>Refresh</span>
            </button>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <!-- System Health -->
            <div class="bg-white/5 rounded-lg p-4 hover:bg-white/10 transition-colors">
              <div class="flex items-center space-x-2 mb-3">
                <div class="w-6 h-6 bg-green-600 rounded-lg flex items-center justify-center">
                  <span class="text-white text-xs">❤️</span>
                </div>
                <h4 class="text-white font-medium">System Health</h4>
              </div>
              <div class="space-y-3">
                <div class="flex justify-between items-center">
                  <span class="text-blue-200 text-sm">Overall Status</span>
                  <div class="flex items-center space-x-2">
                    <div class="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    <span class="text-green-400 text-sm font-medium">Excellent</span>
                  </div>
                </div>
                <div class="flex justify-between items-center">
                  <span class="text-blue-200 text-sm">Uptime</span>
                  <span class="text-white text-sm font-mono">99.8%</span>
                </div>
                <div class="flex justify-between items-center">
                  <span class="text-blue-200 text-sm">Performance</span>
                  <span class="text-green-400 text-sm">Optimal</span>
                </div>
              </div>
            </div>

            <!-- Alerts & Notifications -->
            <div class="bg-white/5 rounded-lg p-4 hover:bg-white/10 transition-colors">
              <div class="flex items-center space-x-2 mb-3">
                <div class="w-6 h-6 bg-yellow-600 rounded-lg flex items-center justify-center">
                  <span class="text-white text-xs">🔔</span>
                </div>
                <h4 class="text-white font-medium">Active Alerts</h4>
              </div>
              <div class="space-y-2">
                <div class="flex items-center space-x-2 p-2 bg-white/5 rounded">
                  <div class="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></div>
                  <span class="text-white text-xs flex-1">HVAC Filter Due</span>
                  <button onclick="acknowledgeAlert('hvac-filter')" class="text-yellow-400 hover:text-yellow-300 text-xs">✓</button>
                </div>
                <div class="flex items-center space-x-2 p-2 bg-white/5 rounded">
                  <div class="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
                  <span class="text-white text-xs flex-1">Energy Peak Mode</span>
                  <button onclick="acknowledgeAlert('energy-peak')" class="text-blue-400 hover:text-blue-300 text-xs">✓</button>
                </div>
                <div class="flex items-center space-x-2 p-2 bg-white/5 rounded">
                  <div class="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <span class="text-white text-xs flex-1">System Optimized</span>
                  <button onclick="acknowledgeAlert('system-optimized')" class="text-green-400 hover:text-green-300 text-xs">✓</button>
                </div>
              </div>
            </div>

            <!-- Quick Actions -->
            <div class="bg-white/5 rounded-lg p-4 hover:bg-white/10 transition-colors">
              <div class="flex items-center space-x-2 mb-3">
                <div class="w-6 h-6 bg-purple-600 rounded-lg flex items-center justify-center">
                  <span class="text-white text-xs">⚡</span>
                </div>
                <h4 class="text-white font-medium">Quick Actions</h4>
              </div>
              <div class="space-y-2">
                <button onclick="executeQuickAction('optimize-energy')" class="w-full bg-green-600/20 hover:bg-green-600/40 text-green-300 px-3 py-2 rounded text-sm transition-all duration-300 hover:scale-105 active:scale-95">
                  🔋 Optimize Energy
                </button>
                <button onclick="executeQuickAction('security-scan')" class="w-full bg-orange-600/20 hover:bg-orange-600/40 text-orange-300 px-3 py-2 rounded text-sm transition-all duration-300 hover:scale-105 active:scale-95">
                  🔍 Security Scan
                </button>
                <button onclick="executeQuickAction('system-backup')" class="w-full bg-blue-600/20 hover:bg-blue-600/40 text-blue-300 px-3 py-2 rounded text-sm transition-all duration-300 hover:scale-105 active:scale-95">
                  💾 System Backup
                </button>
              </div>
            </div>
          </div>
        </div>

      </main>
    </div>

    <!-- Enhanced CSS Animations -->
    <style>
      @keyframes blob {
        0% { transform: translate(0px, 0px) scale(1); }
        33% { transform: translate(30px, -50px) scale(1.1); }
        66% { transform: translate(-20px, 20px) scale(0.9); }
        100% { transform: translate(0px, 0px) scale(1); }
      }
      
      .animate-blob {
        animation: blob 7s infinite;
      }
      
      .animation-delay-2000 {
        animation-delay: 2s;
      }
      
      .animation-delay-4000 {
        animation-delay: 4s;
      }
      
      .animate-slow {
        animation-duration: 3s;
      }

      .group:hover .group-hover\\:animate-glow {
        animation: glow 2s ease-in-out infinite alternate;
      }

      @keyframes glow {
        from { box-shadow: 0 0 20px rgba(59, 130, 246, 0.5); }
        to { box-shadow: 0 0 30px rgba(59, 130, 246, 0.8); }
      }
    </style>
  `;
}

// System Detail Pages
function showSystemDetails(system) {
  const controlPanels = document.getElementById('control-panels');
  
  // Add loading animation
  controlPanels.innerHTML = `
    <div class="flex items-center justify-center p-12">
      <div class="animate-spin w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full"></div>
      <span class="ml-4 text-white text-lg">Loading ${system} controls...</span>
    </div>
  `;

  // Simulate loading delay for realism
  setTimeout(() => {
    let content = '';
    
    switch(system) {
      case 'energy':
        content = createEnergyControlPanel();
        break;
      case 'hvac':
        content = createHVACControlPanel();
        break;
      case 'security':
        content = createSecurityControlPanel();
        break;
      case 'lighting':
        content = createLightingControlPanel();
        break;
    }
    
    controlPanels.innerHTML = content;
    controlPanels.scrollIntoView({ behavior: 'smooth' });
  }, 800);
}

function createEnergyControlPanel() {
  return `
    <div class="bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 p-6">
      <div class="flex items-center justify-between mb-6">
        <div class="flex items-center space-x-3">
          <div class="w-10 h-10 bg-green-600 rounded-xl flex items-center justify-center animate-pulse">
            <span class="text-white text-lg">⚡</span>
          </div>
          <div>
            <h3 class="text-2xl font-bold text-white">Energy Management System</h3>
            <p class="text-green-400">Optimize building energy consumption and reduce costs</p>
          </div>
        </div>
        <button onclick="closeControlPanel()" class="bg-white/20 hover:bg-white/30 text-white p-2 rounded-lg transition-colors">
          <span class="text-xl">✕</span>
        </button>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- Real-time Energy Display -->
        <div class="bg-white/5 rounded-lg p-6">
          <h4 class="text-lg font-semibold text-white mb-4 flex items-center">
            <span class="w-6 h-6 bg-green-500 rounded mr-2">📊</span>
            Real-time Consumption
          </h4>
          <div class="text-center mb-4">
            <div class="text-5xl font-bold text-green-400 mb-2" id="current-usage">2.4 MW</div>
            <div class="text-sm text-blue-200">Current Usage</div>
          </div>
          <div class="space-y-3">
            <button onclick="optimizeEnergy()" class="w-full bg-green-600 hover:bg-green-700 text-white px-4 py-3 rounded-lg font-medium transition-all duration-300 hover:scale-105 active:scale-95">
              🔋 Auto-Optimize Energy Usage
            </button>
            <button onclick="togglePeakMode()" class="w-full bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-3 rounded-lg font-medium transition-all duration-300 hover:scale-105 active:scale-95">
              ⚡ Toggle Peak Hour Management
            </button>
          </div>
        </div>

        <!-- Energy Controls -->
        <div class="bg-white/5 rounded-lg p-6">
          <h4 class="text-lg font-semibold text-white mb-4 flex items-center">
            <span class="w-6 h-6 bg-blue-500 rounded mr-2">🎛️</span>
            System Controls
          </h4>
          <div class="space-y-4">
            <div>
              <label class="text-white text-sm mb-2 block">Energy Efficiency Target</label>
              <input type="range" min="80" max="100" value="94" class="w-full" 
                     oninput="updateEfficiencyTarget(this.value)">
              <div class="flex justify-between text-xs text-blue-300 mt-1">
                <span>80%</span>
                <span id="efficiency-display">94%</span>
                <span>100%</span>
              </div>
            </div>
            <div class="grid grid-cols-2 gap-3">
              <button onclick="generateEnergyReport()" class="bg-blue-600/20 hover:bg-blue-600/40 text-blue-300 px-4 py-2 rounded transition-all duration-300 hover:scale-105">
                📈 Generate Report
              </button>
              <button onclick="scheduleOptimization()" class="bg-purple-600/20 hover:bg-purple-600/40 text-purple-300 px-4 py-2 rounded transition-all duration-300 hover:scale-105">
                ⏰ Schedule Optimization
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function createHVACControlPanel() {
  return `
    <div class="bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 p-6">
      <div class="flex items-center justify-between mb-6">
        <div class="flex items-center space-x-3">
          <div class="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center animate-spin animate-slow">
            <span class="text-white text-lg">🌡️</span>
          </div>
          <div>
            <h3 class="text-2xl font-bold text-white">HVAC Climate Control</h3>
            <p class="text-blue-400">Maintain optimal temperature and air quality</p>
          </div>
        </div>
        <button onclick="closeControlPanel()" class="bg-white/20 hover:bg-white/30 text-white p-2 rounded-lg transition-colors">
          <span class="text-xl">✕</span>
        </button>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Temperature Control -->
        <div class="bg-white/5 rounded-lg p-6">
          <h4 class="text-lg font-semibold text-white mb-4">🌡️ Temperature</h4>
          <div class="text-center mb-4">
            <div class="text-4xl font-bold text-blue-400 mb-2" id="hvac-temp-display">22°C</div>
            <div class="text-sm text-blue-200">Current Temperature</div>
          </div>
          <input type="range" min="16" max="30" value="22" class="w-full mb-4"
                 oninput="updateHVACTemperature(this.value)">
          <button onclick="setAutoTemperature()" class="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-all duration-300 hover:scale-105">
            🤖 Auto Temperature
          </button>
        </div>

        <!-- Fan Control -->
        <div class="bg-white/5 rounded-lg p-6">
          <h4 class="text-lg font-semibold text-white mb-4">🌬️ Air Flow</h4>
          <div class="text-center mb-4">
            <div class="text-4xl font-bold text-cyan-400 mb-2" id="fan-speed-display">75%</div>
            <div class="text-sm text-blue-200">Fan Speed</div>
          </div>
          <input type="range" min="0" max="100" value="75" class="w-full mb-4"
                 oninput="updateFanSpeed(this.value)">
          <button onclick="optimizeAirflow()" class="w-full bg-cyan-600 hover:bg-cyan-700 text-white px-4 py-2 rounded-lg transition-all duration-300 hover:scale-105">
            💨 Optimize Airflow
          </button>
        </div>

        <!-- Zone Control -->
        <div class="bg-white/5 rounded-lg p-6">
          <h4 class="text-lg font-semibold text-white mb-4">🏢 Zone Control</h4>
          <div class="space-y-3">
            <button onclick="toggleZone('floor1')" id="zone-floor1" class="w-full bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-all duration-300 hover:scale-105">
              Floor 1: ON
            </button>
            <button onclick="toggleZone('floor2')" id="zone-floor2" class="w-full bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-all duration-300 hover:scale-105">
              Floor 2: ON
            </button>
            <button onclick="toggleZone('floor3')" id="zone-floor3" class="w-full bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition-all duration-300 hover:scale-105">
              Floor 3: OFF
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function createSecurityControlPanel() {
  return `
    <div class="bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 p-6">
      <div class="flex items-center justify-between mb-6">
        <div class="flex items-center space-x-3">
          <div class="w-10 h-10 bg-red-600 rounded-xl flex items-center justify-center animate-pulse">
            <span class="text-white text-lg">🔒</span>
          </div>
          <div>
            <h3 class="text-2xl font-bold text-white">Security Management</h3>
            <p class="text-red-400">Monitor and control building security systems</p>
          </div>
        </div>
        <button onclick="closeControlPanel()" class="bg-white/20 hover:bg-white/30 text-white p-2 rounded-lg transition-colors">
          <span class="text-xl">✕</span>
        </button>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- Access Control -->
        <div class="bg-white/5 rounded-lg p-6">
          <h4 class="text-lg font-semibold text-white mb-4">🚪 Access Control</h4>
          <div class="space-y-3">
            <button onclick="toggleAccess('main-entrance')" id="main-entrance" class="w-full bg-green-600 hover:bg-green-700 text-white px-4 py-3 rounded-lg font-medium transition-all duration-300 hover:scale-105 flex items-center justify-between">
              <span>🚪 Main Entrance</span>
              <span class="text-sm">Unlocked</span>
            </button>
            <button onclick="toggleAccess('office-floor')" id="office-floor" class="w-full bg-red-600 hover:bg-red-700 text-white px-4 py-3 rounded-lg font-medium transition-all duration-300 hover:scale-105 flex items-center justify-between">
              <span>🏢 Office Floor</span>
              <span class="text-sm">Locked</span>
            </button>
            <button onclick="toggleAccess('parking-gate')" id="parking-gate" class="w-full bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-3 rounded-lg font-medium transition-all duration-300 hover:scale-105 flex items-center justify-between">
              <span>🅿️ Parking Gate</span>
              <span class="text-sm">Auto</span>
            </button>
          </div>
        </div>

        <!-- Emergency Controls -->
        <div class="bg-white/5 rounded-lg p-6">
          <h4 class="text-lg font-semibold text-white mb-4">🚨 Emergency Systems</h4>
          <div class="space-y-3">
            <button onclick="runSecurityScan()" class="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-lg font-medium transition-all duration-300 hover:scale-105">
              🔍 Run Security Scan
            </button>
            <button onclick="testFireAlarms()" class="w-full bg-orange-600 hover:bg-orange-700 text-white px-4 py-3 rounded-lg font-medium transition-all duration-300 hover:scale-105">
              🔥 Test Fire Alarms
            </button>
            <button onclick="emergencyLockdown()" class="w-full bg-red-700 hover:bg-red-800 text-white px-4 py-3 rounded-lg font-bold border-2 border-red-500 transition-all duration-300 hover:scale-105">
              🚨 EMERGENCY LOCKDOWN
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function createLightingControlPanel() {
  return `
    <div class="bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 p-6">
      <div class="flex items-center justify-between mb-6">
        <div class="flex items-center space-x-3">
          <div class="w-10 h-10 bg-yellow-600 rounded-xl flex items-center justify-center animate-bounce">
            <span class="text-white text-lg">💡</span>
          </div>
          <div>
            <h3 class="text-2xl font-bold text-white">Lighting Control System</h3>
            <p class="text-yellow-400">Manage building lighting and ambiance</p>
          </div>
        </div>
        <button onclick="closeControlPanel()" class="bg-white/20 hover:bg-white/30 text-white p-2 rounded-lg transition-colors">
          <span class="text-xl">✕</span>
        </button>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Brightness Control -->
        <div class="bg-white/5 rounded-lg p-6">
          <h4 class="text-lg font-semibold text-white mb-4">💡 Brightness</h4>
          <div class="text-center mb-4">
            <div class="text-4xl font-bold text-yellow-400 mb-2" id="brightness-display">85%</div>
            <div class="text-sm text-blue-200">Main Brightness</div>
          </div>
          <input type="range" min="0" max="100" value="85" class="w-full mb-4"
                 oninput="updateBrightness(this.value)">
          <button onclick="setOptimalBrightness()" class="w-full bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded-lg transition-all duration-300 hover:scale-105">
            ☀️ Optimal Brightness
          </button>
        </div>

        <!-- Color Temperature -->
        <div class="bg-white/5 rounded-lg p-6">
          <h4 class="text-lg font-semibold text-white mb-4">🌡️ Color Temp</h4>
          <div class="text-center mb-4">
            <div class="text-4xl font-bold text-orange-400 mb-2" id="color-temp-display">4000K</div>
            <div class="text-sm text-blue-200">Cool White</div>
          </div>
          <input type="range" min="2700" max="6500" value="4000" class="w-full mb-4"
                 oninput="updateColorTemp(this.value)">
          <button onclick="setNaturalLight()" class="w-full bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg transition-all duration-300 hover:scale-105">
            🌅 Natural Light Mode
          </button>
        </div>

        <!-- Scene Control -->
        <div class="bg-white/5 rounded-lg p-6">
          <h4 class="text-lg font-semibold text-white mb-4">🎭 Scenes</h4>
          <div class="space-y-3">
            <button onclick="setLightingScene('morning')" class="w-full bg-gradient-to-r from-orange-600 to-yellow-600 hover:from-orange-700 hover:to-yellow-700 text-white px-4 py-2 rounded-lg transition-all duration-300 hover:scale-105">
              🌅 Morning Scene
            </button>
            <button onclick="setLightingScene('work')" class="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white px-4 py-2 rounded-lg transition-all duration-300 hover:scale-105">
              💼 Work Mode
            </button>
            <button onclick="setLightingScene('evening')" class="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-4 py-2 rounded-lg transition-all duration-300 hover:scale-105">
              🌃 Evening Mode
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}

// Interactive Functions
function closeControlPanel() {
  const panel = document.getElementById('control-panels');
  panel.innerHTML = '';
  showNotification('Control panel closed', 'info');
}

function showNotification(message, type = 'success') {
  const notification = document.createElement('div');
  notification.className = `fixed top-20 right-6 z-50 px-6 py-3 rounded-lg shadow-lg transform transition-all duration-500 translate-x-full`;
  
  const bgColor = type === 'success' ? 'bg-green-600' : 
                  type === 'warning' ? 'bg-yellow-600' : 
                  type === 'error' ? 'bg-red-600' : 'bg-blue-600';
  
  notification.className += ` ${bgColor} text-white`;
  notification.innerHTML = `
    <div class="flex items-center space-x-2">
      <span>${type === 'success' ? '✅' : type === 'warning' ? '⚠️' : type === 'error' ? '❌' : 'ℹ️'}</span>
      <span>${message}</span>
    </div>
  `;
  
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.classList.remove('translate-x-full');
  }, 100);
  
  setTimeout(() => {
    notification.classList.add('translate-x-full');
    setTimeout(() => {
      document.body.removeChild(notification);
    }, 500);
  }, 3000);
}

// System Control Functions
function optimizeEnergy() {
  showNotification('Energy optimization started...', 'info');
  setTimeout(() => {
    document.getElementById('current-usage').textContent = '2.1 MW';
    showNotification('Energy optimized! Saved 0.3 MW', 'success');
  }, 2000);
}

function updateEfficiencyTarget(value) {
  document.getElementById('efficiency-display').textContent = value + '%';
  showNotification(`Efficiency target set to ${value}%`, 'info');
}

function updateHVACTemperature(value) {
  document.getElementById('hvac-temp-display').textContent = value + '°C';
  showNotification(`Temperature set to ${value}°C`, 'info');
}

function updateFanSpeed(value) {
  document.getElementById('fan-speed-display').textContent = value + '%';
  showNotification(`Fan speed set to ${value}%`, 'info');
}

function toggleZone(zone) {
  const button = document.getElementById(`zone-${zone}`);
  const isOn = button.classList.contains('bg-green-600');
  
  if (isOn) {
    button.classList.remove('bg-green-600', 'hover:bg-green-700');
    button.classList.add('bg-gray-600', 'hover:bg-gray-700');
    button.textContent = button.textContent.replace('ON', 'OFF');
    showNotification(`${zone.replace('floor', 'Floor ')} turned OFF`, 'warning');
  } else {
    button.classList.remove('bg-gray-600', 'hover:bg-gray-700');
    button.classList.add('bg-green-600', 'hover:bg-green-700');
    button.textContent = button.textContent.replace('OFF', 'ON');
    showNotification(`${zone.replace('floor', 'Floor ')} turned ON`, 'success');
  }
}

function updateBrightness(value) {
  document.getElementById('brightness-display').textContent = value + '%';
  showNotification(`Brightness set to ${value}%`, 'info');
}

function updateColorTemp(value) {
  document.getElementById('color-temp-display').textContent = value + 'K';
  const temp = value < 3500 ? 'Warm White' : value < 5000 ? 'Cool White' : 'Daylight';
  showNotification(`Color temperature: ${value}K (${temp})`, 'info');
}

function setLightingScene(scene) {
  const scenes = {
    morning: 'Morning scene activated - Warm light, 70% brightness',
    work: 'Work mode activated - Cool white, 90% brightness',
    evening: 'Evening scene activated - Warm light, 40% brightness'
  };
  showNotification(scenes[scene], 'success');
}

function executeQuickAction(action) {
  const actions = {
    'optimize-energy': 'Energy optimization in progress...',
    'security-scan': 'Security scan initiated...',
    'system-backup': 'System backup started...'
  };
  
  showNotification(actions[action], 'info');
  
  setTimeout(() => {
    showNotification(`${action.replace('-', ' ')} completed successfully!`, 'success');
  }, 3000);
}

function acknowledgeAlert(alertId) {
  const alertMap = {
    'hvac-filter': 'HVAC filter alert acknowledged',
    'energy-peak': 'Energy peak alert acknowledged',
    'system-optimized': 'System optimization alert acknowledged'
  };
  
  showNotification(alertMap[alertId], 'success');
  // Hide the alert by fading it out
  event.target.closest('.flex').style.opacity = '0.5';
}

function refreshSystemStatus() {
  const icon = document.getElementById('refresh-icon');
  icon.style.animation = 'spin 1s linear infinite';
  showNotification('Refreshing system status...', 'info');
  
  setTimeout(() => {
    icon.style.animation = '';
    showNotification('System status updated', 'success');
  }, 2000);
}

// Smart Feature Navigation Functions
function showSmartZoning() {
  showToast('Loading Smart Zoning Control Center...', 'info');
  const root = document.getElementById('root');
  if (root && typeof createSmartZoningDashboard === 'function') {
    root.innerHTML = createSmartZoningDashboard();
    initializeSmartZoning();
  } else {
    showToast('Smart Zoning module loading...', 'warning');
    // Fallback: Load the script dynamically if not available
    loadSmartFeatureScript('smart-zoning.js', () => {
      root.innerHTML = createSmartZoningDashboard();
      initializeSmartZoning();
    });
  }
}

function showPredictiveMaintenance() {
  showToast('Loading Predictive Maintenance Center...', 'info');
  const root = document.getElementById('root');
  if (root && typeof createPredictiveMaintenanceDashboard === 'function') {
    root.innerHTML = createPredictiveMaintenanceDashboard();
    initializePredictiveMaintenance();
  } else {
    showToast('Predictive Maintenance module loading...', 'warning');
    // Fallback: Load the script dynamically if not available
    loadSmartFeatureScript('predictive-maintenance.js', () => {
      root.innerHTML = createPredictiveMaintenanceDashboard();
      initializePredictiveMaintenance();
    });
  }
}

function showOccupancyAutomation() {
  showToast('Loading Occupancy Automation Center...', 'info');
  const root = document.getElementById('root');
  if (root && typeof createOccupancyAutomationDashboard === 'function') {
    root.innerHTML = createOccupancyAutomationDashboard();
    initializeOccupancyAutomation();
  } else {
    showToast('Occupancy Automation module loading...', 'warning');
    // Fallback: Load the script dynamically if not available
    loadSmartFeatureScript('occupancy-automation.js', () => {
      root.innerHTML = createOccupancyAutomationDashboard();
      initializeOccupancyAutomation();
    });
  }
}

// Helper function to dynamically load smart feature scripts
function loadSmartFeatureScript(scriptName, callback) {
  const script = document.createElement('script');
  script.src = `/${scriptName}`;
  script.onload = callback;
  script.onerror = () => {
    showToast(`Failed to load ${scriptName}`, 'error');
  };
  document.head.appendChild(script);
}

// Export functions
window.createEnhancedBuildingDashboard = createEnhancedBuildingDashboard;
window.showSystemDetails = showSystemDetails;
window.showSmartZoning = showSmartZoning;
window.showPredictiveMaintenance = showPredictiveMaintenance;
window.showOccupancyAutomation = showOccupancyAutomation;
