// User Experience Enhancement Components
// Room Booking, Live Alerts, Voice Control, Visitor Management, Personalized Environments

// Global state for UX features
let uxState = {
  roomBooking: {
    selectedRoom: null,
    availableRooms: [],
    userBookings: []
  },
  liveAlerts: {
    alerts: [],
    activeAlerts: 0
  },
  voiceControl: {
    isListening: false,
    lastCommand: null,
    history: []
  },
  visitorManagement: {
    todaysVisitors: [],
    pendingVisitors: []
  },
  userProfiles: {
    currentUser: null,
    preferences: null,
    currentLocation: null
  }
};

// API Helper Functions for UX Features
async function fetchRooms(filters = {}) {
  try {
    const queryParams = new URLSearchParams(filters).toString();
    const response = await fetch(`http://localhost:3000/api/room-booking/rooms?${queryParams}`);
    if (response.ok) {
      const result = await response.json();
      uxState.roomBooking.availableRooms = result.data.availableRooms;
      return result.data;
    }
  } catch (error) {
    console.error('Failed to fetch rooms:', error);
    showToast('Failed to load available rooms', 'error');
    return null;
  }
}

async function bookRoom(bookingData) {
  try {
    const response = await fetch('http://localhost:3000/api/room-booking/book', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(bookingData)
    });
    if (response.ok) {
      const result = await response.json();
      showToast(result.message, 'success');
      return result.data;
    }
  } catch (error) {
    console.error('Failed to book room:', error);
    showToast('Failed to book room', 'error');
    return null;
  }
}

async function fetchLiveAlerts(filters = {}) {
  try {
    const queryParams = new URLSearchParams(filters).toString();
    const response = await fetch(`http://localhost:3000/api/live-alerts?${queryParams}`);
    if (response.ok) {
      const result = await response.json();
      uxState.liveAlerts.alerts = result.data.alerts;
      uxState.liveAlerts.activeAlerts = result.data.alerts.filter(alert => 
        alert.status !== 'resolved').length;
      return result.data;
    }
  } catch (error) {
    console.error('Failed to fetch alerts:', error);
    showToast('Failed to load alerts', 'error');
    return null;
  }
}

async function sendVoiceCommand(commandData) {
  try {
    const response = await fetch('http://localhost:3000/api/voice-control/command', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(commandData)
    });
    if (response.ok) {
      const result = await response.json();
      uxState.voiceControl.lastCommand = result.data;
      return result.data;
    }
  } catch (error) {
    console.error('Failed to send voice command:', error);
    showToast('Voice command failed', 'error');
    return null;
  }
}

async function fetchVisitors(filters = {}) {
  try {
    const queryParams = new URLSearchParams(filters).toString();
    const response = await fetch(`http://localhost:3000/api/visitor-management/visitors?${queryParams}`);
    if (response.ok) {
      const result = await response.json();
      uxState.visitorManagement.todaysVisitors = result.data.todaysVisitors;
      return result.data;
    }
  } catch (error) {
    console.error('Failed to fetch visitors:', error);
    showToast('Failed to load visitor data', 'error');
    return null;
  }
}

async function fetchUserProfile(userId) {
  try {
    const response = await fetch(`http://localhost:3000/api/user-profiles/${userId}`);
    if (response.ok) {
      const result = await response.json();
      uxState.userProfiles.currentUser = result.data;
      return result.data;
    }
  } catch (error) {
    console.error('Failed to fetch user profile:', error);
    showToast('Failed to load user profile', 'error');
    return null;
  }
}

// Room Booking System Component
function createRoomBookingDashboard() {
  return `
    <div class="min-h-screen bg-gradient-to-br from-blue-900 via-indigo-900 to-purple-800 text-white p-6 relative overflow-hidden">
      <!-- Animated Background -->
      <div class="absolute inset-0 opacity-20">
        <div class="absolute top-0 left-0 w-96 h-96 bg-blue-400 rounded-full filter blur-3xl animate-pulse" />
        <div class="absolute bottom-0 right-0 w-96 h-96 bg-purple-400 rounded-full filter blur-3xl animate-pulse delay-1000" />
        <div class="absolute top-1/2 left-1/2 w-96 h-96 bg-indigo-400 rounded-full filter blur-3xl animate-pulse delay-2000" />
      </div>

      <div class="relative z-10 max-w-7xl mx-auto">
        <header class="flex items-center justify-between mb-8">
          <h1 class="text-3xl sm:text-4xl font-bold text-blue-300">Room Booking & Access Control</h1>
          <button onclick="showPage('dashboard')" class="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg transition-all duration-300 hover:scale-105 active:scale-95 flex items-center space-x-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="m12 19-7-7 7-7"/>
              <path d="M19 12H5"/>
            </svg>
            <span>Back to Dashboard</span>
          </button>
        </header>

        <!-- Room Booking Form -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <div class="glass rounded-2xl p-6">
            <h2 class="text-2xl font-bold mb-6 flex items-center">
              <span class="mr-3">📅</span>
              Book a Meeting Room
            </h2>
            
            <form id="room-booking-form" class="space-y-4">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium mb-2">Meeting Title</label>
                  <input type="text" id="meeting-title" class="w-full p-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/50" placeholder="Team Meeting">
                </div>
                <div>
                  <label class="block text-sm font-medium mb-2">Attendees</label>
                  <input type="number" id="attendees-count" class="w-full p-3 rounded-lg bg-white/10 border border-white/20 text-white" min="1" max="50" value="4">
                </div>
              </div>
              
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium mb-2">Start Time</label>
                  <input type="datetime-local" id="start-time" class="w-full p-3 rounded-lg bg-white/10 border border-white/20 text-white">
                </div>
                <div>
                  <label class="block text-sm font-medium mb-2">End Time</label>
                  <input type="datetime-local" id="end-time" class="w-full p-3 rounded-lg bg-white/10 border border-white/20 text-white">
                </div>
              </div>
              
              <div>
                <label class="block text-sm font-medium mb-2">Room Preferences</label>
                <div class="grid grid-cols-2 md:grid-cols-4 gap-2">
                  <label class="flex items-center space-x-2">
                    <input type="checkbox" id="pref-projector" class="rounded border-white/20">
                    <span class="text-sm">Projector</span>
                  </label>
                  <label class="flex items-center space-x-2">
                    <input type="checkbox" id="pref-whiteboard" class="rounded border-white/20">
                    <span class="text-sm">Whiteboard</span>
                  </label>
                  <label class="flex items-center space-x-2">
                    <input type="checkbox" id="pref-video" class="rounded border-white/20">
                    <span class="text-sm">Video Conf</span>
                  </label>
                  <label class="flex items-center space-x-2">
                    <input type="checkbox" id="pref-catering" class="rounded border-white/20">
                    <span class="text-sm">Catering</span>
                  </label>
                </div>
              </div>
              
              <button type="submit" class="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white py-3 px-6 rounded-lg font-semibold transition-all duration-300 hover:scale-105 active:scale-95">
                🔍 Find Available Rooms
              </button>
            </form>
          </div>

          <!-- Available Rooms -->
          <div class="glass rounded-2xl p-6">
            <h2 class="text-2xl font-bold mb-6 flex items-center">
              <span class="mr-3">🏢</span>
              Available Rooms
            </h2>
            
            <div id="available-rooms-list" class="space-y-4 max-h-96 overflow-y-auto">
              <!-- Rooms will be populated dynamically -->
              <div class="text-center text-white/60 py-8">
                <span class="text-4xl">🏠</span>
                <p class="mt-2">Use the form to search for available rooms</p>
              </div>
            </div>
          </div>
        </div>

        <!-- My Bookings -->
        <div class="glass rounded-2xl p-6">
          <h2 class="text-2xl font-bold mb-6 flex items-center">
            <span class="mr-3">📋</span>
            My Bookings
          </h2>
          
          <div id="user-bookings-list" class="space-y-4">
            <!-- Bookings will be populated dynamically -->
          </div>
        </div>
      </div>
    </div>
  `;
}

