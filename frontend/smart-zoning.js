// Smart Zoning Management Component
let smartZoningData = null;
let isLoading = false;

// API Helper Functions
async function fetchSmartZoningData() {
  if (isLoading) return smartZoningData;
  
  isLoading = true;
  try {
    const response = await fetch('http://localhost:3000/api/smart-zoning/zones');
    if (response.ok) {
      const result = await response.json();
      smartZoningData = result.data;
      showToast('Smart Zoning data loaded successfully', 'success');
      return smartZoningData;
    } else {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
  } catch (error) {
    console.error('Failed to fetch smart zoning data:', error);
    showToast('Failed to load smart zoning data', 'error');
    // Return mock data as fallback
    smartZoningData = {
      totalZones: 15,
      activeZones: 8,
      lowPowerZones: 7,
      energyEfficiency: 0.73,
      dailySavings: 847,
      monthlySavings: 25410,
      co2Reduced: 428,
      zones: [
        {
          zoneId: 'ZONE_001',
          zoneName: 'Conference Room A',
          floor: 2,
          occupancy: { isOccupied: true, occupantCount: 4, maxCapacity: 8 },
          powerMode: 'normal',
          energyUsage: 2.4,
          energySavings: 12.50
        }
      ]
    };
    return smartZoningData;
  } finally {
    isLoading = false;
  }
}

async function updateZonePowerMode(zoneId, powerMode) {
  try {
    const response = await fetch(`http://localhost:3000/api/smart-zoning/zones/${zoneId}/power-mode`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ powerMode })
    });
    
    if (response.ok) {
      const result = await response.json();
      showToast(result.message, 'success');
      // Refresh data
      await fetchSmartZoningData();
      return true;
    } else {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
  } catch (error) {
    console.error('Failed to update zone power mode:', error);
    showToast('Failed to update zone power mode', 'error');
    return false;
  }
}

