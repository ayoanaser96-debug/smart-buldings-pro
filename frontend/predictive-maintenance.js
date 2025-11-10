// Predictive Maintenance Dashboard Component
let predictiveMaintenanceData = null;
let isLoadingMaintenance = false;

// API Helper Functions
async function fetchPredictiveMaintenanceData() {
  if (isLoadingMaintenance) return predictiveMaintenanceData;
  
  isLoadingMaintenance = true;
  try {
    const response = await fetch('http://localhost:3000/api/predictive-maintenance/equipment');
    if (response.ok) {
      const result = await response.json();
      predictiveMaintenanceData = result.data;
      showToast('Predictive maintenance data loaded successfully', 'success');
      return predictiveMaintenanceData;
    } else {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
  } catch (error) {
    console.error('Failed to fetch predictive maintenance data:', error);
    showToast('Failed to load equipment data', 'error');
    // Return mock data as fallback
    predictiveMaintenanceData = {
      summary: {
        totalEquipment: 23,
        healthyEquipment: 18,
        warningEquipment: 4,
        criticalEquipment: 1,
        costSaved: 12400,
        predictionsAccurate: 0.92
      },
      equipment: [
        {
          equipmentId: 'ELEV_A',
          equipmentName: 'Main Elevator A',
          equipmentType: 'elevator',
          healthStatus: { overall: 'critical', score: 0.65, trend: 'declining' },
          sensorReadings: [
            { type: 'vibration', value: 4.8, unit: 'mm/s', status: 'critical' },
            { type: 'temperature', value: 68, unit: '°C', status: 'warning' },
            { type: 'current', value: 14.2, unit: 'A', status: 'normal' }
          ]
        }
      ]
    };
    return predictiveMaintenanceData;
  } finally {
    isLoadingMaintenance = false;
  }
}

async function acknowledgeAlert(alertId) {
  try {
    const response = await fetch(`http://localhost:3000/api/predictive-maintenance/alerts/${alertId}/acknowledge`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    if (response.ok) {
      const result = await response.json();
      showToast(result.message, 'success');
      return true;
    } else {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
  } catch (error) {
    console.error('Failed to acknowledge alert:', error);
    showToast('Failed to acknowledge alert', 'error');
    return false;
  }
}

function createPredictiveMaintenanceDashboard() {
  return `
    <div class="min-h-screen bg-gradient-to-br from-orange-900 via-red-900 to-pink-800 text-white p-6 relative overflow-hidden">
      <!-- Animated Background -->
      <div class="absolute inset-0 opacity-20">
        <div class="absolute top-0 left-0 w-96 h-96 bg-orange-400 rounded-full filter blur-3xl animate-pulse" />
        <div class="absolute bottom-0 right-0 w-96 h-96 bg-red-400 rounded-full filter blur-3xl animate-pulse delay-1000" />
        <div class="absolute top-1/2 left-1/2 w-96 h-96 bg-pink-400 rounded-full filter blur-3xl animate-pulse delay-2000" />
      </div>

      <div class="relative z-10 max-w-7xl mx-auto">
        <!-- Header -->
        <header class="flex items-center justify-between mb-8">
          <div class="flex items-center space-x-4">
            <div class="w-16 h-16 bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl flex items-center justify-center">
              <span class="text-3xl">🔧</span>
            </div>
            <div>
              <h1 class="text-4xl font-bold bg-gradient-to-r from-orange-300 to-red-300 bg-clip-text text-transparent">
                Predictive Maintenance
              </h1>
              <p class="text-orange-200">AI-powered equipment health monitoring and failure prediction</p>
            </div>
          </div>
          <button onclick="showPage('dashboard')" class="glass px-6 py-3 rounded-xl hover:bg-white/20 transition-all duration-300 flex items-center space-x-2">
            <svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24">
              <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>
            </svg>
            <span>Back to Dashboard</span>
          </button>
        </header>

        <!-- Equipment Health Overview -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8" id="maintenance-overview-cards">
          <!-- Cards will be populated dynamically -->
        </div>

        <!-- Equipment Status Grid -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <!-- Critical Equipment Monitoring -->
          <div class="glass rounded-2xl p-6">
            <h2 class="text-2xl font-bold mb-6 flex items-center">
              <span class="mr-3">🎛️</span>
              Critical Equipment Monitor
            </h2>
            
            <div class="space-y-4" id="equipment-monitoring-list">
              <!-- Equipment will be populated dynamically -->
              <!-- Elevator A -->
              <div class="border border-red-500/30 bg-red-500/10 rounded-xl p-4">
                <div class="flex items-center justify-between mb-3">
                  <div class="flex items-center">
                    <div class="w-3 h-3 bg-red-400 rounded-full mr-3 animate-pulse"></div>
                    <span class="font-semibold">Main Elevator A</span>
                  </div>
                  <span class="text-xs px-2 py-1 bg-red-500/30 rounded-full">Critical</span>
                </div>
                
                <div class="grid grid-cols-3 gap-4 mb-4">
                  <div class="text-center">
                    <div class="text-sm text-gray-300">Vibration</div>
                    <div class="text-lg font-bold text-red-400">4.8 mm/s</div>
                    <div class="text-xs text-red-300">⚠️ High</div>
                  </div>
                  <div class="text-center">
                    <div class="text-sm text-gray-300">Temperature</div>
                    <div class="text-lg font-bold text-yellow-400">68°C</div>
                    <div class="text-xs text-yellow-300">⚠️ Elevated</div>
                  </div>
                  <div class="text-center">
                    <div class="text-sm text-gray-300">Current</div>
                    <div class="text-lg font-bold text-green-400">14.2A</div>
                    <div class="text-xs text-green-300">✓ Normal</div>
                  </div>
                </div>
                
                <div class="flex items-center justify-between">
                  <div class="text-sm">
                    <span class="text-red-400">Health Score: 65%</span>
                    <div class="text-xs text-gray-400">Predicted failure in 5-7 days</div>
                  </div>
                  <button class="px-3 py-1 bg-red-600 hover:bg-red-700 rounded text-xs transition-colors hover:scale-105 active:scale-95" onclick="scheduleEmergencyMaintenance('elevator-a')">
                    Emergency Service
                  </button>
                </div>
              </div>

              <!-- HVAC System -->
              <div class="border border-yellow-500/30 bg-yellow-500/10 rounded-xl p-4">
                <div class="flex items-center justify-between mb-3">
                  <div class="flex items-center">
                    <div class="w-3 h-3 bg-yellow-400 rounded-full mr-3"></div>
                    <span class="font-semibold">HVAC Central Unit</span>
                  </div>
                  <span class="text-xs px-2 py-1 bg-yellow-500/30 rounded-full">Warning</span>
                </div>
                
                <div class="grid grid-cols-3 gap-4 mb-4">
                  <div class="text-center">
                    <div class="text-sm text-gray-300">Vibration</div>
                    <div class="text-lg font-bold text-green-400">2.1 mm/s</div>
                    <div class="text-xs text-green-300">✓ Normal</div>
                  </div>
                  <div class="text-center">
                    <div class="text-sm text-gray-300">Temperature</div>
                    <div class="text-lg font-bold text-yellow-400">55°C</div>
                    <div class="text-xs text-yellow-300">⚠️ High</div>
                  </div>
                  <div class="text-center">
                    <div class="text-sm text-gray-300">Current</div>
                    <div class="text-lg font-bold text-yellow-400">16.8A</div>
                    <div class="text-xs text-yellow-300">⚠️ High</div>
                  </div>
                </div>
                
                <div class="flex items-center justify-between">
                  <div class="text-sm">
                    <span class="text-yellow-400">Health Score: 78%</span>
                    <div class="text-xs text-gray-400">Maintenance due in 12 days</div>
                  </div>
                  <button class="px-3 py-1 bg-yellow-600 hover:bg-yellow-700 rounded text-xs transition-colors hover:scale-105 active:scale-95" onclick="scheduleRegularMaintenance('hvac-central')">
                    Schedule Service
                  </button>
                </div>
              </div>

              <!-- Water Pump -->
              <div class="border border-green-500/30 bg-green-500/10 rounded-xl p-4">
                <div class="flex items-center justify-between mb-3">
                  <div class="flex items-center">
                    <div class="w-3 h-3 bg-green-400 rounded-full mr-3"></div>
                    <span class="font-semibold">Main Water Pump</span>
                  </div>
                  <span class="text-xs px-2 py-1 bg-green-500/30 rounded-full">Good</span>
                </div>
                
                <div class="grid grid-cols-3 gap-4 mb-4">
                  <div class="text-center">
                    <div class="text-sm text-gray-300">Vibration</div>
                    <div class="text-lg font-bold text-green-400">1.8 mm/s</div>
                    <div class="text-xs text-green-300">✓ Normal</div>
                  </div>
                  <div class="text-center">
                    <div class="text-sm text-gray-300">Temperature</div>
                    <div class="text-lg font-bold text-green-400">42°C</div>
                    <div class="text-xs text-green-300">✓ Normal</div>
                  </div>
                  <div class="text-center">
                    <div class="text-sm text-gray-300">Current</div>
                    <div class="text-lg font-bold text-green-400">11.5A</div>
                    <div class="text-xs text-green-300">✓ Normal</div>
                  </div>
                </div>
                
                <div class="flex items-center justify-between">
                  <div class="text-sm">
                    <span class="text-green-400">Health Score: 92%</span>
                    <div class="text-xs text-gray-400">Next maintenance in 28 days</div>
                  </div>
                  <button class="px-3 py-1 bg-green-600 hover:bg-green-700 rounded text-xs transition-colors hover:scale-105 active:scale-95" onclick="viewEquipmentDetails('water-pump')">
                    View Details
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Predictive Analytics -->
          <div class="glass rounded-2xl p-6">
            <h2 class="text-2xl font-bold mb-6 flex items-center">
              <span class="mr-3">📊</span>
              Predictive Analytics
            </h2>
            
            <!-- Failure Risk Chart -->
            <div class="mb-6">
              <h3 class="text-lg font-semibold mb-4">30-Day Failure Risk Analysis</h3>
              <div class="space-y-3">
                <div class="flex items-center justify-between">
                  <span class="text-sm">Main Elevator A</span>
                  <div class="flex items-center space-x-2">
                    <div class="w-32 bg-gray-700 rounded-full h-2">
                      <div class="bg-red-500 h-2 rounded-full" style="width: 85%"></div>
                    </div>
                    <span class="text-red-400 text-sm font-bold">85%</span>
                  </div>
                </div>
                
                <div class="flex items-center justify-between">
                  <span class="text-sm">HVAC Central Unit</span>
                  <div class="flex items-center space-x-2">
                    <div class="w-32 bg-gray-700 rounded-full h-2">
                      <div class="bg-yellow-500 h-2 rounded-full" style="width: 35%"></div>
                    </div>
                    <span class="text-yellow-400 text-sm font-bold">35%</span>
                  </div>
                </div>
                
                <div class="flex items-center justify-between">
                  <span class="text-sm">Water Pump System</span>
                  <div class="flex items-center space-x-2">
                    <div class="w-32 bg-gray-700 rounded-full h-2">
                      <div class="bg-green-500 h-2 rounded-full" style="width: 8%"></div>
                    </div>
                    <span class="text-green-400 text-sm font-bold">8%</span>
                  </div>
                </div>
                
                <div class="flex items-center justify-between">
                  <span class="text-sm">Backup Generator</span>
                  <div class="flex items-center space-x-2">
                    <div class="w-32 bg-gray-700 rounded-full h-2">
                      <div class="bg-green-500 h-2 rounded-full" style="width: 12%"></div>
                    </div>
                    <span class="text-green-400 text-sm font-bold">12%</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- AI Recommendations -->
            <div class="border border-blue-500/30 bg-blue-500/10 rounded-xl p-4">
              <h3 class="text-lg font-semibold mb-4 flex items-center">
                <span class="mr-2">🤖</span>
                AI Recommendations
              </h3>
              
              <div class="space-y-3">
                <div class="flex items-start space-x-3">
                  <div class="w-2 h-2 bg-red-400 rounded-full mt-2"></div>
                  <div class="flex-1">
                    <div class="text-sm font-medium">Urgent: Elevator A Cable Replacement</div>
                    <div class="text-xs text-gray-400">Detected: Cable tension anomaly, vibration spike pattern</div>
                    <div class="text-xs text-red-300">Estimated cost: $2,400 | Downtime prevented: 48hrs</div>
                  </div>
                </div>
                
                <div class="flex items-start space-x-3">
                  <div class="w-2 h-2 bg-yellow-400 rounded-full mt-2"></div>
                  <div class="flex-1">
                    <div class="text-sm font-medium">HVAC Filter & Bearing Service</div>
                    <div class="text-xs text-gray-400">Detected: Increased power consumption, temperature rise</div>
                    <div class="text-xs text-yellow-300">Estimated cost: $680 | Efficiency gain: 15%</div>
                  </div>
                </div>
                
                <div class="flex items-start space-x-3">
                  <div class="w-2 h-2 bg-green-400 rounded-full mt-2"></div>
                  <div class="flex-1">
                    <div class="text-sm font-medium">Water Pump Routine Maintenance</div>
                    <div class="text-xs text-gray-400">Detected: Normal wear pattern, scheduled service due</div>
                    <div class="text-xs text-green-300">Estimated cost: $320 | Preventive maintenance</div>
                  </div>
                </div>
              </div>
              
              <button class="w-full mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors hover:scale-105 active:scale-95" onclick="generateAISchedule()">
                Generate Optimized Schedule
              </button>
            </div>
          </div>
        </div>

        <!-- Maintenance Schedule & Alerts -->
        <div class="glass rounded-2xl p-6">
          <h2 class="text-2xl font-bold mb-6 flex items-center">
            <span class="mr-3">📅</span>
            Maintenance Schedule & Active Alerts
          </h2>
          
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <!-- Upcoming Maintenance -->
            <div>
              <h3 class="text-lg font-semibold mb-4">Upcoming Maintenance</h3>
              <div class="space-y-3">
                <div class="border border-white/20 rounded-lg p-3">
                  <div class="flex items-center justify-between mb-2">
                    <span class="font-medium">Elevator A - Emergency Service</span>
                    <span class="text-xs px-2 py-1 bg-red-500/30 rounded-full">Tomorrow</span>
                  </div>
                  <div class="text-sm text-gray-400">Technician: Mike Johnson | Est. 4-6 hours</div>
                  <div class="text-sm text-red-300">Critical cable replacement required</div>
                </div>
                
                <div class="border border-white/20 rounded-lg p-3">
                  <div class="flex items-center justify-between mb-2">
                    <span class="font-medium">HVAC System - Filter Service</span>
                    <span class="text-xs px-2 py-1 bg-yellow-500/30 rounded-full">Feb 15</span>
                  </div>
                  <div class="text-sm text-gray-400">Technician: Sarah Chen | Est. 2-3 hours</div>
                  <div class="text-sm text-yellow-300">Filter replacement & bearing lubrication</div>
                </div>
                
                <div class="border border-white/20 rounded-lg p-3">
                  <div class="flex items-center justify-between mb-2">
                    <span class="font-medium">Water Pump - Routine Check</span>
                    <span class="text-xs px-2 py-1 bg-green-500/30 rounded-full">Feb 20</span>
                  </div>
                  <div class="text-sm text-gray-400">Technician: Alex Rivera | Est. 1-2 hours</div>
                  <div class="text-sm text-green-300">Preventive maintenance inspection</div>
                </div>
              </div>
            </div>

            <!-- Active Alerts -->
            <div>
              <h3 class="text-lg font-semibold mb-4">Active Alerts</h3>
              <div class="space-y-3">
                <div class="border border-red-500/30 bg-red-500/10 rounded-lg p-3">
                  <div class="flex items-center justify-between mb-2">
                    <span class="font-medium text-red-300">Critical Vibration Alert</span>
                    <button class="text-xs px-2 py-1 bg-red-600 hover:bg-red-700 rounded transition-colors" onclick="acknowledgeAlert('vib-001')">
                      Acknowledge
                    </button>
                  </div>
                  <div class="text-sm text-gray-400">Elevator A | Triggered: 2 hours ago</div>
                  <div class="text-sm text-red-300">Vibration exceeded 4.0 mm/s threshold</div>
                </div>
                
                <div class="border border-yellow-500/30 bg-yellow-500/10 rounded-lg p-3">
                  <div class="flex items-center justify-between mb-2">
                    <span class="font-medium text-yellow-300">Temperature Warning</span>
                    <button class="text-xs px-2 py-1 bg-yellow-600 hover:bg-yellow-700 rounded transition-colors" onclick="acknowledgeAlert('temp-002')">
                      Acknowledge
                    </button>
                  </div>
                  <div class="text-sm text-gray-400">HVAC Central | Triggered: 6 hours ago</div>
                  <div class="text-sm text-yellow-300">Operating temperature above normal range</div>
                </div>
                
                <div class="border border-blue-500/30 bg-blue-500/10 rounded-lg p-3">
                  <div class="flex items-center justify-between mb-2">
                    <span class="font-medium text-blue-300">Maintenance Due</span>
                    <button class="text-xs px-2 py-1 bg-blue-600 hover:bg-blue-700 rounded transition-colors" onclick="scheduleService('maint-003')">
                      Schedule
                    </button>
                  </div>
                  <div class="text-sm text-gray-400">Backup Generator | Due: 3 days overdue</div>
                  <div class="text-sm text-blue-300">Quarterly maintenance inspection required</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

// Predictive Maintenance Helper Functions
async function scheduleEmergencyMaintenance(equipmentId) {
  showToast(`🚨 Scheduling emergency maintenance for ${equipmentId}...`, 'warning');
  
  // Simulate API call to schedule emergency maintenance
  try {
    setTimeout(async () => {
      showToast(`Emergency maintenance scheduled for ${equipmentId} - Technician dispatched`, 'success');
      // Refresh data to show updated status
      const refreshedData = await fetchPredictiveMaintenanceData();
      if (refreshedData) {
        populateMaintenanceOverviewCards(refreshedData);
        populateEquipmentMonitoring(refreshedData);
      }
    }, 1500);
  } catch (error) {
    showToast('Failed to schedule emergency maintenance', 'error');
  }
}

async function scheduleMaintenance(equipmentId) {
  showToast(`📅 Scheduling maintenance for ${equipmentId}...`, 'info');
  
  // Simulate API call to schedule regular maintenance
  try {
    setTimeout(async () => {
      showToast(`Maintenance scheduled for ${equipmentId} - Added to calendar`, 'success');
      // Refresh data to show updated status
      const refreshedData = await fetchPredictiveMaintenanceData();
      if (refreshedData) {
        populateMaintenanceOverviewCards(refreshedData);
        populateEquipmentMonitoring(refreshedData);
      }
    }, 1000);
  } catch (error) {
    showToast('Failed to schedule maintenance', 'error');
  }
}

function viewDetails(equipmentId) {
  showToast(`📊 Loading detailed analytics for ${equipmentId}...`, 'info');
  
  setTimeout(() => {
    showToast(`Detailed view loaded for ${equipmentId} - Check analytics panel`, 'success');
  }, 800);
}

async function generateMaintenanceSchedule() {
  showToast('🤖 AI is generating optimized maintenance schedule...', 'info');
  
  try {
    // Simulate AI processing time
    setTimeout(() => {
      showToast('✅ AI-optimized schedule generated! 15% cost reduction achieved.', 'success');
    }, 3000);
  } catch (error) {
    showToast('Failed to generate schedule', 'error');
  }
}

async function acknowledgeMaintenanceAlert(alertId) {
  const success = await acknowledgeAlert(alertId);
  if (success) {
    // Update UI to reflect acknowledged alert
    const alertElement = document.querySelector(`[data-alert-id="${alertId}"]`);
    if (alertElement) {
      alertElement.style.opacity = '0.6';
      alertElement.querySelector('.acknowledge-btn').textContent = 'Acknowledged';
      alertElement.querySelector('.acknowledge-btn').disabled = true;
    }
  }
}

function scheduleService(serviceId) {
  showToast(`🔧 Opening scheduler for service ${serviceId}...`, 'info');
  
  setTimeout(() => {
    showToast(`Service ${serviceId} added to maintenance queue`, 'success');
  }, 1000);
}

// Populate maintenance overview cards with real data
function populateMaintenanceOverviewCards(data) {
  const cardsContainer = document.getElementById('maintenance-overview-cards');
  if (!cardsContainer || !data?.summary) return;
  
  const { summary } = data;
  const costSavedK = Math.round(summary.costSaved / 1000 * 10) / 10;
  
  cardsContainer.innerHTML = `
    <div class="glass rounded-2xl p-6 hover:bg-white/15 transition-all duration-300">
      <div class="flex items-center justify-between mb-4">
        <span class="text-green-300 text-2xl">✅</span>
        <span class="text-xs px-2 py-1 bg-green-500/30 rounded-full">Excellent</span>
      </div>
      <h3 class="text-2xl font-bold text-white">${summary.healthyEquipment}</h3>
      <p class="text-green-200 text-sm">Healthy Equipment</p>
      <div class="mt-2 text-xs text-green-300">95-100% health score</div>
    </div>

    <div class="glass rounded-2xl p-6 hover:bg-white/15 transition-all duration-300">
      <div class="flex items-center justify-between mb-4">
        <span class="text-yellow-300 text-2xl">⚠️</span>
        <span class="text-xs px-2 py-1 bg-yellow-500/30 rounded-full">Warning</span>
      </div>
      <h3 class="text-2xl font-bold text-white">${summary.warningEquipment}</h3>
      <p class="text-yellow-200 text-sm">Needs Attention</p>
      <div class="mt-2 text-xs text-yellow-300">70-94% health score</div>
    </div>

    <div class="glass rounded-2xl p-6 hover:bg-white/15 transition-all duration-300">
      <div class="flex items-center justify-between mb-4">
        <span class="text-red-300 text-2xl">🚨</span>
        <span class="text-xs px-2 py-1 bg-red-500/30 rounded-full">Critical</span>
      </div>
      <h3 class="text-2xl font-bold text-white">${summary.criticalEquipment}</h3>
      <p class="text-red-200 text-sm">Critical Issues</p>
      <div class="mt-2 text-xs text-red-300">Below 70% health score</div>
    </div>

    <div class="glass rounded-2xl p-6 hover:bg-white/15 transition-all duration-300">
      <div class="flex items-center justify-between mb-4">
        <span class="text-blue-300 text-2xl">💰</span>
        <span class="text-xs px-2 py-1 bg-blue-500/30 rounded-full">Saved</span>
      </div>
      <h3 class="text-2xl font-bold text-white">$${costSavedK}K</h3>
      <p class="text-blue-200 text-sm">Cost Saved</p>
      <div class="mt-2 text-xs text-blue-300">This month</div>
    </div>
  `;
}

// Populate equipment monitoring list with real data
function populateEquipmentMonitoring(data) {
  const listContainer = document.getElementById('equipment-monitoring-list');
  if (!listContainer || !data?.equipment) return;
  
  listContainer.innerHTML = data.equipment.map(equipment => {
    const healthScore = Math.round(equipment.healthStatus.score * 100);
    let statusColor, statusText, statusBg;
    
    if (equipment.healthStatus.overall === 'critical') {
      statusColor = 'red';
      statusText = 'Critical';
      statusBg = 'border-red-500/30 bg-red-500/10';
    } else if (equipment.healthStatus.overall === 'fair') {
      statusColor = 'yellow';
      statusText = 'Warning';
      statusBg = 'border-yellow-500/30 bg-yellow-500/10';
    } else {
      statusColor = 'green';
      statusText = 'Good';
      statusBg = 'border-green-500/30 bg-green-500/10';
    }
    
    return `
      <div class="border ${statusBg} rounded-xl p-4">
        <div class="flex items-center justify-between mb-3">
          <div class="flex items-center">
            <div class="w-3 h-3 bg-${statusColor}-400 rounded-full mr-3 ${equipment.healthStatus.overall === 'critical' ? 'animate-pulse' : ''}"></div>
            <span class="font-semibold">${equipment.equipmentName}</span>
          </div>
          <span class="text-xs px-2 py-1 bg-${statusColor}-500/30 rounded-full">${statusText}</span>
        </div>
        
        <div class="grid grid-cols-3 gap-4 mb-4">
          ${equipment.sensorReadings.map(sensor => `
            <div class="text-center">
              <div class="text-sm text-gray-300">${sensor.type.charAt(0).toUpperCase() + sensor.type.slice(1)}</div>
              <div class="text-lg font-bold text-${sensor.status === 'critical' ? 'red' : sensor.status === 'warning' ? 'yellow' : 'green'}-400">
                ${sensor.value}${sensor.unit}
              </div>
              <div class="text-xs text-${sensor.status === 'critical' ? 'red' : sensor.status === 'warning' ? 'yellow' : 'green'}-300">
                ${sensor.status === 'critical' ? '⚠️ High' : sensor.status === 'warning' ? '⚠️ Elevated' : '✓ Normal'}
              </div>
            </div>
          `).join('')}
        </div>
        
        <div class="flex items-center justify-between">
          <div class="text-sm">
            <span class="text-${statusColor}-400">Health Score: ${healthScore}%</span>
            <div class="text-xs text-gray-400">${equipment.predictions?.failureRisk?.timeframe || 'Stable'}</div>
          </div>
          <button class="px-3 py-1 bg-${statusColor}-600 hover:bg-${statusColor}-700 rounded text-xs transition-colors" 
                  onclick="${equipment.healthStatus.overall === 'critical' ? `scheduleEmergencyMaintenance('${equipment.equipmentId}')` : `scheduleMaintenance('${equipment.equipmentId}')`}">
            ${equipment.healthStatus.overall === 'critical' ? 'Emergency Service' : 'Schedule Service'}
          </button>
        </div>
      </div>
    `;
  }).join('');
}

// Initialize Predictive Maintenance Event Listeners
async function initializePredictiveMaintenance() {
  // Load data first
  const data = await fetchPredictiveMaintenanceData();
  if (data) {
    populateMaintenanceOverviewCards(data);
    populateEquipmentMonitoring(data);
  }
  
  // Real-time sensor monitoring simulation
  setInterval(() => {
    // Simulate sensor updates
    const vibrationElements = document.querySelectorAll('[data-sensor="vibration"]');
    vibrationElements.forEach(el => {
      const currentValue = parseFloat(el.textContent);
      const newValue = currentValue + (Math.random() - 0.5) * 0.2;
      el.textContent = newValue.toFixed(1);
      
      // Update status based on value
      const status = el.nextElementSibling;
      if (newValue > 4.0) {
        status.textContent = '⚠️ High';
        status.className = 'text-xs text-red-300';
      } else if (newValue > 3.0) {
        status.textContent = '⚠️ Elevated';
        status.className = 'text-xs text-yellow-300';
      } else {
        status.textContent = '✓ Normal';
        status.className = 'text-xs text-green-300';
      }
    });
  }, 5000); // Update every 5 seconds
}

// Toast notification function (if not already defined)
if (typeof showToast === 'undefined') {
  function showToast(message, type = 'info') {
    console.log(`Toast [${type}]: ${message}`);
  }
}