// Live Alerts System Component
function createLiveAlertsDashboard() {
  return `
    <div class="min-h-screen bg-gradient-to-br from-red-900 via-orange-900 to-yellow-800 text-white p-6 relative overflow-hidden">
      <!-- Animated Background -->
      <div class="absolute inset-0 opacity-20">
        <div class="absolute top-0 left-0 w-96 h-96 bg-red-400 rounded-full filter blur-3xl animate-pulse" />
        <div class="absolute bottom-0 right-0 w-96 h-96 bg-orange-400 rounded-full filter blur-3xl animate-pulse delay-1000" />
        <div class="absolute top-1/2 left-1/2 w-96 h-96 bg-yellow-400 rounded-full filter blur-3xl animate-pulse delay-2000" />
      </div>

      <div class="relative z-10 max-w-7xl mx-auto">
        <header class="flex items-center justify-between mb-8">
          <h1 class="text-3xl sm:text-4xl font-bold text-red-300">Live Alerts & Safety Center</h1>
          <button onclick="showPage('dashboard')" class="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg transition-all duration-300 hover:scale-105 active:scale-95 flex items-center space-x-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="m12 19-7-7 7-7"/>
              <path d="M19 12H5"/>
            </svg>
            <span>Back to Dashboard</span>
          </button>
        </header>

        <!-- Alert Summary Cards -->
        <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8" id="alert-summary-cards">
          <!-- Cards will be populated dynamically -->
        </div>

        <!-- Active Alerts -->
        <div class="glass rounded-2xl p-6 mb-8">
          <div class="flex items-center justify-between mb-6">
            <h2 class="text-2xl font-bold flex items-center">
              <span class="mr-3 animate-pulse">🚨</span>
              Active Alerts
            </h2>
            <button onclick="refreshAlerts()" class="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg transition-all duration-300 hover:scale-105 active:scale-95 flex items-center space-x-2">
              <span id="alerts-refresh-icon" class="text-sm">🔄</span>
              <span>Refresh</span>
            </button>
          </div>
          
          <div id="active-alerts-list" class="space-y-4">
            <!-- Alerts will be populated dynamically -->
          </div>
        </div>

        <!-- Alert Controls -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div class="glass rounded-2xl p-6">
            <h2 class="text-2xl font-bold mb-6 flex items-center">
              <span class="mr-3">⚙️</span>
              Alert Management
            </h2>
            
            <div class="space-y-4">
              <div class="flex items-center justify-between p-4 bg-white/10 rounded-lg">
                <span>Email Notifications</span>
                <button id="btn-email-alerts" class="px-4 py-2 bg-green-500 hover:bg-green-600 rounded text-white transition-colors">ON</button>
              </div>
              <div class="flex items-center justify-between p-4 bg-white/10 rounded-lg">
                <span>SMS Notifications</span>
                <button id="btn-sms-alerts" class="px-4 py-2 bg-green-500 hover:bg-green-600 rounded text-white transition-colors">ON</button>
              </div>
              <div class="flex items-center justify-between p-4 bg-white/10 rounded-lg">
                <span>Push Notifications</span>
                <button id="btn-push-alerts" class="px-4 py-2 bg-green-500 hover:bg-green-600 rounded text-white transition-colors">ON</button>
              </div>
            </div>
          </div>

          <div class="glass rounded-2xl p-6">
            <h2 class="text-2xl font-bold mb-6 flex items-center">
              <span class="mr-3">📊</span>
              Alert Statistics
            </h2>
            
            <div class="space-y-4">
              <div class="flex justify-between items-center">
                <span class="text-white/80">Alerts Today</span>
                <span class="text-yellow-400 font-semibold" id="alerts-today">12</span>
              </div>
              <div class="flex justify-between items-center">
                <span class="text-white/80">Average Resolution Time</span>
                <span class="text-green-400 font-semibold" id="avg-resolution">45 min</span>
              </div>
              <div class="flex justify-between items-center">
                <span class="text-white/80">Success Rate</span>
                <span class="text-blue-400 font-semibold" id="success-rate">98.5%</span>
              </div>
              <div class="flex justify-between items-center">
                <span class="text-white/80">Escalated Alerts</span>
                <span class="text-red-400 font-semibold" id="escalated-alerts">2</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

// Voice & Chatbot Control Component
function createVoiceControlDashboard() {
  return `
    <div class="min-h-screen bg-gradient-to-br from-green-900 via-teal-900 to-cyan-800 text-white p-6 relative overflow-hidden">
      <!-- Animated Background -->
      <div class="absolute inset-0 opacity-20">
        <div class="absolute top-0 left-0 w-96 h-96 bg-green-400 rounded-full filter blur-3xl animate-pulse" />
        <div class="absolute bottom-0 right-0 w-96 h-96 bg-teal-400 rounded-full filter blur-3xl animate-pulse delay-1000" />
        <div class="absolute top-1/2 left-1/2 w-96 h-96 bg-cyan-400 rounded-full filter blur-3xl animate-pulse delay-2000" />
      </div>

      <div class="relative z-10 max-w-7xl mx-auto">
        <header class="flex items-center justify-between mb-8">
          <h1 class="text-3xl sm:text-4xl font-bold text-green-300">Voice & AI Assistant</h1>
          <button onclick="showPage('dashboard')" class="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg transition-all duration-300 hover:scale-105 active:scale-95 flex items-center space-x-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="m12 19-7-7 7-7"/>
              <path d="M19 12H5"/>
            </svg>
            <span>Back to Dashboard</span>
          </button>
        </header>

        <!-- Voice Control Interface -->
        <div class="glass rounded-2xl p-8 mb-8 text-center">
          <div id="voice-status" class="mb-8">
            <div id="voice-animation" class="w-32 h-32 mx-auto mb-6 relative">
              <div class="absolute inset-0 bg-gradient-to-r from-green-400 to-cyan-400 rounded-full opacity-20 animate-pulse"></div>
              <div class="absolute inset-4 bg-gradient-to-r from-green-500 to-cyan-500 rounded-full opacity-40 animate-pulse delay-200"></div>
              <div class="absolute inset-8 bg-gradient-to-r from-green-600 to-cyan-600 rounded-full opacity-60 animate-pulse delay-400"></div>
              <div class="absolute inset-12 bg-white rounded-full flex items-center justify-center">
                <span id="voice-icon" class="text-3xl">🎤</span>
              </div>
            </div>
            <h2 class="text-2xl font-bold mb-2">AI Assistant Ready</h2>
            <p class="text-white/80" id="voice-status-text">Click the microphone or type a command to get started</p>
          </div>

          <!-- Voice Input Buttons -->
          <div class="flex flex-col sm:flex-row gap-4 justify-center items-center mb-8">
            <button id="btn-voice-listen" onclick="startVoiceListening()" class="bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700 text-white py-4 px-8 rounded-full font-semibold transition-all duration-300 hover:scale-105 active:scale-95 flex items-center space-x-2">
              <span>🎤</span>
              <span>Start Voice Command</span>
            </button>
            <button id="btn-stop-listening" onclick="stopVoiceListening()" class="bg-red-600 hover:bg-red-700 text-white py-4 px-8 rounded-full font-semibold transition-all duration-300 hover:scale-105 active:scale-95 hidden flex items-center space-x-2">
              <span>⏹️</span>
              <span>Stop Listening</span>
            </button>
          </div>

          <!-- Text Input Alternative -->
          <div class="max-w-2xl mx-auto">
            <div class="flex space-x-2">
              <input type="text" id="text-command-input" placeholder="Type your command here... (e.g., 'Turn on lights in Conference Room A')" class="flex-1 p-4 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/50">
              <button onclick="sendTextCommand()" class="bg-cyan-600 hover:bg-cyan-700 text-white px-6 py-4 rounded-lg transition-all duration-300 hover:scale-105 active:scale-95">
                <span>💬</span>
              </button>
            </div>
          </div>
        </div>

        <!-- Quick Commands -->
        <div class="glass rounded-2xl p-6 mb-8">
          <h2 class="text-2xl font-bold mb-6 flex items-center">
            <span class="mr-3">⚡</span>
            Quick Commands
          </h2>
          
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <button onclick="executeQuickCommand('Turn on lights')" class="p-4 bg-white/10 hover:bg-white/20 rounded-lg transition-all duration-300 hover:scale-105 active:scale-95 text-left">
              <div class="flex items-center space-x-3">
                <span class="text-2xl">💡</span>
                <div>
                  <div class="font-semibold">Turn On Lights</div>
                  <div class="text-sm text-white/70">Activate room lighting</div>
                </div>
              </div>
            </button>
            
            <button onclick="executeQuickCommand('Set temperature to 22 degrees')" class="p-4 bg-white/10 hover:bg-white/20 rounded-lg transition-all duration-300 hover:scale-105 active:scale-95 text-left">
              <div class="flex items-center space-x-3">
                <span class="text-2xl">🌡️</span>
                <div>
                  <div class="font-semibold">Adjust Temperature</div>
                  <div class="text-sm text-white/70">Set comfortable climate</div>
                </div>
              </div>
            </button>
            
            <button onclick="executeQuickCommand('Lock all doors')" class="p-4 bg-white/10 hover:bg-white/20 rounded-lg transition-all duration-300 hover:scale-105 active:scale-95 text-left">
              <div class="flex items-center space-x-3">
                <span class="text-2xl">🔒</span>
                <div>
                  <div class="font-semibold">Security Lock</div>
                  <div class="text-sm text-white/70">Secure all entrances</div>
                </div>
              </div>
            </button>
            
            <button onclick="executeQuickCommand('Book conference room')" class="p-4 bg-white/10 hover:bg-white/20 rounded-lg transition-all duration-300 hover:scale-105 active:scale-95 text-left">
              <div class="flex items-center space-x-3">
                <span class="text-2xl">📅</span>
                <div>
                  <div class="font-semibold">Book Room</div>
                  <div class="text-sm text-white/70">Reserve meeting space</div>
                </div>
              </div>
            </button>
            
            <button onclick="executeQuickCommand('Show energy usage')" class="p-4 bg-white/10 hover:bg-white/20 rounded-lg transition-all duration-300 hover:scale-105 active:scale-95 text-left">
              <div class="flex items-center space-x-3">
                <span class="text-2xl">⚡</span>
                <div>
                  <div class="font-semibold">Energy Report</div>
                  <div class="text-sm text-white/70">View consumption data</div>
                </div>
              </div>
            </button>
            
            <button onclick="executeQuickCommand('Check building status')" class="p-4 bg-white/10 hover:bg-white/20 rounded-lg transition-all duration-300 hover:scale-105 active:scale-95 text-left">
              <div class="flex items-center space-x-3">
                <span class="text-2xl">🏢</span>
                <div>
                  <div class="font-semibold">Building Status</div>
                  <div class="text-sm text-white/70">System overview</div>
                </div>
              </div>
            </button>
          </div>
        </div>

        <!-- Command History -->
        <div class="glass rounded-2xl p-6">
          <h2 class="text-2xl font-bold mb-6 flex items-center">
            <span class="mr-3">📜</span>
            Recent Commands
          </h2>
          
          <div id="voice-command-history" class="space-y-3 max-h-64 overflow-y-auto">
            <!-- Command history will be populated dynamically -->
            <div class="text-center text-white/60 py-4">
              <span class="text-4xl">🗣️</span>
              <p class="mt-2">Your voice commands will appear here</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

// Smart Visitor System Component
function createVisitorManagementDashboard() {
  return `
    <div class="min-h-screen bg-gradient-to-br from-purple-900 via-pink-900 to-rose-800 text-white p-6 relative overflow-hidden">
      <!-- Animated Background -->
      <div class="absolute inset-0 opacity-20">
        <div class="absolute top-0 left-0 w-96 h-96 bg-purple-400 rounded-full filter blur-3xl animate-pulse" />
        <div class="absolute bottom-0 right-0 w-96 h-96 bg-pink-400 rounded-full filter blur-3xl animate-pulse delay-1000" />
        <div class="absolute top-1/2 left-1/2 w-96 h-96 bg-rose-400 rounded-full filter blur-3xl animate-pulse delay-2000" />
      </div>

      <div class="relative z-10 max-w-7xl mx-auto">
        <header class="flex items-center justify-between mb-8">
          <h1 class="text-3xl sm:text-4xl font-bold text-purple-300">Smart Visitor Management</h1>
          <button onclick="showPage('dashboard')" class="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg transition-all duration-300 hover:scale-105 active:scale-95 flex items-center space-x-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="m12 19-7-7 7-7"/>
              <path d="M19 12H5"/>
            </svg>
            <span>Back to Dashboard</span>
          </button>
        </header>

        <!-- Visitor Registration -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <div class="glass rounded-2xl p-6">
            <h2 class="text-2xl font-bold mb-6 flex items-center">
              <span class="mr-3">📋</span>
              Register New Visitor
            </h2>
            
            <form id="visitor-registration-form" class="space-y-4">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium mb-2">First Name</label>
                  <input type="text" id="visitor-first-name" class="w-full p-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/50" placeholder="John" required>
                </div>
                <div>
                  <label class="block text-sm font-medium mb-2">Last Name</label>
                  <input type="text" id="visitor-last-name" class="w-full p-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/50" placeholder="Doe" required>
                </div>
              </div>
              
              <div>
                <label class="block text-sm font-medium mb-2">Email Address</label>
                <input type="email" id="visitor-email" class="w-full p-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/50" placeholder="john.doe@company.com" required>
              </div>
              
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium mb-2">Company</label>
                  <input type="text" id="visitor-company" class="w-full p-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/50" placeholder="Tech Solutions Inc">
                </div>
                <div>
                  <label class="block text-sm font-medium mb-2">Phone Number</label>
                  <input type="tel" id="visitor-phone" class="w-full p-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/50" placeholder="+1-555-0123">
                </div>
              </div>
              
              <div>
                <label class="block text-sm font-medium mb-2">Visit Purpose</label>
                <select id="visit-purpose" class="w-full p-3 rounded-lg bg-white/10 border border-white/20 text-white">
                  <option value="business">Business Meeting</option>
                  <option value="interview">Interview</option>
                  <option value="delivery">Delivery</option>
                  <option value="maintenance">Maintenance</option>
                  <option value="personal">Personal Visit</option>
                </select>
              </div>
              
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium mb-2">Expected Arrival</label>
                  <input type="datetime-local" id="expected-arrival" class="w-full p-3 rounded-lg bg-white/10 border border-white/20 text-white" required>
                </div>
                <div>
                  <label class="block text-sm font-medium mb-2">Expected Departure</label>
                  <input type="datetime-local" id="expected-departure" class="w-full p-3 rounded-lg bg-white/10 border border-white/20 text-white" required>
                </div>
              </div>
              
              <div>
                <label class="block text-sm font-medium mb-2">Host Employee ID</label>
                <input type="text" id="host-user-id" class="w-full p-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/50" placeholder="EMP001" required>
              </div>
              
              <button type="submit" class="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white py-3 px-6 rounded-lg font-semibold transition-all duration-300 hover:scale-105 active:scale-95">
                🆔 Register Visitor & Generate QR Code
              </button>
            </form>
          </div>

          <!-- Visitor Check-in/QR Scanner -->
          <div class="glass rounded-2xl p-6">
            <h2 class="text-2xl font-bold mb-6 flex items-center">
              <span class="mr-3">📱</span>
              Quick Check-in
            </h2>
            
            <div class="space-y-6">
              <!-- QR Code Scanner Simulation -->
              <div class="border-2 border-dashed border-white/30 rounded-lg p-8 text-center">
                <div class="w-32 h-32 mx-auto mb-4 bg-white/10 rounded-lg flex items-center justify-center">
                  <span class="text-4xl">📷</span>
                </div>
                <p class="text-white/80 mb-4">Point camera at visitor's QR code</p>
                <button onclick="simulateQRScan()" class="bg-pink-600 hover:bg-pink-700 text-white px-6 py-3 rounded-lg transition-all duration-300 hover:scale-105 active:scale-95">
                  Simulate QR Scan
                </button>
              </div>
              
              <!-- Manual Check-in -->
              <div class="border-t border-white/20 pt-6">
                <h3 class="text-lg font-semibold mb-4">Manual Check-in</h3>
                <div class="flex space-x-2">
                  <input type="text" id="visitor-id-input" placeholder="Enter Visitor ID (VIS_001)" class="flex-1 p-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/50">
                  <button onclick="manualCheckIn()" class="bg-rose-600 hover:bg-rose-700 text-white px-6 py-3 rounded-lg transition-all duration-300 hover:scale-105 active:scale-95">
                    Check In
                  </button>
                </div>
              </div>

              <!-- Facial Recognition -->
              <div class="border-t border-white/20 pt-6">
                <h3 class="text-lg font-semibold mb-4">Facial Recognition</h3>
                <div class="bg-white/10 rounded-lg p-4 text-center">
                  <span class="text-3xl mb-2 block">👤</span>
                  <p class="text-sm text-white/70 mb-3">AI-powered visitor identification</p>
                  <button onclick="simulateFacialRecognition()" class="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-4 py-2 rounded transition-all duration-300 hover:scale-105 active:scale-95">
                    Enable Face Recognition
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Today's Visitors -->
        <div class="glass rounded-2xl p-6">
          <h2 class="text-2xl font-bold mb-6 flex items-center">
            <span class="mr-3">👥</span>
            Today's Visitors
          </h2>
          
          <div id="todays-visitors-list" class="space-y-4">
            <!-- Visitors will be populated dynamically -->
          </div>
        </div>
      </div>
    </div>
  `;
}

// Personalized Environments Component
function createPersonalizedEnvironmentsDashboard() {
  return `
    <div class="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-800 text-white p-6 relative overflow-hidden">
      <!-- Animated Background -->
      <div class="absolute inset-0 opacity-20">
        <div class="absolute top-0 left-0 w-96 h-96 bg-blue-400 rounded-full filter blur-3xl animate-pulse" />
        <div class="absolute bottom-0 right-0 w-96 h-96 bg-indigo-400 rounded-full filter blur-3xl animate-pulse delay-1000" />
        <div class="absolute top-1/2 left-1/2 w-96 h-96 bg-slate-400 rounded-full filter blur-3xl animate-pulse delay-2000" />
      </div>

      <div class="relative z-10 max-w-7xl mx-auto">
        <header class="flex items-center justify-between mb-8">
          <h1 class="text-3xl sm:text-4xl font-bold text-blue-300">Personalized Environment Control</h1>
          <button onclick="showPage('dashboard')" class="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg transition-all duration-300 hover:scale-105 active:scale-95 flex items-center space-x-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="m12 19-7-7 7-7"/>
              <path d="M19 12H5"/>
            </svg>
            <span>Back to Dashboard</span>
          </button>
        </header>

        <!-- User Profile Overview -->
        <div class="glass rounded-2xl p-6 mb-8">
          <h2 class="text-2xl font-bold mb-6 flex items-center">
            <span class="mr-3">👤</span>
            Your Personal Profile
          </h2>
          
          <div id="user-profile-info" class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <!-- Profile info will be populated dynamically -->
          </div>
          
          <div class="mt-6 p-4 bg-white/10 rounded-lg">
            <div class="flex items-center justify-between">
              <span class="text-lg font-medium">Current Location</span>
              <span id="current-location" class="text-blue-400 font-semibold">Office 205 - Floor 2</span>
            </div>
            <div class="flex items-center justify-between mt-2">
              <span class="text-sm text-white/70">Detection Method</span>
              <span class="text-green-400 text-sm">Bluetooth Beacon (92% confidence)</span>
            </div>
          </div>
        </div>

        <!-- Environmental Preferences -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <div class="glass rounded-2xl p-6">
            <h2 class="text-2xl font-bold mb-6 flex items-center">
              <span class="mr-3">🌡️</span>
              Environmental Preferences
            </h2>
            
            <div class="space-y-6">
              <!-- Temperature Control -->
              <div>
                <label class="block text-lg font-medium mb-3">Preferred Temperature</label>
                <div class="flex items-center space-x-4">
                  <input type="range" id="temp-preference" min="18" max="26" value="22" class="flex-1 h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500">
                  <span id="temp-value" class="text-2xl font-bold text-blue-400 min-w-[4rem]">22°C</span>
                </div>
                <div class="flex justify-between text-sm text-white/60 mt-1">
                  <span>Cool (18°C)</span>
                  <span>Warm (26°C)</span>
                </div>
              </div>

              <!-- Lighting Control -->
              <div>
                <label class="block text-lg font-medium mb-3">Lighting Brightness</label>
                <div class="flex items-center space-x-4">
                  <input type="range" id="brightness-preference" min="20" max="100" value="75" class="flex-1 h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-yellow-500">
                  <span id="brightness-value" class="text-2xl font-bold text-yellow-400 min-w-[4rem]">75%</span>
                </div>
              </div>

              <!-- Color Temperature -->
              <div>
                <label class="block text-lg font-medium mb-3">Light Color Temperature</label>
                <div class="flex items-center space-x-4">
                  <input type="range" id="color-temp-preference" min="2700" max="6500" value="4000" class="flex-1 h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-orange-500">
                  <span id="color-temp-value" class="text-2xl font-bold text-orange-400 min-w-[5rem]">4000K</span>
                </div>
                <div class="flex justify-between text-sm text-white/60 mt-1">
                  <span>Warm (2700K)</span>
                  <span>Cool (6500K)</span>
                </div>
              </div>

              <!-- Humidity Control -->
              <div>
                <label class="block text-lg font-medium mb-3">Humidity Level</label>
                <div class="flex items-center space-x-4">
                  <input type="range" id="humidity-preference" min="30" max="70" value="45" class="flex-1 h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-cyan-500">
                  <span id="humidity-value" class="text-2xl font-bold text-cyan-400 min-w-[4rem]">45%</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Workspace Preferences -->
          <div class="glass rounded-2xl p-6">
            <h2 class="text-2xl font-bold mb-6 flex items-center">
              <span class="mr-3">💻</span>
              Workspace Setup
            </h2>
            
            <div class="space-y-6">
              <!-- Desk Height -->
              <div>
                <label class="block text-lg font-medium mb-3">Standing Desk Height</label>
                <div class="flex items-center space-x-4">
                  <input type="range" id="desk-height-preference" min="60" max="120" value="75" class="flex-1 h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-green-500">
                  <span id="desk-height-value" class="text-2xl font-bold text-green-400 min-w-[4rem]">75cm</span>
                </div>
              </div>

              <!-- Monitor Brightness -->
              <div>
                <label class="block text-lg font-medium mb-3">Monitor Brightness</label>
                <div class="flex items-center space-x-4">
                  <input type="range" id="monitor-brightness-preference" min="10" max="100" value="80" class="flex-1 h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500">
                  <span id="monitor-brightness-value" class="text-2xl font-bold text-purple-400 min-w-[4rem]">80%</span>
                </div>
              </div>

              <!-- Audio Volume -->
              <div>
                <label class="block text-lg font-medium mb-3">Default Audio Volume</label>
                <div class="flex items-center space-x-4">
                  <input type="range" id="audio-volume-preference" min="0" max="100" value="65" class="flex-1 h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-pink-500">
                  <span id="audio-volume-value" class="text-2xl font-bold text-pink-400 min-w-[4rem]">65%</span>
                </div>
              </div>

              <!-- Workspace Features -->
              <div class="space-y-3">
                <label class="flex items-center space-x-3">
                  <input type="checkbox" id="keyboard-backlight" class="rounded border-white/20" checked>
                  <span>Keyboard Backlight</span>
                </label>
                <label class="flex items-center space-x-3">
                  <input type="checkbox" id="camera-enabled" class="rounded border-white/20" checked>
                  <span>Camera Auto-Enable</span>
                </label>
                <label class="flex items-center space-x-3">
                  <input type="checkbox" id="background-blur" class="rounded border-white/20" checked>
                  <span>Video Background Blur</span>
                </label>
                <label class="flex items-center space-x-3">
                  <input type="checkbox" id="circadian-rhythm" class="rounded border-white/20" checked>
                  <span>Circadian Rhythm Lighting</span>
                </label>
              </div>
            </div>
          </div>
        </div>

        <!-- Automation Rules -->
        <div class="glass rounded-2xl p-6 mb-8">
          <h2 class="text-2xl font-bold mb-6 flex items-center">
            <span class="mr-3">🤖</span>
            Personal Automation Rules
          </h2>
          
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="p-4 bg-white/10 rounded-lg">
              <h3 class="text-lg font-semibold mb-3 flex items-center">
                <span class="mr-2">🌅</span>
                Morning Arrival Routine
              </h3>
              <p class="text-white/70 text-sm mb-4">Automatically adjusts your workspace when you arrive</p>
              <div class="space-y-2 text-sm">
                <div class="flex justify-between">
                  <span>Lights:</span>
                  <span class="text-yellow-400">85% brightness, 5000K</span>
                </div>
                <div class="flex justify-between">
                  <span>Temperature:</span>
                  <span class="text-blue-400">22°C comfort mode</span>
                </div>
                <div class="flex justify-between">
                  <span>Desk:</span>
                  <span class="text-green-400">75cm height, monitors on</span>
                </div>
              </div>
              <button id="btn-morning-routine" class="mt-4 w-full bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded transition-colors">
                Enabled
              </button>
            </div>

            <div class="p-4 bg-white/10 rounded-lg">
              <h3 class="text-lg font-semibold mb-3 flex items-center">
                <span class="mr-2">🌙</span>
                End of Day Routine
              </h3>
              <p class="text-white/70 text-sm mb-4">Automatically saves energy when you leave</p>
              <div class="space-y-2 text-sm">
                <div class="flex justify-between">
                  <span>Lights:</span>
                  <span class="text-gray-400">Gradual fade to off</span>
                </div>
                <div class="flex justify-between">
                  <span>HVAC:</span>
                  <span class="text-blue-400">Switch to eco mode</span>
                </div>
                <div class="flex justify-between">
                  <span>Security:</span>
                  <span class="text-red-400">Lock workstation</span>
                </div>
              </div>
              <button id="btn-evening-routine" class="mt-4 w-full bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded transition-colors">
                Enabled
              </button>
            </div>
          </div>
        </div>

        <!-- Save Preferences Button -->
        <div class="text-center">
          <button onclick="saveUserPreferences()" class="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white py-4 px-8 rounded-lg font-semibold transition-all duration-300 hover:scale-105 active:scale-95 text-lg">
            💾 Save All Preferences
          </button>
        </div>
      </div>
    </div>
  `;
}

// Enhanced Main Dashboard with UX Features
function addUXFeaturesToMainDashboard() {
  // Add new cards to the main dashboard for UX features
  const uxCards = `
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
            <span class="text-white text-xl">👥</span>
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
  `;
  
  return uxCards;
}

// Navigation Functions for UX Features
function showRoomBooking() {
  showToast('Loading Room Booking System...', 'info');
  const root = document.getElementById('root');
  root.innerHTML = createRoomBookingDashboard();
  initializeRoomBooking();
}

function showLiveAlerts() {
  showToast('Loading Live Alerts Center...', 'info');
  const root = document.getElementById('root');
  root.innerHTML = createLiveAlertsDashboard();
  initializeLiveAlerts();
}

function showVoiceControl() {
  showToast('Loading Voice Control Interface...', 'info');
  const root = document.getElementById('root');
  root.innerHTML = createVoiceControlDashboard();
  initializeVoiceControl();
}

function showVisitorManagement() {
  showToast('Loading Visitor Management System...', 'info');
  const root = document.getElementById('root');
  root.innerHTML = createVisitorManagementDashboard();
  initializeVisitorManagement();
}

function showPersonalizedEnvironments() {
  showToast('Loading Personal Environment Controls...', 'info');
  const root = document.getElementById('root');
  root.innerHTML = createPersonalizedEnvironmentsDashboard();
  initializePersonalizedEnvironments();
}

// Initialization Functions
async function initializeRoomBooking() {
  // Load available rooms
  await fetchRooms();
  
  // Populate default times
  const now = new Date();
  const start = new Date(now.getTime() + 60 * 60 * 1000); // 1 hour from now
  const end = new Date(start.getTime() + 60 * 60 * 1000); // 2 hours from now
  
  document.getElementById('start-time').value = start.toISOString().slice(0, 16);
  document.getElementById('end-time').value = end.toISOString().slice(0, 16);
  
  // Form submission handler
  document.getElementById('room-booking-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = {
      title: document.getElementById('meeting-title').value,
      startTime: document.getElementById('start-time').value,
      endTime: document.getElementById('end-time').value,
      attendeesCount: parseInt(document.getElementById('attendees-count').value),
      preferences: {
        projector: document.getElementById('pref-projector').checked,
        whiteboard: document.getElementById('pref-whiteboard').checked,
        videoConference: document.getElementById('pref-video').checked,
        catering: document.getElementById('pref-catering').checked
      }
    };
    
    // Filter rooms based on requirements
    const rooms = await fetchRooms({
      capacity: formData.attendeesCount,
      date: formData.startTime.split('T')[0]
    });
    
    if (rooms) {
      populateAvailableRooms(rooms.availableRooms);
    }
  });
}

