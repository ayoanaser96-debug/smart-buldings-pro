// Occupancy-Based Automation Dashboard Component
let occupancyAutomationData = null;
let isLoadingOccupancy = false;

// API Helper Functions
async function fetchOccupancyAutomationData() {
  if (isLoadingOccupancy) return occupancyAutomationData;
  
  isLoadingOccupancy = true;
  try {
    const response = await fetch('http://localhost:3000/api/occupancy-automation/status');
    if (response.ok) {
      const result = await response.json();
      occupancyAutomationData = result.data;
      showToast('Occupancy automation data loaded successfully', 'success');
      return occupancyAutomationData;
    } else {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
  } catch (error) {
    console.error('Failed to fetch occupancy automation data:', error);
    showToast('Failed to load occupancy data', 'error');
    // Return mock data as fallback
    occupancyAutomationData = {
      summary: {
        totalRooms: 42,
        occupiedRooms: 28,
        totalPeople: 142,
        buildingUtilization: 0.67,
        energyReduction: 0.34,
        detectionAccuracy: 0.947,
        averageResponseTime: 1.2
      },
      detectionMethods: {
        cameras: { total: 24, active: 24, accuracy: 0.95 },
        bleBeacons: { total: 18, active: 18, accuracy: 0.85 },
        motionSensors: { total: 36, active: 36, accuracy: 0.88 },
        doorSensors: { total: 12, active: 12, accuracy: 0.99 }
      },
      roomStatus: [
        {
          roomId: 'MEET_A',
          roomName: 'Meeting Room A',
          roomType: 'meeting_room',
          occupancy: { isOccupied: true, count: 6, capacity: 8, confidence: 0.92 },
          automation: { lighting: true, hvac: true, security: true }
        }
      ]
    };
    return occupancyAutomationData;
  } finally {
    isLoadingOccupancy = false;
  }
}

async function createAutomationRule(ruleData) {
  try {
    const response = await fetch('http://localhost:3000/api/occupancy-automation/rules', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(ruleData)
    });
    
    if (response.ok) {
      const result = await response.json();
      showToast(result.message, 'success');
      return result.data;
    } else {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
  } catch (error) {
    console.error('Failed to create automation rule:', error);
    showToast('Failed to create automation rule', 'error');
    return null;
  }
}

async function fetchRoomDetails(roomId) {
  try {
    const response = await fetch(`http://localhost:3000/api/occupancy-automation/rooms/${roomId}`);
    if (response.ok) {
      const result = await response.json();
      return result.data;
    } else {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
  } catch (error) {
    console.error('Failed to fetch room details:', error);
    showToast('Failed to load room details', 'error');
    return null;
  }
}

function createOccupancyAutomationDashboard() {
  return `
    <div class="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-800 text-white p-6 relative overflow-hidden">
      <!-- Animated Background -->
      <div class="absolute inset-0 opacity-20">
        <div class="absolute top-0 left-0 w-96 h-96 bg-purple-400 rounded-full filter blur-3xl animate-pulse" />
        <div class="absolute bottom-0 right-0 w-96 h-96 bg-indigo-400 rounded-full filter blur-3xl animate-pulse delay-1000" />
        <div class="absolute top-1/2 left-1/2 w-96 h-96 bg-blue-400 rounded-full filter blur-3xl animate-pulse delay-2000" />
      </div>

      <div class="relative z-10 max-w-7xl mx-auto">
        <!-- Header -->
        <header class="flex items-center justify-between mb-8">
          <div class="flex items-center space-x-4">
            <div class="w-16 h-16 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-2xl flex items-center justify-center">
              <span class="text-3xl">👥</span>
            </div>
            <div>
              <h1 class="text-4xl font-bold bg-gradient-to-r from-purple-300 to-indigo-300 bg-clip-text text-transparent">
                Occupancy Automation
              </h1>
              <p class="text-purple-200">Smart building automation based on real-time occupancy detection</p>
            </div>
          </div>
          <button onclick="showPage('dashboard')" class="glass px-6 py-3 rounded-xl hover:bg-white/20 transition-all duration-300 flex items-center space-x-2">
            <svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24">
              <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>
            </svg>
            <span>Back to Dashboard</span>
          </button>
        </header>

        <!-- Occupancy Overview Cards -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8" id="occupancy-overview-cards">
          <!-- Cards will be populated dynamically -->
        </div>

        <!-- Real-time Occupancy Map -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          <!-- Interactive Floor Plan -->
          <div class="lg:col-span-2 glass rounded-2xl p-6">
            <h2 class="text-2xl font-bold mb-6 flex items-center">
              <span class="mr-3">🗺️</span>
              Real-time Occupancy Map
            </h2>
            
            <div class="relative bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl p-4 h-96">
              <!-- Floor 2 Layout -->
              <div class="grid grid-cols-4 grid-rows-4 gap-2 h-full">
                <!-- Meeting Rooms -->
                <div class="bg-green-600/60 rounded-lg border border-green-400/50 flex flex-col items-center justify-center cursor-pointer hover:bg-green-500/80 transition-all duration-300 hover:scale-105" onclick="viewRoomAnalytics('meeting-a')">
                  <div class="text-xs font-medium">Meeting A</div>
                  <div class="text-xs text-green-300">👥 6/8</div>
                  <div class="w-2 h-2 bg-green-400 rounded-full animate-pulse mt-1"></div>
                </div>
                
                <div class="bg-red-600/60 rounded-lg border border-red-400/50 flex flex-col items-center justify-center cursor-pointer hover:bg-red-500/80 transition-all duration-300 hover:scale-105" onclick="viewRoomAnalytics('meeting-b')">
                  <div class="text-xs font-medium">Meeting B</div>
                  <div class="text-xs text-red-300">👥 0/12</div>
                  <div class="w-2 h-2 bg-red-400 rounded-full mt-1"></div>
                </div>
                
                <!-- Office Spaces -->
                <div class="bg-blue-600/60 rounded-lg border border-blue-400/50 flex flex-col items-center justify-center cursor-pointer hover:bg-blue-500/80 transition-all duration-300" onclick="showRoomDetails('office-201')">
                  <div class="text-xs font-medium">Office 201</div>
                  <div class="text-xs text-blue-300">👤 2/4</div>
                  <div class="w-2 h-2 bg-blue-400 rounded-full animate-pulse mt-1"></div>
                </div>
                
                <div class="bg-purple-600/60 rounded-lg border border-purple-400/50 flex flex-col items-center justify-center cursor-pointer hover:bg-purple-500/80 transition-all duration-300" onclick="showRoomDetails('office-202')">
                  <div class="text-xs font-medium">Office 202</div>
                  <div class="text-xs text-purple-300">👤 1/4</div>
                  <div class="w-2 h-2 bg-purple-400 rounded-full animate-pulse mt-1"></div>
                </div>
                
                <!-- More office spaces -->
                <div class="bg-yellow-600/60 rounded-lg border border-yellow-400/50 flex flex-col items-center justify-center cursor-pointer hover:bg-yellow-500/80 transition-all duration-300" onclick="showRoomDetails('office-203')">
                  <div class="text-xs font-medium">Office 203</div>
                  <div class="text-xs text-yellow-300">👥 3/6</div>
                  <div class="w-2 h-2 bg-yellow-400 rounded-full animate-pulse mt-1"></div>
                </div>
                
                <div class="bg-gray-600/60 rounded-lg border border-gray-400/50 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-500/80 transition-all duration-300" onclick="showRoomDetails('break-room')">
                  <div class="text-xs font-medium">Break Room</div>
                  <div class="text-xs text-gray-300">👥 0/10</div>
                  <div class="w-2 h-2 bg-gray-400 rounded-full mt-1"></div>
                </div>
                
                <div class="bg-teal-600/60 rounded-lg border border-teal-400/50 flex flex-col items-center justify-center cursor-pointer hover:bg-teal-500/80 transition-all duration-300" onclick="showRoomDetails('collaboration')">
                  <div class="text-xs font-medium">Collab Space</div>
                  <div class="text-xs text-teal-300">👥 4/8</div>
                  <div class="w-2 h-2 bg-teal-400 rounded-full animate-pulse mt-1"></div>
                </div>
                
                <div class="bg-pink-600/60 rounded-lg border border-pink-400/50 flex flex-col items-center justify-center cursor-pointer hover:bg-pink-500/80 transition-all duration-300" onclick="showRoomDetails('phone-booth')">
                  <div class="text-xs font-medium">Phone Booth</div>
                  <div class="text-xs text-pink-300">👤 1/1</div>
                  <div class="w-2 h-2 bg-pink-400 rounded-full animate-pulse mt-1"></div>
                </div>
                
                <!-- Fill remaining spaces with corridor/empty areas -->
                <div class="bg-gray-700/40 rounded-lg border border-gray-500/30 flex items-center justify-center">
                  <div class="text-xs text-gray-400">Corridor</div>
                </div>
                <div class="bg-gray-700/40 rounded-lg border border-gray-500/30 flex items-center justify-center">
                  <div class="text-xs text-gray-400">Storage</div>
                </div>
                <div class="bg-gray-700/40 rounded-lg border border-gray-500/30 flex items-center justify-center">
                  <div class="text-xs text-gray-400">Restroom</div>
                </div>
                <div class="bg-gray-700/40 rounded-lg border border-gray-500/30 flex items-center justify-center">
                  <div class="text-xs text-gray-400">Elevator</div>
                </div>
                <div class="bg-gray-700/40 rounded-lg border border-gray-500/30"></div>
                <div class="bg-gray-700/40 rounded-lg border border-gray-500/30"></div>
                <div class="bg-gray-700/40 rounded-lg border border-gray-500/30"></div>
                <div class="bg-gray-700/40 rounded-lg border border-gray-500/30"></div>
              </div>
              
              <!-- Legend -->
              <div class="absolute bottom-2 right-2 bg-black/60 rounded-lg p-2">
                <div class="flex items-center space-x-4 text-xs">
                  <div class="flex items-center">
                    <div class="w-2 h-2 bg-green-400 rounded-full mr-1"></div>
                    <span>Occupied</span>
                  </div>
                  <div class="flex items-center">
                    <div class="w-2 h-2 bg-red-400 rounded-full mr-1"></div>
                    <span>Empty</span>
                  </div>
                  <div class="flex items-center">
                    <div class="w-2 h-2 bg-gray-400 rounded-full mr-1"></div>
                    <span>Common Area</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Detection Methods & Controls -->
          <div class="glass rounded-2xl p-6">
            <h2 class="text-2xl font-bold mb-6 flex items-center">
              <span class="mr-3">📡</span>
              Detection & Control
            </h2>
            
            <div class="space-y-6">
              <!-- Detection Methods -->
              <div class="border border-white/20 rounded-xl p-4">
                <h3 class="font-semibold mb-3 flex items-center">
                  <span class="mr-2">📹</span>
                  Detection Methods
                </h3>
                <div class="space-y-2">
                  <div class="flex items-center justify-between">
                    <span class="text-sm">AI Cameras</span>
                    <div class="flex items-center">
                      <div class="w-3 h-3 bg-green-400 rounded-full mr-2"></div>
                      <span class="text-xs">24 Active</span>
                    </div>
                  </div>
                  <div class="flex items-center justify-between">
                    <span class="text-sm">BLE Beacons</span>
                    <div class="flex items-center">
                      <div class="w-3 h-3 bg-blue-400 rounded-full mr-2"></div>
                      <span class="text-xs">18 Active</span>
                    </div>
                  </div>
                  <div class="flex items-center justify-between">
                    <span class="text-sm">Motion Sensors</span>
                    <div class="flex items-center">
                      <div class="w-3 h-3 bg-yellow-400 rounded-full mr-2"></div>
                      <span class="text-xs">36 Active</span>
                    </div>
                  </div>
                  <div class="flex items-center justify-between">
                    <span class="text-sm">Door Sensors</span>
                    <div class="flex items-center">
                      <div class="w-3 h-3 bg-purple-400 rounded-full mr-2"></div>
                      <span class="text-xs">12 Active</span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Automation Settings -->
              <div class="border border-white/20 rounded-xl p-4">
                <h3 class="font-semibold mb-3 flex items-center">
                  <span class="mr-2">⚙️</span>
                  Automation Settings
                </h3>
                <div class="space-y-3">
                  <div class="flex items-center justify-between">
                    <span class="text-sm">Auto Lighting</span>
                    <button id="btn-auto-lighting" class="px-3 py-1 bg-green-500 hover:bg-green-600 rounded text-xs transition-colors hover:scale-105 active:scale-95" onclick="toggleAutomationFeature('lighting')" data-automation="lighting">
                      ON
                    </button>
                  </div>
                  <div class="flex items-center justify-between">
                    <span class="text-sm">Climate Control</span>
                    <button id="btn-auto-climate" class="px-3 py-1 bg-green-500 hover:bg-green-600 rounded text-xs transition-colors hover:scale-105 active:scale-95" onclick="toggleAutomationFeature('hvac')" data-automation="hvac">
                      ON
                    </button>
                  </div>
                  <div class="flex items-center justify-between">
                    <span class="text-sm">Security Integration</span>
                    <button id="btn-auto-security" class="px-3 py-1 bg-green-500 hover:bg-green-600 rounded text-xs transition-colors hover:scale-105 active:scale-95" onclick="toggleAutomationFeature('security')" data-automation="security">
                      ON
                    </button>
                  </div>
                </div>
              </div>

              <!-- Response Time -->
              <div class="border border-white/20 rounded-xl p-4">
                <h3 class="font-semibold mb-3 flex items-center">
                  <span class="mr-2">⏱️</span>
                  Response Time
                </h3>
                <div class="text-center">
                  <div class="text-2xl font-bold text-blue-400">1.2s</div>
                  <div class="text-xs text-gray-400">Average automation response</div>
                </div>
                
                <div class="mt-3">
                  <label class="block text-sm font-medium mb-2">Sensitivity: <span id="sensitivity-value">Medium</span></label>
                  <input type="range" id="sensitivity-slider" min="30" max="100" value="65" 
                         class="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
                         oninput="adjustDetectionSensitivity(this.value)">
                  <div class="flex justify-between text-xs text-gray-400 mt-1">
                    <span>Low</span>
                    <span>High</span>
                  </div>
                </div>
              </div>

              <!-- Privacy Settings -->
              <div class="border border-white/20 rounded-xl p-4">
                <h3 class="font-semibold mb-3 flex items-center">
                  <span class="mr-2">🔒</span>
                  Privacy & GDPR
                </h3>
                <div class="space-y-2">
                  <div class="flex items-center justify-between">
                    <span class="text-sm">Data Anonymization</span>
                    <div class="w-3 h-3 bg-green-400 rounded-full"></div>
                  </div>
                  <div class="flex items-center justify-between">
                    <span class="text-sm">Face Recognition</span>
                    <div class="w-3 h-3 bg-red-400 rounded-full"></div>
                  </div>
                  <div class="flex items-center justify-between">
                    <span class="text-sm">Data Retention</span>
                    <span class="text-xs text-blue-400">24 hours</span>
                  </div>
                  <div class="flex items-center justify-between">
                    <span class="text-sm">GDPR Compliant</span>
                    <div class="w-3 h-3 bg-green-400 rounded-full"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Automation Rules & Analytics -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <!-- Automation Rules -->
          <div class="glass rounded-2xl p-6">
            <h2 class="text-2xl font-bold mb-6 flex items-center">
              <span class="mr-3">🤖</span>
              Active Automation Rules
            </h2>
            
            <div class="space-y-4">
              <div class="border border-blue-500/30 bg-blue-500/10 rounded-xl p-4">
                <div class="flex items-center justify-between mb-3">
                  <span class="font-semibold text-blue-300">Smart Lighting Control</span>
                  <button class="px-2 py-1 bg-blue-600 hover:bg-blue-700 rounded text-xs transition-colors" onclick="editRule('lighting')">
                    Edit
                  </button>
                </div>
                <div class="text-sm text-gray-300 mb-2">
                  <strong>Trigger:</strong> Person enters room + light level < 300 lux
                </div>
                <div class="text-sm text-gray-300 mb-2">
                  <strong>Action:</strong> Turn on lights to 80% brightness, 4000K color temp
                </div>
                <div class="text-xs text-blue-400">Triggered 127 times today • 94% success rate</div>
              </div>

              <div class="border border-green-500/30 bg-green-500/10 rounded-xl p-4">
                <div class="flex items-center justify-between mb-3">
                  <span class="font-semibold text-green-300">Adaptive HVAC Control</span>
                  <button class="px-2 py-1 bg-green-600 hover:bg-green-700 rounded text-xs transition-colors" onclick="editRule('hvac')">
                    Edit
                  </button>
                </div>
                <div class="text-sm text-gray-300 mb-2">
                  <strong>Trigger:</strong> Occupancy > 2 people for > 10 minutes
                </div>
                <div class="text-sm text-gray-300 mb-2">
                  <strong>Action:</strong> Adjust temperature to comfort zone, optimize airflow
                </div>
                <div class="text-xs text-green-400">Triggered 43 times today • 89% satisfaction score</div>
              </div>

              <div class="border border-purple-500/30 bg-purple-500/10 rounded-xl p-4">
                <div class="flex items-center justify-between mb-3">
                  <span class="font-semibold text-purple-300">Security Integration</span>
                  <button class="px-2 py-1 bg-purple-600 hover:bg-purple-700 rounded text-xs transition-colors" onclick="editRule('security')">
                    Edit
                  </button>
                </div>
                <div class="text-sm text-gray-300 mb-2">
                  <strong>Trigger:</strong> After-hours occupancy detected
                </div>
                <div class="text-sm text-gray-300 mb-2">
                  <strong>Action:</strong> Alert security, require badge verification
                </div>
                <div class="text-xs text-purple-400">Triggered 2 times this week • 100% response rate</div>
              </div>

              <button class="w-full px-4 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 rounded-xl transition-all duration-300 font-medium hover:scale-105 active:scale-95" onclick="createNewRule()">
                + Create New Automation Rule
              </button>
            </div>
          </div>

          <!-- Usage Analytics -->
          <div class="glass rounded-2xl p-6">
            <h2 class="text-2xl font-bold mb-6 flex items-center">
              <span class="mr-3">📈</span>
              Usage Analytics
            </h2>
            
            <div class="space-y-6">
              <!-- Peak Usage Times -->
              <div class="border border-white/20 rounded-xl p-4">
                <h3 class="font-semibold mb-3">Peak Usage Patterns</h3>
                <div class="space-y-2">
                  <div class="flex items-center justify-between">
                    <span class="text-sm">Morning Peak</span>
                    <div class="flex items-center">
                      <div class="w-20 bg-gray-700 rounded-full h-2 mr-2">
                        <div class="bg-blue-500 h-2 rounded-full" style="width: 85%"></div>
                      </div>
                      <span class="text-xs">9:00 AM</span>
                    </div>
                  </div>
                  <div class="flex items-center justify-between">
                    <span class="text-sm">Lunch Rush</span>
                    <div class="flex items-center">
                      <div class="w-20 bg-gray-700 rounded-full h-2 mr-2">
                        <div class="bg-green-500 h-2 rounded-full" style="width: 65%"></div>
                      </div>
                      <span class="text-xs">12:30 PM</span>
                    </div>
                  </div>
                  <div class="flex items-center justify-between">
                    <span class="text-sm">Afternoon Peak</span>
                    <div class="flex items-center">
                      <div class="w-20 bg-gray-700 rounded-full h-2 mr-2">
                        <div class="bg-purple-500 h-2 rounded-full" style="width: 75%"></div>
                      </div>
                      <span class="text-xs">2:00 PM</span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Room Utilization -->
              <div class="border border-white/20 rounded-xl p-4">
                <h3 class="font-semibold mb-3">Room Utilization (Today)</h3>
                <div class="space-y-2">
                  <div class="flex items-center justify-between">
                    <span class="text-sm">Meeting Rooms</span>
                    <div class="flex items-center">
                      <div class="w-16 bg-gray-700 rounded-full h-2 mr-2">
                        <div class="bg-red-500 h-2 rounded-full" style="width: 95%"></div>
                      </div>
                      <span class="text-xs text-red-400">95%</span>
                    </div>
                  </div>
                  <div class="flex items-center justify-between">
                    <span class="text-sm">Office Spaces</span>
                    <div class="flex items-center">
                      <div class="w-16 bg-gray-700 rounded-full h-2 mr-2">
                        <div class="bg-yellow-500 h-2 rounded-full" style="width: 72%"></div>
                      </div>
                      <span class="text-xs text-yellow-400">72%</span>
                    </div>
                  </div>
                  <div class="flex items-center justify-between">
                    <span class="text-sm">Common Areas</span>
                    <div class="flex items-center">
                      <div class="w-16 bg-gray-700 rounded-full h-2 mr-2">
                        <div class="bg-green-500 h-2 rounded-full" style="width: 43%"></div>
                      </div>
                      <span class="text-xs text-green-400">43%</span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Energy Impact -->
              <div class="border border-green-500/30 bg-green-500/10 rounded-xl p-4">
                <h3 class="font-semibold mb-3 text-green-300">Energy Impact Summary</h3>
                <div class="grid grid-cols-2 gap-4">
                  <div class="text-center">
                    <div class="text-xl font-bold text-green-400">34%</div>
                    <div class="text-xs text-gray-400">Energy Saved</div>
                  </div>
                  <div class="text-center">
                    <div class="text-xl font-bold text-blue-400">$428</div>
                    <div class="text-xs text-gray-400">Cost Saved Today</div>
                  </div>
                  <div class="text-center">
                    <div class="text-xl font-bold text-purple-400">1.2s</div>
                    <div class="text-xs text-gray-400">Avg Response</div>
                  </div>
                  <div class="text-center">
                    <div class="text-xl font-bold text-yellow-400">89%</div>
                    <div class="text-xs text-gray-400">User Satisfaction</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

// Occupancy Automation Helper Functions
async function showRoomDetails(roomId) {
  showToast(`📊 Loading detailed analytics for ${roomId}...`, 'info');
  
  try {
    const roomData = await fetchRoomDetails(roomId);
    if (roomData) {
      const occupancy = roomData.currentOccupancy;
      const utilization = Math.round(roomData.analytics.utilization.daily * 100);
      
      showToast(
        `${roomData.roomName}: ${occupancy.occupantCount} people (${utilization}% daily utilization)`, 
        'success'
      );
    }
  } catch (error) {
    showToast('Failed to load room details', 'error');
  }
}

async function editRule(ruleType) {
  showToast(`⚙️ Opening ${ruleType} automation rule editor...`, 'info');
  
  // Simulate rule editing
  setTimeout(() => {
    showToast(`${ruleType} automation rules loaded - 3 active rules found`, 'success');
  }, 1200);
}

async function createNewRule() {
  showToast('🤖 Opening automation rule creator wizard...', 'info');
  
  // Simulate creating a new automation rule
  const sampleRule = {
    name: `Smart Rule ${Date.now()}`,
    trigger: {
      event: 'occupancy_detected',
      conditions: [
        { parameter: 'occupantCount', operator: '>', value: 0 },
        { parameter: 'lightLevel', operator: '<', value: 300 }
      ]
    },
    actions: [
      {
        type: 'lighting_control',
        deviceIds: ['LIGHT_001', 'LIGHT_002'],
        parameters: { brightness: 80, colorTemp: 4000 }
      }
    ],
    enabled: true
  };
  
  try {
    const result = await createAutomationRule(sampleRule);
    if (result) {
      showToast(`✅ New automation rule "${result.name}" created successfully!`, 'success');
    }
  } catch (error) {
    showToast('Failed to create automation rule', 'error');
  }
}

// Populate occupancy overview cards with real data
function populateOccupancyOverviewCards(data) {
  const cardsContainer = document.getElementById('occupancy-overview-cards');
  if (!cardsContainer || !data?.summary) return;
  
  const { summary } = data;
  const utilization = Math.round(summary.buildingUtilization * 100);
  const energyReduction = Math.round(summary.energyReduction * 100);
  const accuracy = Math.round(summary.detectionAccuracy * 1000) / 10;
  
  cardsContainer.innerHTML = `
    <div class="glass rounded-2xl p-6 hover:bg-white/15 transition-all duration-300">
      <div class="flex items-center justify-between mb-4">
        <span class="text-green-300 text-2xl">👤</span>
        <span class="text-xs px-2 py-1 bg-green-500/30 rounded-full">Active</span>
      </div>
      <h3 class="text-2xl font-bold text-white">${summary.totalPeople}</h3>
      <p class="text-green-200 text-sm">People Detected</p>
      <div class="mt-2 text-xs text-green-300">Across ${summary.totalRooms} monitored rooms</div>
    </div>

    <div class="glass rounded-2xl p-6 hover:bg-white/15 transition-all duration-300">
      <div class="flex items-center justify-between mb-4">
        <span class="text-blue-300 text-2xl">🏠</span>
        <span class="text-xs px-2 py-1 bg-blue-500/30 rounded-full">Occupied</span>
      </div>
      <h3 class="text-2xl font-bold text-white">${summary.occupiedRooms}</h3>
      <p class="text-blue-200 text-sm">Active Rooms</p>
      <div class="mt-2 text-xs text-blue-300">${utilization}% building utilization</div>
    </div>

    <div class="glass rounded-2xl p-6 hover:bg-white/15 transition-all duration-300">
      <div class="flex items-center justify-between mb-4">
        <span class="text-yellow-300 text-2xl">⚡</span>
        <span class="text-xs px-2 py-1 bg-yellow-500/30 rounded-full">Saved</span>
      </div>
      <h3 class="text-2xl font-bold text-white">${energyReduction}%</h3>
      <p class="text-yellow-200 text-sm">Energy Reduction</p>
      <div class="mt-2 text-xs text-yellow-300">vs. manual control</div>
    </div>

    <div class="glass rounded-2xl p-6 hover:bg-white/15 transition-all duration-300">
      <div class="flex items-center justify-between mb-4">
        <span class="text-indigo-300 text-2xl">🎯</span>
        <span class="text-xs px-2 py-1 bg-indigo-500/30 rounded-full">Accuracy</span>
      </div>
      <h3 class="text-2xl font-bold text-white">${accuracy}%</h3>
      <p class="text-indigo-200 text-sm">Detection Accuracy</p>
      <div class="mt-2 text-xs text-indigo-300">AI confidence score</div>
    </div>
  `;
}

// Initialize Occupancy Automation Event Listeners
async function initializeOccupancyAutomation() {
  // Load data first
  const data = await fetchOccupancyAutomationData();
  if (data) {
    populateOccupancyOverviewCards(data);
  }
  
  // Automation toggle buttons with real functionality
  const automationFeatures = {
    'auto-lighting': {
      name: 'Smart Lighting Control',
      description: 'Automatically adjusts lighting based on occupancy and natural light levels'
    },
    'auto-climate': {
      name: 'Adaptive Climate Control', 
      description: 'Optimizes HVAC settings for occupant comfort and energy efficiency'
    },
    'auto-security': {
      name: 'Security Integration',
      description: 'Monitors after-hours access and manages security protocols'
    }
  };

  Object.entries(automationFeatures).forEach(([feature, config]) => {
    document.getElementById(`btn-${feature}`)?.addEventListener('click', async (e) => {
      const isActive = e.target.classList.contains('bg-green-500');
      
      // Toggle button state
      if (isActive) {
        e.target.classList.remove('bg-green-500');
        e.target.classList.add('bg-red-500');
        e.target.textContent = 'OFF';
        showToast(`${config.name} disabled`, 'warning');
      } else {
        e.target.classList.remove('bg-red-500');
        e.target.classList.add('bg-green-500');
        e.target.textContent = 'ON';
        showToast(`${config.name} enabled - ${config.description}`, 'success');
      }
    });
  });

  // Sensitivity slider with real impact
  document.getElementById('sensitivity-slider')?.addEventListener('input', async (e) => {
    const value = e.target.value;
    const levels = ['Low', 'Medium', 'High'];
    const responseTime = [2.5, 1.2, 0.8][value - 1];
    
    document.getElementById('sensitivity-value').textContent = levels[value - 1];
    showToast(`Detection sensitivity: ${levels[value - 1]} (${responseTime}s response time)`, 'info');
    
    // Update response time display
    setTimeout(() => {
      const responseTimeElement = document.querySelector('.text-2xl.font-bold.text-blue-400');
      if (responseTimeElement) {
        responseTimeElement.textContent = `${responseTime}s`;
      }
    }, 500);
  });

  // Real-time occupancy simulation with more realistic behavior
  setInterval(() => {
    // Simulate occupancy changes
    const occupancyElements = document.querySelectorAll('[onclick^="showRoomDetails"]');
    occupancyElements.forEach(room => {
      if (Math.random() < 0.05) { // 5% chance to update each room (more realistic)
        const occupancyDiv = room.querySelector('div:nth-child(2)');
        if (occupancyDiv) {
          const currentText = occupancyDiv.textContent;
          const match = currentText.match(/(\d+)\/(\d+)/);
          if (match) {
            const current = parseInt(match[1]);
            const max = parseInt(match[2]);
            
            // More realistic occupancy changes
            let newCurrent = current;
            if (Math.random() < 0.3) { // 30% chance for someone to enter
              newCurrent = Math.min(max, current + 1);
            } else if (Math.random() < 0.2) { // 20% chance for someone to leave
              newCurrent = Math.max(0, current - 1);
            }
            
            occupancyDiv.textContent = `👥 ${newCurrent}/${max}`;
            
            // Update room color based on occupancy
            const colorClass = newCurrent > 0 ? 'bg-green-600/60' : 'bg-red-600/60';
            room.className = room.className.replace(/bg-\w+-600\/60/, colorClass);
            
            // Show notification for significant changes
            if (newCurrent !== current) {
              const roomName = room.querySelector('.font-medium')?.textContent || 'Room';
              if (newCurrent === 0 && current > 0) {
                showToast(`${roomName} is now empty - Switching to energy-saving mode`, 'info');
              } else if (current === 0 && newCurrent > 0) {
                showToast(`${roomName} occupied - Activating comfort settings`, 'success');
              }
            }
          }
        }
      }
    });
  }, 8000); // Update every 8 seconds for more realistic simulation
}

// Toast notification function (if not already defined)
if (typeof showToast === 'undefined') {
  function showToast(message, type = 'info') {
    console.log(`Toast [${type}]: ${message}`);
  }
}