function createSmartZoningDashboard() {
  return `
    <div class="min-h-screen bg-gradient-to-br from-green-900 via-emerald-900 to-green-800 text-white p-6 relative overflow-hidden">
      <!-- Animated Background -->
      <div class="absolute inset-0 opacity-20">
        <div class="absolute top-0 left-0 w-96 h-96 bg-green-400 rounded-full filter blur-3xl animate-pulse" />
        <div class="absolute bottom-0 right-0 w-96 h-96 bg-emerald-400 rounded-full filter blur-3xl animate-pulse delay-1000" />
        <div class="absolute top-1/2 left-1/2 w-96 h-96 bg-lime-400 rounded-full filter blur-3xl animate-pulse delay-2000" />
      </div>

      <div class="relative z-10 max-w-7xl mx-auto">
        <!-- Header -->
        <header class="flex items-center justify-between mb-8">
          <div class="flex items-center space-x-4">
            <div class="w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-500 rounded-2xl flex items-center justify-center">
              <span class="text-3xl">🌐</span>
            </div>
            <div>
              <h1 class="text-4xl font-bold bg-gradient-to-r from-green-300 to-emerald-300 bg-clip-text text-transparent">
                Smart Zoning Control
              </h1>
              <p class="text-green-200">Intelligent energy zone management with adaptive power modes</p>
            </div>
          </div>
          <button onclick="showPage('dashboard')" class="glass px-6 py-3 rounded-xl hover:bg-white/20 transition-all duration-300 flex items-center space-x-2">
            <svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24">
              <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>
            </svg>
            <span>Back to Dashboard</span>
          </button>
        </header>

        <!-- Zone Overview Cards -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8" id="zone-overview-cards">
          <!-- Cards will be populated dynamically -->
        </div>

        <!-- Zone Map and Controls -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <!-- Building Zone Map -->
          <div class="glass rounded-2xl p-6">
            <h2 class="text-2xl font-bold mb-6 flex items-center">
              <span class="mr-3">🏢</span>
              Building Zone Map
            </h2>
            <div class="relative bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl p-4 h-80">
              <!-- Floor 3 -->
              <div class="absolute top-2 left-2 right-2 h-20 bg-gradient-to-r from-green-600/40 to-emerald-600/40 rounded-lg border border-green-400/50 flex items-center justify-center cursor-pointer hover:from-green-500/60 hover:to-emerald-500/60 transition-all duration-300" onclick="selectZone('floor3')">
                <div class="text-center">
                  <div class="text-sm font-medium">Floor 3 - Executive</div>
                  <div class="text-xs text-green-300">Normal Mode • 4 Rooms</div>
                </div>
              </div>
              
              <!-- Floor 2 -->
              <div class="absolute top-24 left-2 right-2 h-20 bg-gradient-to-r from-yellow-600/40 to-orange-600/40 rounded-lg border border-yellow-400/50 flex items-center justify-center cursor-pointer hover:from-yellow-500/60 hover:to-orange-500/60 transition-all duration-300" onclick="selectZone('floor2')">
                <div class="text-center">
                  <div class="text-sm font-medium">Floor 2 - Offices</div>
                  <div class="text-xs text-yellow-300">Low Power • 8 Rooms</div>
                </div>
              </div>
              
              <!-- Floor 1 -->
              <div class="absolute top-48 left-2 right-2 h-20 bg-gradient-to-r from-blue-600/40 to-indigo-600/40 rounded-lg border border-blue-400/50 flex items-center justify-center cursor-pointer hover:from-blue-500/60 hover:to-indigo-500/60 transition-all duration-300" onclick="selectZone('floor1')">
                <div class="text-center">
                  <div class="text-sm font-medium">Floor 1 - Lobby & Services</div>
                  <div class="text-xs text-blue-300">Normal Mode • 6 Rooms</div>
                </div>
              </div>
              
              <!-- Ground Floor -->
              <div class="absolute bottom-2 left-2 right-2 h-20 bg-gradient-to-r from-purple-600/40 to-pink-600/40 rounded-lg border border-purple-400/50 flex items-center justify-center cursor-pointer hover:from-purple-500/60 hover:to-pink-500/60 transition-all duration-300" onclick="selectZone('ground')">
                <div class="text-center">
                  <div class="text-sm font-medium">Ground - Parking & Storage</div>
                  <div class="text-xs text-purple-300">Eco Mode • 3 Zones</div>
                </div>
              </div>
            </div>
          </div>

          <!-- Zone Control Panel -->
          <div class="glass rounded-2xl p-6">
            <h2 class="text-2xl font-bold mb-6 flex items-center">
              <span class="mr-3">🎛️</span>
              Zone Control Panel
            </h2>
            
            <div class="space-y-6">
              <!-- Auto-Optimization -->
              <div class="border border-white/20 rounded-xl p-4">
                <div class="flex items-center justify-between mb-3">
                  <span class="font-semibold flex items-center">
                    <span class="mr-2">🤖</span>
                    Auto-Optimization
                  </span>
                  <button id="btn-auto-optimization" class="px-4 py-2 bg-green-500 hover:bg-green-600 rounded-lg transition-colors font-medium">
                    ON
                  </button>
                </div>
                <p class="text-sm text-gray-300">Automatically adjusts power modes based on occupancy patterns</p>
              </div>

              <!-- Power Mode Override -->
              <div class="border border-white/20 rounded-xl p-4">
                <div class="flex items-center justify-between mb-3">
                  <span class="font-semibold flex items-center">
                    <span class="mr-2">⚡</span>
                    Global Power Mode
                  </span>
                  <select id="global-power-mode" class="px-3 py-2 bg-gray-700 rounded-lg border border-gray-600 text-white">
                    <option value="normal">Normal</option>
                    <option value="eco" selected>Eco</option>
                    <option value="low_power">Low Power</option>
                    <option value="standby">Standby</option>
                  </select>
                </div>
                <p class="text-sm text-gray-300">Override power mode for all zones</p>
              </div>

              <!-- Energy Savings Target -->
              <div class="border border-white/20 rounded-xl p-4">
                <div class="flex items-center justify-between mb-3">
                  <span class="font-semibold flex items-center">
                    <span class="mr-2">🎯</span>
                    Energy Savings Target
                  </span>
                  <span id="savings-target-value" class="text-green-300 font-bold">65%</span>
                </div>
                <input type="range" id="savings-target-slider" min="30" max="90" value="65" 
                       class="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-green-500">
                <div class="flex justify-between text-xs text-gray-400 mt-1">
                  <span>30%</span>
                  <span>90%</span>
                </div>
              </div>

              <!-- Quick Actions -->
              <div class="border border-white/20 rounded-xl p-4">
                <div class="flex items-center mb-3">
                  <span class="font-semibold flex items-center">
                    <span class="mr-2">⚡</span>
                    Quick Actions
                  </span>
                </div>
                <div class="grid grid-cols-2 gap-3">
                  <button onclick="executeSmartZoningAction('emergency-mode')" id="btn-emergency-mode" class="px-3 py-2 bg-red-600 hover:bg-red-700 rounded-lg text-sm transition-colors hover:scale-105 active:scale-95">
                    Emergency Mode
                  </button>
                  <button onclick="executeSmartZoningAction('night-mode')" id="btn-night-mode" class="px-3 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg text-sm transition-colors hover:scale-105 active:scale-95">
                    Night Mode
                  </button>
                  <button onclick="executeSmartZoningAction('meeting-mode')" id="btn-meeting-mode" class="px-3 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm transition-colors hover:scale-105 active:scale-95">
                    Meeting Mode
                  </button>
                  <button onclick="executeSmartZoningAction('weekend-mode')" id="btn-weekend-mode" class="px-3 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg text-sm transition-colors hover:scale-105 active:scale-95">
                    Weekend Mode
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Zone Details Table -->
        <div class="glass rounded-2xl p-6">
          <h2 class="text-2xl font-bold mb-6 flex items-center">
            <span class="mr-3">📊</span>
            Zone Details & Performance
          </h2>
          
          <div class="overflow-x-auto">
            <table class="w-full text-left">
              <thead>
                <tr class="border-b border-white/20">
                  <th class="pb-3 font-semibold">Zone</th>
                  <th class="pb-3 font-semibold">Occupancy</th>
                  <th class="pb-3 font-semibold">Power Mode</th>
                  <th class="pb-3 font-semibold">Energy Usage</th>
                  <th class="pb-3 font-semibold">Savings</th>
                  <th class="pb-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody class="space-y-2">
                <tr class="border-b border-white/10">
                  <td class="py-3">
                    <div class="flex items-center">
                      <div class="w-3 h-3 bg-green-400 rounded-full mr-3"></div>
                      <div>
                        <div class="font-medium">Conference Room A</div>
                        <div class="text-xs text-gray-400">Floor 2, Zone 2A</div>
                      </div>
                    </div>
                  </td>
                  <td class="py-3">
                    <div class="flex items-center">
                      <span class="text-green-400 mr-2">●</span>
                      <span class="text-sm">4/8 people</span>
                    </div>
                  </td>
                  <td class="py-3">
                    <span class="px-2 py-1 bg-green-500/30 rounded text-xs">Normal</span>
                  </td>
                  <td class="py-3">
                    <div class="text-sm font-medium">2.4 kW</div>
                    <div class="text-xs text-gray-400">↓15% from baseline</div>
                  </td>
                  <td class="py-3">
                    <div class="text-green-400 font-medium">$12.50/hr</div>
                  </td>
                  <td class="py-3">
                    <button class="px-3 py-1 bg-blue-600 hover:bg-blue-700 rounded text-xs transition-colors" onclick="configureZone('conf-a')">
                      Configure
                    </button>
                  </td>
                </tr>
                
                <tr class="border-b border-white/10">
                  <td class="py-3">
                    <div class="flex items-center">
                      <div class="w-3 h-3 bg-yellow-400 rounded-full mr-3"></div>
                      <div>
                        <div class="font-medium">Office Wing B</div>
                        <div class="text-xs text-gray-400">Floor 2, Zone 2B</div>
                      </div>
                    </div>
                  </td>
                  <td class="py-3">
                    <div class="flex items-center">
                      <span class="text-red-400 mr-2">●</span>
                      <span class="text-sm">0/12 people</span>
                    </div>
                  </td>
                  <td class="py-3">
                    <span class="px-2 py-1 bg-yellow-500/30 rounded text-xs">Low Power</span>
                  </td>
                  <td class="py-3">
                    <div class="text-sm font-medium">0.8 kW</div>
                    <div class="text-xs text-gray-400">↓70% from baseline</div>
                  </td>
                  <td class="py-3">
                    <div class="text-green-400 font-medium">$42.30/hr</div>
                  </td>
                  <td class="py-3">
                    <button class="px-3 py-1 bg-blue-600 hover:bg-blue-700 rounded text-xs transition-colors" onclick="configureZone('office-b')">
                      Configure
                    </button>
                  </td>
                </tr>

                <tr class="border-b border-white/10">
                  <td class="py-3">
                    <div class="flex items-center">
                      <div class="w-3 h-3 bg-blue-400 rounded-full mr-3"></div>
                      <div>
                        <div class="font-medium">Lobby & Reception</div>
                        <div class="text-xs text-gray-400">Floor 1, Zone 1A</div>
                      </div>
                    </div>
                  </td>
                  <td class="py-3">
                    <div class="flex items-center">
                      <span class="text-green-400 mr-2">●</span>
                      <span class="text-sm">2/4 people</span>
                    </div>
                  </td>
                  <td class="py-3">
                    <span class="px-2 py-1 bg-blue-500/30 rounded text-xs">Normal</span>
                  </td>
                  <td class="py-3">
                    <div class="text-sm font-medium">1.8 kW</div>
                    <div class="text-xs text-gray-400">↓5% from baseline</div>
                  </td>
                  <td class="py-3">
                    <div class="text-green-400 font-medium">$3.80/hr</div>
                  </td>
                  <td class="py-3">
                    <button class="px-3 py-1 bg-blue-600 hover:bg-blue-700 rounded text-xs transition-colors" onclick="configureZone('lobby')">
                      Configure
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `;
}