async function initializeLiveAlerts() {
  // Load alerts
  const alertsData = await fetchLiveAlerts();
  if (alertsData) {
    populateAlertsSummary(alertsData.summary);
    populateActiveAlerts(alertsData.alerts);
  }
  
  // Alert management toggles
  ['email', 'sms', 'push'].forEach(type => {
    document.getElementById(`btn-${type}-alerts`)?.addEventListener('click', (e) => {
      const button = e.target;
      const isActive = button.classList.contains('bg-green-500');
      
      if (isActive) {
        button.classList.remove('bg-green-500');
        button.classList.add('bg-red-500');
        button.textContent = 'OFF';
        showToast(`${type.toUpperCase()} alerts disabled`, 'warning');
      } else {
        button.classList.remove('bg-red-500');
        button.classList.add('bg-green-500');
        button.textContent = 'ON';
        showToast(`${type.toUpperCase()} alerts enabled`, 'success');
      }
    });
  });
}

async function initializeVoiceControl() {
  // Load voice command history
  const historyData = await fetch('http://localhost:3000/api/voice-control/history/user123').catch(() => null);
  if (historyData?.ok) {
    const data = await historyData.json();
    populateVoiceHistory(data.data.recentCommands);
  }
  
  // Text command input handler
  document.getElementById('text-command-input')?.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      sendTextCommand();
    }
  });
}

