// Comprehensive Building Control Dashboard with Tailwind CSS
function createBuildingControlDashboard() {
  return `
    <div class="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900">
      <!-- Dashboard Header -->
      <header class="bg-white/10 backdrop-blur-md border-b border-white/20 sticky top-0 z-50">
        <div class="max-w-7xl mx-auto px-6 py-4">
          <div class="flex items-center justify-between">
            <!-- Logo & Title -->
            <div class="flex items-center space-x-4">
              <div class="w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center cursor-pointer hover:scale-105 transition-transform" onclick="showPage('home')">
                <span class="text-white text-xl font-bold">🏢</span>
              </div>
              <div>
                <h1 class="text-2xl font-bold text-white">Building Control Center</h1>
                <p class="text-blue-200 text-sm">Real-time system management</p>
              </div>
            </div>
            
            <!-- Status & Controls -->
            <div class="flex items-center space-x-4">
              <div class="bg-white/10 rounded-lg px-4 py-2 flex items-center space-x-2">
                <div class="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                <span class="text-white text-sm font-medium">All Systems Online</span>
              </div>
              <div class="bg-white/10 rounded-lg px-4 py-2">
                <span id="header-time" class="text-white text-sm font-mono"></span>
              </div>
              <button onclick="showPage('home')" class="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg transition-colors">
                ← Home
              </button>
            </div>
          </div>
        </div>
      </header>

      <!-- Main Dashboard Content -->
      <main class="max-w-7xl mx-auto px-6 py-8 space-y-8">
        
        <!-- System Overview Cards -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <!-- Energy Status -->
          <div class="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 hover:bg-white/15 transition-colors">
            <div class="flex items-center justify-between mb-4">
              <div class="w-12 h-12 bg-green-600 rounded-xl flex items-center justify-center">
                <span class="text-white text-xl">⚡</span>
              </div>
              <div class="text-right">
                <p class="text-3xl font-bold text-white">2.4 MW</p>
                <p class="text-green-400 text-sm">↓ 12% from yesterday</p>
              </div>
            </div>
            <p class="text-blue-200 text-sm font-medium">Total Energy Usage</p>
            <div class="mt-3 bg-white/10 rounded-full h-2">
              <div class="bg-green-400 h-2 rounded-full w-3/4"></div>
            </div>
          </div>

          <!-- HVAC Status -->
          <div class="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 hover:bg-white/15 transition-colors">
            <div class="flex items-center justify-between mb-4">
              <div class="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center">
                <span class="text-white text-xl">🌡️</span>
              </div>
              <div class="text-right">
                <p class="text-3xl font-bold text-white">22°C</p>
                <p class="text-blue-400 text-sm">Target: 21°C</p>
              </div>
            </div>
            <p class="text-blue-200 text-sm font-medium">Average Temperature</p>
            <div class="mt-3 bg-white/10 rounded-full h-2">
              <div class="bg-blue-400 h-2 rounded-full w-4/5"></div>
            </div>
          </div>

          <!-- Security Status -->
          <div class="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 hover:bg-white/15 transition-colors">
            <div class="flex items-center justify-between mb-4">
              <div class="w-12 h-12 bg-orange-600 rounded-xl flex items-center justify-center">
                <span class="text-white text-xl">🔒</span>
              </div>
              <div class="text-right">
                <p class="text-3xl font-bold text-white">47</p>
                <p class="text-orange-400 text-sm">3 recent entries</p>
              </div>
            </div>
            <p class="text-blue-200 text-sm font-medium">Active Access Cards</p>
            <div class="mt-3 bg-white/10 rounded-full h-2">
              <div class="bg-orange-400 h-2 rounded-full w-5/6"></div>
            </div>
          </div>

          <!-- Occupancy Status -->
          <div class="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 hover:bg-white/15 transition-colors">
            <div class="flex items-center justify-between mb-4">
              <div class="w-12 h-12 bg-purple-600 rounded-xl flex items-center justify-center">
                <span class="text-white text-xl">👥</span>
              </div>
              <div class="text-right">
                <p class="text-3xl font-bold text-white">234</p>
                <p class="text-purple-400 text-sm">Cap: 500 people</p>
              </div>
            </div>
            <p class="text-blue-200 text-sm font-medium">Current Occupancy</p>
            <div class="mt-3 bg-white/10 rounded-full h-2">
              <div class="bg-purple-400 h-2 rounded-full w-1/2"></div>
            </div>
          </div>
        </div>

        <!-- Control Panels Grid -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          <!-- HVAC Control Panel -->
          <div class="bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 overflow-hidden">
            <div class="p-6 border-b border-white/20">
              <div class="flex items-center justify-between">
                <div class="flex items-center space-x-3">
                  <div class="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                    <span class="text-white text-sm">🌬️</span>
                  </div>
                  <h3 class="text-xl font-bold text-white">HVAC Control</h3>
                </div>
                <label class="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" checked class="sr-only peer" onchange="toggleHVAC(this)">
                  <div class="w-11 h-6 bg-gray-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>
            </div>
            
            <div class="p-6 space-y-6">
              <!-- Temperature Control -->
              <div>
                <div class="flex justify-between items-center mb-3">
                  <label class="text-white font-medium">Temperature</label>
                  <span id="temp-display" class="text-blue-400 font-mono">21°C</span>
                </div>
                <input type="range" min="16" max="30" value="21" 
                       class="w-full h-2 bg-white/20 rounded-full appearance-none cursor-pointer slider"
                       oninput="updateTemperature(this.value)">
                <div class="flex justify-between text-xs text-blue-300 mt-1">
                  <span>16°C</span>
                  <span>30°C</span>
                </div>
              </div>

              <!-- Fan Speed -->
              <div>
                <div class="flex justify-between items-center mb-3">
                  <label class="text-white font-medium">Fan Speed</label>
                  <span id="fan-display" class="text-blue-400 font-mono">75%</span>
                </div>
                <input type="range" min="0" max="100" value="75"
                       class="w-full h-2 bg-white/20 rounded-full appearance-none cursor-pointer slider"
                       oninput="updateFanSpeed(this.value)">
                <div class="flex justify-between text-xs text-blue-300 mt-1">
                  <span>0%</span>
                  <span>100%</span>
                </div>
              </div>

              <!-- Zone Controls -->
              <div>
                <label class="text-white font-medium mb-3 block">Zone Controls</label>
                <div class="grid grid-cols-2 gap-3">
                  <button class="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors text-sm font-medium">
                    Floor 1: ON
                  </button>
                  <button class="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors text-sm font-medium">
                    Floor 2: ON
                  </button>
                  <button class="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition-colors text-sm font-medium">
                    Floor 3: OFF
                  </button>
                  <button class="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors text-sm font-medium">
                    Basement: ON
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Lighting Control Panel -->
          <div class="bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 overflow-hidden">
            <div class="p-6 border-b border-white/20">
              <div class="flex items-center justify-between">
                <div class="flex items-center space-x-3">
                  <div class="w-8 h-8 bg-yellow-600 rounded-lg flex items-center justify-center">
                    <span class="text-white text-sm">💡</span>
                  </div>
                  <h3 class="text-xl font-bold text-white">Lighting Control</h3>
                </div>
                <label class="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" checked class="sr-only peer" onchange="toggleLighting(this)">
                  <div class="w-11 h-6 bg-gray-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-yellow-600"></div>
                </label>
              </div>
            </div>

            <div class="p-6 space-y-6">
              <!-- Brightness Control -->
              <div>
                <div class="flex justify-between items-center mb-3">
                  <label class="text-white font-medium">Main Brightness</label>
                  <span id="brightness-display" class="text-yellow-400 font-mono">85%</span>
                </div>
                <input type="range" min="0" max="100" value="85"
                       class="w-full h-2 bg-white/20 rounded-full appearance-none cursor-pointer slider"
                       oninput="updateBrightness(this.value)">
              </div>

              <!-- Color Temperature -->
              <div>
                <div class="flex justify-between items-center mb-3">
                  <label class="text-white font-medium">Color Temperature</label>
                  <span id="color-temp-display" class="text-yellow-400 font-mono">4000K</span>
                </div>
                <input type="range" min="2700" max="6500" value="4000"
                       class="w-full h-2 bg-white/20 rounded-full appearance-none cursor-pointer slider"
                       oninput="updateColorTemp(this.value)">
                <div class="flex justify-between text-xs text-blue-300 mt-1">
                  <span>Warm</span>
                  <span>Cool</span>
                </div>
              </div>

              <!-- Scene Controls -->
              <div>
                <label class="text-white font-medium mb-3 block">Lighting Scenes</label>
                <div class="space-y-2">
                  <button class="w-full bg-gradient-to-r from-orange-600 to-yellow-600 hover:from-orange-700 hover:to-yellow-700 text-white px-4 py-2 rounded-lg transition-colors text-sm font-medium">
                    🌅 Morning Scene
                  </button>
                  <button class="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white px-4 py-2 rounded-lg transition-colors text-sm font-medium">
                    💼 Work Mode
                  </button>
                  <button class="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-4 py-2 rounded-lg transition-colors text-sm font-medium">
                    🌃 Evening Mode
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Security Control Panel -->
          <div class="bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 overflow-hidden">
            <div class="p-6 border-b border-white/20">
              <div class="flex items-center justify-between">
                <div class="flex items-center space-x-3">
                  <div class="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center">
                    <span class="text-white text-sm">🛡️</span>
                  </div>
                  <h3 class="text-xl font-bold text-white">Security Control</h3>
                </div>
                <div class="flex items-center space-x-2">
                  <div class="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                  <span class="text-green-400 text-sm font-medium">Armed</span>
                </div>
              </div>
            </div>

            <div class="p-6 space-y-6">
              <!-- Security Status -->
              <div class="grid grid-cols-2 gap-4">
                <div class="bg-white/5 rounded-lg p-3">
                  <div class="flex items-center justify-between">
                    <span class="text-white text-sm">Main Entry</span>
                    <div class="w-2 h-2 bg-green-400 rounded-full"></div>
                  </div>
                  <p class="text-green-400 text-xs mt-1">Secure</p>
                </div>
                <div class="bg-white/5 rounded-lg p-3">
                  <div class="flex items-center justify-between">
                    <span class="text-white text-sm">Parking</span>
                    <div class="w-2 h-2 bg-green-400 rounded-full"></div>
                  </div>
                  <p class="text-green-400 text-xs mt-1">Secure</p>
                </div>
                <div class="bg-white/5 rounded-lg p-3">
                  <div class="flex items-center justify-between">
                    <span class="text-white text-sm">Emergency</span>
                    <div class="w-2 h-2 bg-yellow-400 rounded-full"></div>
                  </div>
                  <p class="text-yellow-400 text-xs mt-1">Standby</p>
                </div>
                <div class="bg-white/5 rounded-lg p-3">
                  <div class="flex items-center justify-between">
                    <span class="text-white text-sm">Fire System</span>
                    <div class="w-2 h-2 bg-green-400 rounded-full"></div>
                  </div>
                  <p class="text-green-400 text-xs mt-1">Normal</p>
                </div>
              </div>

              <!-- Access Control -->
              <div>
                <label class="text-white font-medium mb-3 block">Access Control</label>
                <div class="space-y-2">
                  <button class="w-full bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors text-sm font-medium flex items-center justify-between">
                    <span>🚪 Main Entrance</span>
                    <span class="text-xs">Unlocked</span>
                  </button>
                  <button class="w-full bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors text-sm font-medium flex items-center justify-between">
                    <span>🏢 Office Floor</span>
                    <span class="text-xs">Locked</span>
                  </button>
                  <button class="w-full bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded-lg transition-colors text-sm font-medium flex items-center justify-between">
                    <span>🅿️ Parking Gate</span>
                    <span class="text-xs">Auto</span>
                  </button>
                </div>
              </div>

              <!-- Emergency Controls -->
              <div>
                <label class="text-white font-medium mb-3 block">Emergency</label>
                <button class="w-full bg-red-700 hover:bg-red-800 text-white px-4 py-3 rounded-lg transition-colors font-bold text-sm border-2 border-red-500">
                  🚨 EMERGENCY LOCKDOWN
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Energy Management & Analytics -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          <!-- Energy Management -->
          <div class="bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 p-6">
            <div class="flex items-center justify-between mb-6">
              <div class="flex items-center space-x-3">
                <div class="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
                  <span class="text-white text-sm">⚡</span>
                </div>
                <h3 class="text-xl font-bold text-white">Energy Management</h3>
              </div>
              <select class="bg-white/10 border border-white/20 text-white rounded-lg px-3 py-1 text-sm">
                <option>Today</option>
                <option>This Week</option>
                <option>This Month</option>
              </select>
            </div>

            <!-- Energy Chart Placeholder -->
            <div class="bg-white/5 rounded-lg h-48 mb-6 flex items-center justify-center">
              <div class="text-center">
                <div class="w-16 h-16 bg-green-600/20 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span class="text-green-400 text-2xl">📊</span>
                </div>
                <p class="text-white font-medium">Energy Usage Chart</p>
                <p class="text-blue-300 text-sm">Real-time consumption data</p>
              </div>
            </div>

            <!-- Energy Controls -->
            <div class="space-y-4">
              <div class="flex items-center justify-between">
                <span class="text-white font-medium">Peak Hour Management</span>
                <label class="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" checked class="sr-only peer">
                  <div class="w-11 h-6 bg-gray-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                </label>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-white font-medium">Auto Optimization</span>
                <label class="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" class="sr-only peer">
                  <div class="w-11 h-6 bg-gray-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                </label>
              </div>
            </div>
          </div>

          <!-- System Analytics -->
          <div class="bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 p-6">
            <div class="flex items-center justify-between mb-6">
              <div class="flex items-center space-x-3">
                <div class="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center">
                  <span class="text-white text-sm">📈</span>
                </div>
                <h3 class="text-xl font-bold text-white">System Analytics</h3>
              </div>
              <button class="bg-white/10 hover:bg-white/20 text-white px-3 py-1 rounded-lg text-sm transition-colors">
                View Report
              </button>
            </div>

            <!-- Analytics Grid -->
            <div class="grid grid-cols-2 gap-4 mb-6">
              <div class="bg-white/5 rounded-lg p-4">
                <div class="flex items-center space-x-2 mb-2">
                  <div class="w-4 h-4 bg-blue-400 rounded"></div>
                  <span class="text-white text-sm font-medium">Efficiency</span>
                </div>
                <p class="text-2xl font-bold text-white">94.2%</p>
                <p class="text-green-400 text-xs">↑ 2.1% this week</p>
              </div>
              <div class="bg-white/5 rounded-lg p-4">
                <div class="flex items-center space-x-2 mb-2">
                  <div class="w-4 h-4 bg-green-400 rounded"></div>
                  <span class="text-white text-sm font-medium">Uptime</span>
                </div>
                <p class="text-2xl font-bold text-white">99.8%</p>
                <p class="text-green-400 text-xs">↑ 0.3% this month</p>
              </div>
              <div class="bg-white/5 rounded-lg p-4">
                <div class="flex items-center space-x-2 mb-2">
                  <div class="w-4 h-4 bg-yellow-400 rounded"></div>
                  <span class="text-white text-sm font-medium">Alerts</span>
                </div>
                <p class="text-2xl font-bold text-white">3</p>
                <p class="text-yellow-400 text-xs">2 resolved today</p>
              </div>
              <div class="bg-white/5 rounded-lg p-4">
                <div class="flex items-center space-x-2 mb-2">
                  <div class="w-4 h-4 bg-purple-400 rounded"></div>
                  <span class="text-white text-sm font-medium">Savings</span>
                </div>
                <p class="text-2xl font-bold text-white">$1.2K</p>
                <p class="text-green-400 text-xs">This month</p>
              </div>
            </div>

            <!-- Recent Activities -->
            <div>
              <h4 class="text-white font-medium mb-3">Recent Activities</h4>
              <div class="space-y-2">
                <div class="flex items-center space-x-3 p-2 bg-white/5 rounded-lg">
                  <div class="w-2 h-2 bg-green-400 rounded-full"></div>
                  <span class="text-white text-sm flex-1">HVAC optimized for peak hours</span>
                  <span class="text-blue-300 text-xs">2m ago</span>
                </div>
                <div class="flex items-center space-x-3 p-2 bg-white/5 rounded-lg">
                  <div class="w-2 h-2 bg-blue-400 rounded-full"></div>
                  <span class="text-white text-sm flex-1">Lighting adjusted in Zone A</span>
                  <span class="text-blue-300 text-xs">5m ago</span>
                </div>
                <div class="flex items-center space-x-3 p-2 bg-white/5 rounded-lg">
                  <div class="w-2 h-2 bg-yellow-400 rounded-full"></div>
                  <span class="text-white text-sm flex-1">Security scan completed</span>
                  <span class="text-blue-300 text-xs">12m ago</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Emergency & Maintenance Panel -->
        <div class="bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 p-6">
          <div class="flex items-center justify-between mb-6">
            <div class="flex items-center space-x-3">
              <div class="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center">
                <span class="text-white text-sm">🚨</span>
              </div>
              <h3 class="text-xl font-bold text-white">Emergency & Maintenance</h3>
            </div>
            <div class="flex space-x-2">
              <button class="bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
                Schedule Maintenance
              </button>
              <button class="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
                Emergency Mode
              </button>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <!-- Fire Safety -->
            <div class="bg-white/5 rounded-lg p-4">
              <div class="flex items-center space-x-2 mb-3">
                <div class="w-6 h-6 bg-red-600 rounded-lg flex items-center justify-center">
                  <span class="text-white text-xs">🔥</span>
                </div>
                <h4 class="text-white font-medium">Fire Safety</h4>
              </div>
              <div class="space-y-2">
                <div class="flex justify-between">
                  <span class="text-blue-200 text-sm">Smoke Detectors</span>
                  <span class="text-green-400 text-sm">✓ OK</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-blue-200 text-sm">Sprinkler System</span>
                  <span class="text-green-400 text-sm">✓ OK</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-blue-200 text-sm">Fire Exits</span>
                  <span class="text-green-400 text-sm">✓ Clear</span>
                </div>
              </div>
            </div>

            <!-- Maintenance Status -->
            <div class="bg-white/5 rounded-lg p-4">
              <div class="flex items-center space-x-2 mb-3">
                <div class="w-6 h-6 bg-yellow-600 rounded-lg flex items-center justify-center">
                  <span class="text-white text-xs">🔧</span>
                </div>
                <h4 class="text-white font-medium">Maintenance</h4>
              </div>
              <div class="space-y-2">
                <div class="flex justify-between">
                  <span class="text-blue-200 text-sm">HVAC Filter</span>
                  <span class="text-yellow-400 text-sm">⚠ Due</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-blue-200 text-sm">Elevator</span>
                  <span class="text-green-400 text-sm">✓ OK</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-blue-200 text-sm">Generator</span>
                  <span class="text-green-400 text-sm">✓ OK</span>
                </div>
              </div>
            </div>

            <!-- Backup Systems -->
            <div class="bg-white/5 rounded-lg p-4">
              <div class="flex items-center space-x-2 mb-3">
                <div class="w-6 h-6 bg-green-600 rounded-lg flex items-center justify-center">
                  <span class="text-white text-xs">🔋</span>
                </div>
                <h4 class="text-white font-medium">Backup Systems</h4>
              </div>
              <div class="space-y-2">
                <div class="flex justify-between">
                  <span class="text-blue-200 text-sm">UPS Battery</span>
                  <span class="text-green-400 text-sm">85%</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-blue-200 text-sm">Generator Fuel</span>
                  <span class="text-green-400 text-sm">92%</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-blue-200 text-sm">Network Backup</span>
                  <span class="text-green-400 text-sm">✓ Active</span>
                </div>
              </div>
            </div>
          </div>
        </div>

      </main>
    </div>

    <!-- Tailwind CSS Styles -->
    <style>
      /* Custom slider styling */
      .slider::-webkit-slider-thumb {
        appearance: none;
        height: 20px;
        width: 20px;
        border-radius: 50%;
        background: #3b82f6;
        cursor: pointer;
        box-shadow: 0 0 10px rgba(59, 130, 246, 0.5);
      }
      
      .slider::-moz-range-thumb {
        height: 20px;
        width: 20px;
        border-radius: 50%;
        background: #3b82f6;
        cursor: pointer;
        border: none;
        box-shadow: 0 0 10px rgba(59, 130, 246, 0.5);
      }

      /* Responsive adjustments */
      @media (max-width: 768px) {
        .grid-cols-4 {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
        
        .lg\\:grid-cols-3 {
          grid-template-columns: repeat(1, minmax(0, 1fr));
        }
      }

      @media (max-width: 640px) {
        .grid-cols-2 {
          grid-template-columns: repeat(1, minmax(0, 1fr));
        }
      }
    </style>
  `;
}