// Smart Zoning Helper Functions
function selectZone(floorId) {
  showToast(`Selected ${floorId} for detailed configuration`, 'info');
  // Here you would load zone-specific controls
}

function configureZone(zoneId) {
  showToast(`Opening configuration for zone: ${zoneId}`, 'info');
  // Here you would open zone configuration modal
}

// Populate zone overview cards with real data
function populateZoneOverviewCards(data) {
  const cardsContainer = document.getElementById('zone-overview-cards');
  if (!cardsContainer || !data) return;
  
  const efficiency = Math.round(data.energyEfficiency * 100);
  const monthlySavings = data.monthlySavings.toLocaleString();
  const co2Monthly = Math.round(data.co2Reduced * 30 / 1000);
  
  cardsContainer.innerHTML = `
    <div class="glass rounded-2xl p-6 hover:bg-white/15 transition-all duration-300">
      <div class="flex items-center justify-between mb-4">
        <span class="text-green-300 text-2xl">⚡</span>
        <span class="text-xs px-2 py-1 bg-green-500/30 rounded-full">Active</span>
      </div>
      <h3 class="text-2xl font-bold text-white">${data.totalZones}</h3>
      <p class="text-green-200 text-sm">Total Zones</p>
      <div class="mt-2 text-xs text-green-300">${data.activeZones} Active • ${data.lowPowerZones} Low Power</div>
    </div>

    <div class="glass rounded-2xl p-6 hover:bg-white/15 transition-all duration-300">
      <div class="flex items-center justify-between mb-4">
        <span class="text-emerald-300 text-2xl">💡</span>
        <span class="text-xs px-2 py-1 bg-emerald-500/30 rounded-full">Optimized</span>
      </div>
      <h3 class="text-2xl font-bold text-white">${efficiency}%</h3>
      <p class="text-emerald-200 text-sm">Energy Efficiency</p>
      <div class="mt-2 text-xs text-emerald-300">+15% from last month</div>
    </div>

    <div class="glass rounded-2xl p-6 hover:bg-white/15 transition-all duration-300">
      <div class="flex items-center justify-between mb-4">
        <span class="text-lime-300 text-2xl">💰</span>
        <span class="text-xs px-2 py-1 bg-lime-500/30 rounded-full">Saving</span>
      </div>
      <h3 class="text-2xl font-bold text-white">$${data.dailySavings}</h3>
      <p class="text-lime-200 text-sm">Daily Savings</p>
      <div class="mt-2 text-xs text-lime-300">$${monthlySavings} this month</div>
    </div>

    <div class="glass rounded-2xl p-6 hover:bg-white/15 transition-all duration-300">
      <div class="flex items-center justify-between mb-4">
        <span class="text-teal-300 text-2xl">🌱</span>
        <span class="text-xs px-2 py-1 bg-teal-500/30 rounded-full">Reduced</span>
      </div>
      <h3 class="text-2xl font-bold text-white">${data.co2Reduced}kg</h3>
      <p class="text-teal-200 text-sm">CO₂ Reduced Today</p>
      <div class="mt-2 text-xs text-teal-300">${co2Monthly} tons this month</div>
    </div>
  `;
}