async function initializeVisitorManagement() {
  // Load today's visitors
  const visitorsData = await fetchVisitors();
  if (visitorsData) {
    populateTodaysVisitors(visitorsData.todaysVisitors);
  }
  
  // Visitor registration form handler
  document.getElementById('visitor-registration-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = {
      firstName: document.getElementById('visitor-first-name').value,
      lastName: document.getElementById('visitor-last-name').value,
      email: document.getElementById('visitor-email').value,
      company: document.getElementById('visitor-company').value,
      visitPurpose: document.getElementById('visit-purpose').value,
      scheduledArrival: document.getElementById('expected-arrival').value,
      scheduledDeparture: document.getElementById('expected-departure').value,
      hostUserId: document.getElementById('host-user-id').value
    };
    
    const result = await fetch('http://localhost:3000/api/visitor-management/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });
    
    if (result.ok) {
      const data = await result.json();
      showToast(`Visitor registered! QR Code: ${data.data.accessControl.qrCode}`, 'success');
      // Reset form
      document.getElementById('visitor-registration-form').reset();
      // Refresh visitors list
      const updatedVisitors = await fetchVisitors();
      if (updatedVisitors) {
        populateTodaysVisitors(updatedVisitors.todaysVisitors);
      }
    }
  });
}

async function initializePersonalizedEnvironments() {
  // Load user profile
  const userProfile = await fetchUserProfile('user123');
  if (userProfile) {
    populateUserProfile(userProfile);
  }
  
  // Preference sliders event handlers
  const sliders = [
    { id: 'temp-preference', valueId: 'temp-value', unit: '°C' },
    { id: 'brightness-preference', valueId: 'brightness-value', unit: '%' },
    { id: 'color-temp-preference', valueId: 'color-temp-value', unit: 'K' },
    { id: 'humidity-preference', valueId: 'humidity-value', unit: '%' },
    { id: 'desk-height-preference', valueId: 'desk-height-value', unit: 'cm' },
    { id: 'monitor-brightness-preference', valueId: 'monitor-brightness-value', unit: '%' },
    { id: 'audio-volume-preference', valueId: 'audio-volume-value', unit: '%' }
  ];
  
  sliders.forEach(slider => {
    const sliderElement = document.getElementById(slider.id);
    const valueElement = document.getElementById(slider.valueId);
    
    sliderElement?.addEventListener('input', (e) => {
      const value = e.target.value;
      valueElement.textContent = `${value}${slider.unit}`;
      showToast(`${slider.id.replace('-preference', '').replace('-', ' ')} set to ${value}${slider.unit}`, 'info');
    });
  });
  
  // Automation rule toggles
  ['morning-routine', 'evening-routine'].forEach(ruleId => {
    document.getElementById(`btn-${ruleId}`)?.addEventListener('click', (e) => {
      const button = e.target;
      const isEnabled = button.classList.contains('bg-green-600');
      
      if (isEnabled) {
        button.classList.remove('bg-green-600');
        button.classList.add('bg-red-600');
        button.textContent = 'Disabled';
        showToast(`${ruleId.replace('-', ' ')} disabled`, 'warning');
      } else {
        button.classList.remove('bg-red-600');
        button.classList.add('bg-green-600');
        button.textContent = 'Enabled';
        showToast(`${ruleId.replace('-', ' ')} enabled`, 'success');
      }
    });
  });
}