// Control Functions
function toggleHVAC(toggle) {
  const status = toggle.checked ? 'ON' : 'OFF';
  console.log('HVAC System:', status);
  // Add API call here
}

function updateTemperature(value) {
  document.getElementById('temp-display').textContent = value + '°C';
  console.log('Temperature set to:', value + '°C');
  // Add API call here
}

function updateFanSpeed(value) {
  document.getElementById('fan-display').textContent = value + '%';
  console.log('Fan speed set to:', value + '%');
  // Add API call here
}

function toggleLighting(toggle) {
  const status = toggle.checked ? 'ON' : 'OFF';
  console.log('Lighting System:', status);
  // Add API call here
}

function updateBrightness(value) {
  document.getElementById('brightness-display').textContent = value + '%';
  console.log('Brightness set to:', value + '%');
  // Add API call here
}

function updateColorTemp(value) {
  document.getElementById('color-temp-display').textContent = value + 'K';
  console.log('Color temperature set to:', value + 'K');
  // Add API call here
}

// Update header time
function updateHeaderTime() {
  const timeElement = document.getElementById('header-time');
  if (timeElement) {
    timeElement.textContent = new Date().toLocaleTimeString();
  }
}

// Export the dashboard function
window.createBuildingControlDashboard = createBuildingControlDashboard;
window.updateHeaderTime = updateHeaderTime;