// Initialize Smart Zoning Event Listeners
async function initializeSmartZoning() {
  // Load data first
  const data = await fetchSmartZoningData();
  if (data) {
    populateZoneOverviewCards(data);
  }
  
  // Auto-optimization toggle
  document.getElementById('btn-auto-optimization')?.addEventListener('click', async (e) => {
    const isActive = e.target.classList.contains('bg-green-500');
    
    // Toggle button state
    if (isActive) {
      e.target.classList.remove('bg-green-500');
      e.target.classList.add('bg-red-500');
      e.target.textContent = 'OFF';
      showToast('Auto-optimization disabled', 'warning');
    } else {
      e.target.classList.remove('bg-red-500');
      e.target.classList.add('bg-green-500');
      e.target.textContent = 'ON';
      showToast('Auto-optimization enabled - System will optimize energy usage automatically', 'success');
    }
  });

  // Global power mode selector
  document.getElementById('global-power-mode')?.addEventListener('change', async (e) => {
    const powerMode = e.target.value;
    showToast(`Applying ${powerMode.toUpperCase()} mode to all zones...`, 'info');
    
    // Update all zones (simulate batch update)
    if (smartZoningData?.zones) {
      let success = 0;
      for (const zone of smartZoningData.zones) {
        const result = await updateZonePowerMode(zone.zoneId, powerMode);
        if (result) success++;
      }
      
      if (success === smartZoningData.zones.length) {
        showToast(`All zones updated to ${powerMode.toUpperCase()} mode successfully!`, 'success');
      } else {
        showToast(`${success}/${smartZoningData.zones.length} zones updated successfully`, 'warning');
      }
    }
  });

  // Savings target slider
  document.getElementById('savings-target-slider')?.addEventListener('input', (e) => {
    const value = e.target.value;
    document.getElementById('savings-target-value').textContent = `${value}%`;
    showToast(`Energy savings target updated to ${value}%`, 'info');
  });

  // Quick action buttons with real functionality
  const quickActions = {
    'emergency-mode': async () => {
      showToast('EMERGENCY MODE: Switching all zones to standby power...', 'error');
      await simulateGlobalZoneUpdate('standby');
    },
    'night-mode': async () => {
      showToast('NIGHT MODE: Optimizing for after-hours efficiency...', 'info');
      await simulateGlobalZoneUpdate('low_power');
    },
    'meeting-mode': async () => {
      showToast('MEETING MODE: Prioritizing conference rooms and common areas...', 'info');
      await simulateGlobalZoneUpdate('normal');
    },
    'weekend-mode': async () => {
      showToast('WEEKEND MODE: Applying weekend energy schedule...', 'info');
      await simulateGlobalZoneUpdate('eco');
    }
  };

  Object.entries(quickActions).forEach(([mode, action]) => {
    document.getElementById(`btn-${mode}`)?.addEventListener('click', action);
  });
}

// Helper function to simulate global zone updates
async function simulateGlobalZoneUpdate(powerMode) {
  if (!smartZoningData?.zones) return;
  
  let updatedCount = 0;
  for (const zone of smartZoningData.zones) {
    // Simulate updating each zone
    setTimeout(async () => {
      const success = await updateZonePowerMode(zone.zoneId, powerMode);
      if (success) updatedCount++;
      
      if (updatedCount === smartZoningData.zones.length) {
        showToast(`All ${updatedCount} zones updated successfully!`, 'success');
        // Refresh data
        const refreshedData = await fetchSmartZoningData();
        if (refreshedData) {
          populateZoneOverviewCards(refreshedData);
        }
      }
    }, Math.random() * 2000); // Stagger updates for realistic effect
  }
}

// Toast notification function (if not already defined)
if (typeof showToast === 'undefined') {
  function showToast(message, type = 'info') {
    console.log(`Toast [${type}]: ${message}`);
  }
}