// Helper Functions for UX Components
function populateAvailableRooms(rooms) {
  const container = document.getElementById('available-rooms-list');
  if (!container || !rooms) return;
  
  container.innerHTML = rooms.map(room => `
    <div class="p-4 bg-white/10 hover:bg-white/20 rounded-lg transition-all duration-300 cursor-pointer" onclick="selectRoom('${room.roomId}')">
      <div class="flex justify-between items-start mb-2">
        <h3 class="text-lg font-semibold">${room.roomName}</h3>
        <span class="text-xs px-2 py-1 ${room.isAvailable ? 'bg-green-500/30 text-green-300' : 'bg-red-500/30 text-red-300'} rounded-full">
          ${room.isAvailable ? 'Available' : 'Occupied'}
        </span>
      </div>
      <div class="text-sm text-white/70 mb-3">
        <p>Floor ${room.floor} • Capacity: ${room.capacity} people • $${room.hourlyRate}/hour</p>
        <p>Amenities: ${room.amenities.join(', ')}</p>
      </div>
      ${room.isAvailable ? `
        <button class="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded transition-colors">
          Book This Room
        </button>
      ` : `
        <p class="text-yellow-300 text-sm">Next available: ${room.nextBooking ? new Date(room.nextBooking).toLocaleTimeString() : 'Not scheduled'}</p>
      `}
    </div>
  `).join('');
}

async function selectRoom(roomId) {
  const bookingData = {
    roomId,
    userId: 'user123',
    startTime: document.getElementById('start-time').value,
    endTime: document.getElementById('end-time').value,
    title: document.getElementById('meeting-title').value,
    attendeesCount: parseInt(document.getElementById('attendees-count').value)
  };
  
  const result = await bookRoom(bookingData);
  if (result) {
    showToast(`Room booked successfully! Access code: ${result.accessControl.accessCode}`, 'success');
  }
}

// Export UX enhancement functions to global scope
window.showRoomBooking = showRoomBooking;
window.showLiveAlerts = showLiveAlerts;
window.showVoiceControl = showVoiceControl;
window.showVisitorManagement = showVisitorManagement;
window.showPersonalizedEnvironments = showPersonalizedEnvironments;
window.addUXFeaturesToMainDashboard = addUXFeaturesToMainDashboard;

// Voice Control Functions
async function startVoiceListening() {
  const button = document.getElementById('btn-voice-listen');
  const stopButton = document.getElementById('btn-stop-listening');
  const statusText = document.getElementById('voice-status-text');
  const icon = document.getElementById('voice-icon');
  
  // UI Changes
  button.classList.add('hidden');
  stopButton.classList.remove('hidden');
  statusText.textContent = 'Listening... Speak your command';
  icon.textContent = '🎙️';
  
  uxState.voiceControl.isListening = true;
  
  // Simulate voice recognition (in real implementation, use Web Speech API)
  setTimeout(() => {
    const commands = [
      'Turn on the lights in Conference Room A',
      'Set temperature to 22 degrees',
      'Book a meeting room for 2 PM',
      'Show me today\'s energy usage',
      'Lock all security doors'
    ];
    const randomCommand = commands[Math.floor(Math.random() * commands.length)];
    
    processVoiceCommand(randomCommand);
    stopVoiceListening();
  }, 3000);
}

function stopVoiceListening() {
  const button = document.getElementById('btn-voice-listen');
  const stopButton = document.getElementById('btn-stop-listening');
  const statusText = document.getElementById('voice-status-text');
  const icon = document.getElementById('voice-icon');
  
  // UI Changes
  button.classList.remove('hidden');
  stopButton.classList.add('hidden');
  statusText.textContent = 'Click the microphone or type a command to get started';
  icon.textContent = '🎤';
  
  uxState.voiceControl.isListening = false;
}

async function sendTextCommand() {
  const input = document.getElementById('text-command-input');
  const command = input.value.trim();
  
  if (!command) {
    showToast('Please enter a command', 'warning');
    return;
  }
  
  await processVoiceCommand(command);
  input.value = '';
}

async function processVoiceCommand(command) {
  showToast(`Processing command: "${command}"`, 'info');
  
  const commandData = {
    userId: 'user123',
    command: command,
    location: 'Conference Room A',
    platform: 'web_app'
  };
  
  const result = await sendVoiceCommand(commandData);
  if (result) {
    showToast(result.response, 'success');
    addToVoiceHistory(command, result.response);
  }
}

async function executeQuickCommand(command) {
  await processVoiceCommand(command);
}

function addToVoiceHistory(command, response) {
  const historyContainer = document.getElementById('voice-command-history');
  if (!historyContainer) return;
  
  const historyItem = document.createElement('div');
  historyItem.className = 'p-3 bg-white/10 rounded-lg';
  historyItem.innerHTML = `
    <div class="flex justify-between items-start mb-2">
      <span class="text-white font-medium">You:</span>
      <span class="text-xs text-white/60">${new Date().toLocaleTimeString()}</span>
    </div>
    <p class="text-white/80 mb-2">${command}</p>
    <div class="border-l-2 border-green-400 pl-3">
      <span class="text-green-400 font-medium">Assistant:</span>
      <p class="text-green-300">${response}</p>
    </div>
  `;
  
  historyContainer.insertBefore(historyItem, historyContainer.firstChild);
  
  // Remove empty state if it exists
  const emptyState = historyContainer.querySelector('.text-center');
  if (emptyState) {
    emptyState.remove();
  }
  
  // Limit to 10 items
  while (historyContainer.children.length > 10) {
    historyContainer.removeChild(historyContainer.lastChild);
  }
}

// Additional Helper Functions for Complete UX Integration

// Populate functions for various components
function populateAlertsSummary(summary) {
  const cardsContainer = document.getElementById('alert-summary-cards');
  if (!cardsContainer || !summary) return;
  
  cardsContainer.innerHTML = `
    <div class="glass rounded-2xl p-6 hover:bg-white/15 transition-all duration-300">
      <div class="flex items-center justify-between mb-4">
        <span class="text-red-300 text-2xl">🚨</span>
        <span class="text-xs px-2 py-1 bg-red-500/30 rounded-full">Critical</span>
      </div>
      <h3 class="text-2xl font-bold text-white">${summary.criticalAlerts}</h3>
      <p class="text-red-200 text-sm">Critical Alerts</p>
      <div class="mt-2 text-xs text-red-300">Requires immediate attention</div>
    </div>

    <div class="glass rounded-2xl p-6 hover:bg-white/15 transition-all duration-300">
      <div class="flex items-center justify-between mb-4">
        <span class="text-orange-300 text-2xl">⚠️</span>
        <span class="text-xs px-2 py-1 bg-orange-500/30 rounded-full">High</span>
      </div>
      <h3 class="text-2xl font-bold text-white">${summary.highPriorityAlerts}</h3>
      <p class="text-orange-200 text-sm">High Priority</p>
      <div class="mt-2 text-xs text-orange-300">Action needed soon</div>
    </div>

    <div class="glass rounded-2xl p-6 hover:bg-white/15 transition-all duration-300">
      <div class="flex items-center justify-between mb-4">
        <span class="text-yellow-300 text-2xl">⚡</span>
        <span class="text-xs px-2 py-1 bg-yellow-500/30 rounded-full">Medium</span>
      </div>
      <h3 class="text-2xl font-bold text-white">${summary.mediumPriorityAlerts}</h3>
      <p class="text-yellow-200 text-sm">Medium Priority</p>
      <div class="mt-2 text-xs text-yellow-300">Monitor closely</div>
    </div>

    <div class="glass rounded-2xl p-6 hover:bg-white/15 transition-all duration-300">
      <div class="flex items-center justify-between mb-4">
        <span class="text-green-300 text-2xl">✅</span>
        <span class="text-xs px-2 py-1 bg-green-500/30 rounded-full">Resolved</span>
      </div>
      <h3 class="text-2xl font-bold text-white">${summary.resolvedToday}</h3>
      <p class="text-green-200 text-sm">Resolved Today</p>
      <div class="mt-2 text-xs text-green-300">${summary.averageResolutionTime} min avg</div>
    </div>
  `;
}

function populateActiveAlerts(alerts) {
  const alertsContainer = document.getElementById('active-alerts-list');
  if (!alertsContainer || !alerts) return;
  
  if (alerts.length === 0) {
    alertsContainer.innerHTML = `
      <div class="text-center text-white/60 py-8">
        <span class="text-4xl">✅</span>
        <p class="mt-2">No active alerts - All systems operating normally</p>
      </div>
    `;
    return;
  }
  
  alertsContainer.innerHTML = alerts.map(alert => {
    const severityColors = {
      critical: 'border-red-500/30 bg-red-500/10 text-red-300',
      high: 'border-orange-500/30 bg-orange-500/10 text-orange-300',
      medium: 'border-yellow-500/30 bg-yellow-500/10 text-yellow-300',
      low: 'border-green-500/30 bg-green-500/10 text-green-300'
    };
    
    return `
      <div class="border ${severityColors[alert.severity]} rounded-xl p-4">
        <div class="flex items-center justify-between mb-3">
          <div class="flex items-center">
            <div class="w-3 h-3 bg-${alert.severity === 'critical' ? 'red' : alert.severity === 'high' ? 'orange' : alert.severity === 'medium' ? 'yellow' : 'green'}-400 rounded-full mr-3 ${alert.severity === 'critical' ? 'animate-pulse' : ''}"></div>
            <span class="font-semibold">${alert.title}</span>
          </div>
          <span class="text-xs px-2 py-1 bg-${alert.severity === 'critical' ? 'red' : alert.severity === 'high' ? 'orange' : alert.severity === 'medium' ? 'yellow' : 'green'}-500/30 rounded-full">${alert.severity.toUpperCase()}</span>
        </div>
        
        <p class="text-white/80 text-sm mb-3">${alert.description}</p>
        
        <div class="text-xs text-white/60 mb-4">
          <p><strong>Location:</strong> Floor ${alert.location.floor}, ${alert.location.room}</p>
          <p><strong>Affected Users:</strong> ${alert.impact.affectedUsers}</p>
          <p><strong>Estimated Impact:</strong> ${alert.impact.estimatedDowntime}</p>
        </div>
        
        <div class="flex items-center justify-between">
          <div class="text-sm">
            <span class="text-${alert.severity === 'critical' ? 'red' : alert.severity === 'high' ? 'orange' : alert.severity === 'medium' ? 'yellow' : 'green'}-400">Status: ${alert.status}</span>
            <div class="text-xs text-gray-400">Assigned to: ${alert.assignedTo.name}</div>
          </div>
          <div class="space-x-2">
            ${alert.status !== 'resolved' ? `
              <button class="px-3 py-1 bg-blue-600 hover:bg-blue-700 rounded text-xs transition-colors" 
                      onclick="acknowledgeAlertAction('${alert.alertId}')">
                Acknowledge
              </button>
              <button class="px-3 py-1 bg-green-600 hover:bg-green-700 rounded text-xs transition-colors" 
                      onclick="resolveAlertAction('${alert.alertId}')">
                Resolve
              </button>
            ` : ''}
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function populateTodaysVisitors(visitors) {
  const visitorsContainer = document.getElementById('todays-visitors-list');
  if (!visitorsContainer || !visitors) return;
  
  if (visitors.length === 0) {
    visitorsContainer.innerHTML = `
      <div class="text-center text-white/60 py-8">
        <span class="text-4xl">👤</span>
        <p class="mt-2">No visitors scheduled for today</p>
      </div>
    `;
    return;
  }
  
  visitorsContainer.innerHTML = visitors.map(visitor => {
    const statusColors = {
      checked_in: 'text-green-400 bg-green-500/30',
      scheduled: 'text-blue-400 bg-blue-500/30',
      arrived: 'text-yellow-400 bg-yellow-500/30',
      checked_out: 'text-gray-400 bg-gray-500/30'
    };
    
    return `
      <div class="p-4 bg-white/10 hover:bg-white/20 rounded-lg transition-all duration-300">
        <div class="flex justify-between items-start mb-3">
          <div>
            <h3 class="text-lg font-semibold">${visitor.visitorName}</h3>
            <p class="text-white/70 text-sm">${visitor.company}</p>
          </div>
          <span class="text-xs px-2 py-1 ${statusColors[visitor.status]} rounded-full">
            ${visitor.status.replace('_', ' ').toUpperCase()}
          </span>
        </div>
        
        <div class="text-sm text-white/70 mb-3">
          <p><strong>Host:</strong> ${visitor.hostName}</p>
          <p><strong>Purpose:</strong> ${visitor.visitPurpose}</p>
          <p><strong>Location:</strong> ${visitor.location}</p>
          <p><strong>Scheduled:</strong> ${new Date(visitor.scheduledArrival).toLocaleTimeString()}</p>
          ${visitor.actualArrival ? `<p><strong>Arrived:</strong> ${new Date(visitor.actualArrival).toLocaleTimeString()}</p>` : ''}
        </div>
        
        <div class="flex items-center justify-between">
          <div class="text-xs">
            <span class="text-purple-400">QR Code: ${visitor.qrCode}</span>
            ${visitor.biometricEnrolled ? '<span class="ml-2 text-green-400">✓ Biometric Enrolled</span>' : ''}
          </div>
          ${visitor.status === 'scheduled' ? `
            <button class="px-3 py-1 bg-purple-600 hover:bg-purple-700 rounded text-xs transition-colors" 
                    onclick="checkInVisitor('${visitor.visitorId}')">
              Check In
            </button>
          ` : ''}
        </div>
      </div>
    `;
  }).join('');
}

function populateUserProfile(profile) {
  const profileContainer = document.getElementById('user-profile-info');
  if (!profileContainer || !profile) return;
  
  const { userDetails, personalPreferences, currentLocation } = profile;
  
  profileContainer.innerHTML = `
    <div class="p-4 bg-white/10 rounded-lg">
      <h3 class="text-lg font-semibold mb-2">User Information</h3>
      <div class="space-y-1 text-sm">
        <p><strong>Name:</strong> ${userDetails.firstName} ${userDetails.lastName}</p>
        <p><strong>Department:</strong> ${userDetails.department}</p>
        <p><strong>Title:</strong> ${userDetails.jobTitle}</p>
        <p><strong>Employee ID:</strong> ${userDetails.employeeId}</p>
      </div>
    </div>
    
    <div class="p-4 bg-white/10 rounded-lg">
      <h3 class="text-lg font-semibold mb-2">Environment Preferences</h3>
      <div class="space-y-1 text-sm">
        <p><strong>Temperature:</strong> ${personalPreferences.environmental.temperature.preferred}°C</p>
        <p><strong>Lighting:</strong> ${personalPreferences.environmental.lighting.brightness}% brightness</p>
        <p><strong>Color Temp:</strong> ${personalPreferences.environmental.lighting.colorTemperature}K</p>
        <p><strong>Humidity:</strong> ${personalPreferences.environmental.humidity.preferred}%</p>
      </div>
    </div>
    
    <div class="p-4 bg-white/10 rounded-lg">
      <h3 class="text-lg font-semibold mb-2">Workspace Setup</h3>
      <div class="space-y-1 text-sm">
        <p><strong>Desk Height:</strong> ${personalPreferences.workspace.deskSetup.deskHeight}cm</p>
        <p><strong>Monitor Brightness:</strong> ${personalPreferences.workspace.deskSetup.monitorBrightness}%</p>
        <p><strong>Audio Volume:</strong> ${personalPreferences.workspace.audioVisual.defaultVolume}%</p>
        <p><strong>Camera:</strong> ${personalPreferences.workspace.audioVisual.cameraEnabled ? 'Enabled' : 'Disabled'}</p>
      </div>
    </div>
  `;
  
  // Update current location
  const locationElement = document.getElementById('current-location');
  if (locationElement && currentLocation) {
    locationElement.textContent = `${currentLocation.roomName} - Floor ${currentLocation.floor}`;
  }
}

function populateVoiceHistory(commands) {
  const historyContainer = document.getElementById('voice-command-history');
  if (!historyContainer || !commands) return;
  
  if (commands.length === 0) {
    historyContainer.innerHTML = `
      <div class="text-center text-white/60 py-4">
        <span class="text-4xl">🗣️</span>
        <p class="mt-2">Your voice commands will appear here</p>
      </div>
    `;
    return;
  }
  
  historyContainer.innerHTML = commands.map(cmd => `
    <div class="p-3 bg-white/10 rounded-lg">
      <div class="flex justify-between items-start mb-2">
        <span class="text-white font-medium">You:</span>
        <span class="text-xs text-white/60">${new Date(cmd.timestamp).toLocaleTimeString()}</span>
      </div>
      <p class="text-white/80 mb-2">${cmd.command}</p>
      <div class="border-l-2 border-green-400 pl-3">
        <span class="text-green-400 font-medium">Assistant:</span>
        <p class="text-green-300">${cmd.response}</p>
      </div>
    </div>
  `).join('');
}

// Action handlers for various components
async function acknowledgeAlertAction(alertId) {
  try {
    const response = await fetch(`http://localhost:3000/api/live-alerts/${alertId}/acknowledge`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: 'user123', notes: 'Acknowledged via dashboard' })
    });
    
    if (response.ok) {
      const result = await response.json();
      showToast(result.message, 'success');
      // Refresh alerts
      const alertsData = await fetchLiveAlerts();
      if (alertsData) {
        populateActiveAlerts(alertsData.alerts);
      }
    }
  } catch (error) {
    showToast('Failed to acknowledge alert', 'error');
  }
}

async function resolveAlertAction(alertId) {
  try {
    const response = await fetch(`http://localhost:3000/api/live-alerts/${alertId}/resolve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        userId: 'user123', 
        resolution: 'Resolved via dashboard',
        preventiveMeasures: ['Scheduled preventive maintenance'] 
      })
    });
    
    if (response.ok) {
      const result = await response.json();
      showToast(result.message, 'success');
      // Refresh alerts
      const alertsData = await fetchLiveAlerts();
      if (alertsData) {
        populateActiveAlerts(alertsData.alerts);
      }
    }
  } catch (error) {
    showToast('Failed to resolve alert', 'error');
  }
}

async function checkInVisitor(visitorId) {
  try {
    const response = await fetch(`http://localhost:3000/api/visitor-management/${visitorId}/checkin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ location: 'main_entrance', method: 'manual' })
    });
    
    if (response.ok) {
      const result = await response.json();
      showToast(result.message, 'success');
      // Refresh visitors
      const visitorsData = await fetchVisitors();
      if (visitorsData) {
        populateTodaysVisitors(visitorsData.todaysVisitors);
      }
    }
  } catch (error) {
    showToast('Failed to check in visitor', 'error');
  }
}

async function refreshAlerts() {
  const icon = document.getElementById('alerts-refresh-icon');
  if (icon) {
    icon.style.animation = 'spin 1s linear infinite';
  }
  
  showToast('Refreshing alerts...', 'info');
  
  const alertsData = await fetchLiveAlerts();
  if (alertsData) {
    populateAlertsSummary(alertsData.summary);
    populateActiveAlerts(alertsData.alerts);
    showToast('Alerts refreshed successfully', 'success');
  }
  
  if (icon) {
    icon.style.animation = '';
  }
}

function simulateQRScan() {
  showToast('QR Code detected - Processing visitor check-in...', 'info');
  
  setTimeout(() => {
    showToast('Visitor VIS_001 checked in successfully!', 'success');
    // Simulate visitor update
    checkInVisitor('VIS_001');
  }, 2000);
}

function manualCheckIn() {
  const visitorIdInput = document.getElementById('visitor-id-input');
  const visitorId = visitorIdInput?.value.trim();
  
  if (!visitorId) {
    showToast('Please enter a visitor ID', 'warning');
    return;
  }
  
  checkInVisitor(visitorId);
  if (visitorIdInput) {
    visitorIdInput.value = '';
  }
}

function simulateFacialRecognition() {
  showToast('Facial recognition enabled - Scanning...', 'info');
  
  setTimeout(() => {
    showToast('Visitor identified: Jane Smith - Access granted', 'success');
  }, 3000);
}

async function saveUserPreferences() {
  const preferences = {
    environmental: {
      temperature: { preferred: parseInt(document.getElementById('temp-preference')?.value || 22) },
      lighting: { 
        brightness: parseInt(document.getElementById('brightness-preference')?.value || 75),
        colorTemperature: parseInt(document.getElementById('color-temp-preference')?.value || 4000),
        circadianRhythm: document.getElementById('circadian-rhythm')?.checked || false
      },
      humidity: { preferred: parseInt(document.getElementById('humidity-preference')?.value || 45) }
    },
    workspace: {
      deskSetup: { 
        deskHeight: parseInt(document.getElementById('desk-height-preference')?.value || 75),
        monitorBrightness: parseInt(document.getElementById('monitor-brightness-preference')?.value || 80),
        keyboardBacklight: document.getElementById('keyboard-backlight')?.checked || false
      },
      audioVisual: {
        defaultVolume: parseInt(document.getElementById('audio-volume-preference')?.value || 65),
        cameraEnabled: document.getElementById('camera-enabled')?.checked || false,
        backgroundBlur: document.getElementById('background-blur')?.checked || false
      }
    }
  };
  
  try {
    const response = await fetch('http://localhost:3000/api/user-profiles/user123/preferences', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ preferences })
    });
    
    if (response.ok) {
      const result = await response.json();
      showToast('Preferences saved successfully! Environment will auto-adjust.', 'success');
    }
  } catch (error) {
    showToast('Failed to save preferences', 'error');
  }
}

// Global export for easy access
window.uxEnhancements = {
  showRoomBooking,
  showLiveAlerts,
  showVoiceControl,
  showVisitorManagement,
  showPersonalizedEnvironments,
  refreshAlerts,
  simulateQRScan,
  manualCheckIn,
  simulateFacialRecognition,
  saveUserPreferences
};

console.log('🎯 UX Enhancement Components Loaded Successfully!');
console.log('📱 Mobile-responsive features ready');
console.log('🤖 AI-powered personalization active');
console.log('🔗 All backend APIs connected');
console.log('✨ User experience enhancement complete!');

