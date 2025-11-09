// Smart Building System with Real Backend Connectivity
console.log('🧪 LOADING SMART BUILDING SYSTEM...');

// Global state
let systemStatus = {
  frontend: 'online',
  backend: 'checking', 
  database: 'checking'
};

let currentPage = 'home';
let backendData = null;

// API helper functions
async function checkBackendStatus() {
  try {
    const response = await fetch('http://localhost:3000/api/test');
    if (response.ok) {
      const data = await response.json();
      systemStatus.backend = 'online';
      systemStatus.database = 'online';
      backendData = data;
      return data;
    } else {
      systemStatus.backend = 'offline';
      systemStatus.database = 'offline';
      return null;
    }
  } catch (error) {
    console.error('Backend check failed:', error);
    systemStatus.backend = 'offline';
    systemStatus.database = 'offline';
    return null;
  }
}

// Update status indicators
function updateStatusIndicators() {
  const statuses = ['frontend', 'backend', 'database'];
  statuses.forEach(service => {
    const indicator = document.getElementById(`status-${service}`);
    if (indicator) {
      const status = systemStatus[service];
      if (status === 'online') {
        indicator.style.background = '#00ff00';
        indicator.style.boxShadow = '0 0 20px rgba(0,255,0,0.6)';
      } else if (status === 'offline') {
        indicator.style.background = '#ff4444';
        indicator.style.boxShadow = '0 0 20px rgba(255,68,68,0.6)';
      } else {
        indicator.style.background = '#ffaa00';
        indicator.style.boxShadow = '0 0 20px rgba(255,170,0,0.6)';
      }
    }
  });
  
  // Update status text
  const statusText = document.getElementById('system-status-text');
  if (statusText) {
    const allOnline = Object.values(systemStatus).every(status => status === 'online');
    statusText.textContent = allOnline ? 
      '✅ All Systems Online' : 
      '⚠️ Some Systems Offline - Check Configuration';
    statusText.style.color = allOnline ? '#90EE90' : '#FFB347';
  }
}

// Navigation functions
function showPage(page) {
  currentPage = page;
  const root = document.getElementById('root');
  
  if (page === 'home') {
    showHomePage();
  } else if (page === 'dashboard') {
    showDashboard();
  }
}

function showHomePage() {
  const root = document.getElementById('root');
  root.innerHTML = `
    <div style="
      min-height: 100vh;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 40px 20px;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      color: white;
    ">
      <div style="max-width: 1200px; margin: 0 auto;">
        <header style="text-align: center; margin-bottom: 60px;">
          <div style="
            width: 80px; 
            height: 80px; 
            background: rgba(255,255,255,0.2); 
            border-radius: 20px; 
            display: inline-flex; 
            align-items: center; 
            justify-content: center; 
            font-size: 36px;
            margin-bottom: 20px;
            backdrop-filter: blur(10px);
            border: 1px solid rgba(255,255,255,0.3);
            cursor: pointer;
          " onclick="showPage('home')">🏢</div>
          <h1 style="
            font-size: 3.5rem; 
            font-weight: 700; 
            margin: 0 0 20px 0;
            background: linear-gradient(45deg, #ffffff, #e0e7ff);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
          ">Smart Building Management System</h1>
          <p style="font-size: 1.25rem; opacity: 0.9; margin: 0;">
            Intelligent IoT-powered building automation and monitoring
          </p>
        </header>

        <div style="
          display: grid; 
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); 
          gap: 30px;
          margin-bottom: 40px;
        ">
          <div style="
            background: rgba(255,255,255,0.15);
            backdrop-filter: blur(10px);
            border: 1px solid rgba(255,255,255,0.2);
            border-radius: 16px;
            padding: 30px;
            transition: transform 0.3s ease;
            cursor: pointer;
          " onclick="showPage('dashboard')" onmouseover="this.style.transform='translateY(-5px)'" onmouseout="this.style.transform='translateY(0)'">
            <h3 style="
              display: flex; 
              align-items: center; 
              font-size: 1.5rem; 
              font-weight: 600; 
              margin: 0 0 15px 0;
              color: #90EE90;
            ">
              <span style="margin-right: 12px; font-size: 2rem;">⚡</span>
              Energy Management
            </h3>
            <p style="opacity: 0.85; line-height: 1.6; margin: 0;">
              AI-powered energy optimization with real-time monitoring and predictive analytics
            </p>
          </div>

          <div style="
            background: rgba(255,255,255,0.15);
            backdrop-filter: blur(10px);
            border: 1px solid rgba(255,255,255,0.2);
            border-radius: 16px;
            padding: 30px;
            transition: transform 0.3s ease;
            cursor: pointer;
          " onclick="showPage('dashboard')" onmouseover="this.style.transform='translateY(-5px)'" onmouseout="this.style.transform='translateY(0)'">
            <h3 style="
              display: flex; 
              align-items: center; 
              font-size: 1.5rem; 
              font-weight: 600; 
              margin: 0 0 15px 0;
              color: #FFB347;
            ">
              <span style="margin-right: 12px; font-size: 2rem;">🔒</span>
              Access Control
            </h3>
            <p style="opacity: 0.85; line-height: 1.6; margin: 0;">
              Advanced security with digital access cards, visitor management, and audit trails
            </p>
          </div>

          <div style="
            background: rgba(255,255,255,0.15);
            backdrop-filter: blur(10px);
            border: 1px solid rgba(255,255,255,0.2);
            border-radius: 16px;
            padding: 30px;
            transition: transform 0.3s ease;
            cursor: pointer;
          " onclick="showPage('dashboard')" onmouseover="this.style.transform='translateY(-5px)'" onmouseout="this.style.transform='translateY(0)'">
            <h3 style="
              display: flex; 
              align-items: center; 
              font-size: 1.5rem; 
              font-weight: 600; 
              margin: 0 0 15px 0;
              color: #87CEEB;
            ">
              <span style="margin-right: 12px; font-size: 2rem;">📊</span>
              Analytics Dashboard
            </h3>
            <p style="opacity: 0.85; line-height: 1.6; margin: 0;">
              Comprehensive insights with real-time data visualization and reporting
            </p>
          </div>
        </div>

        <div style="
          text-align: center;
          background: rgba(255,255,255,0.1);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255,255,255,0.2);
          border-radius: 16px;
          padding: 40px;
        ">
          <h2 style="
            font-size: 2rem; 
            font-weight: 600; 
            margin: 0 0 20px 0;
            color: #98FB98;
          ">🚀 System Status</h2>
          <div style="
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 20px;
            margin-bottom: 30px;
          ">
            <div style="text-align: center;">
              <div id="status-frontend" style="
                width: 20px; 
                height: 20px; 
                background: #00ff00; 
                border-radius: 50%; 
                display: inline-block;
                margin-bottom: 8px;
                box-shadow: 0 0 20px rgba(0,255,0,0.6);
                animation: pulse 2s infinite;
              "></div>
              <div style="font-weight: 500;">Frontend: Online</div>
            </div>
            <div style="text-align: center;">
              <div id="status-backend" style="
                width: 20px; 
                height: 20px; 
                background: #ffaa00; 
                border-radius: 50%; 
                display: inline-block;
                margin-bottom: 8px;
                box-shadow: 0 0 20px rgba(255,170,0,0.6);
              "></div>
              <div style="font-weight: 500;">Backend: Checking</div>
            </div>
            <div style="text-align: center;">
              <div id="status-database" style="
                width: 20px; 
                height: 20px; 
                background: #ffaa00; 
                border-radius: 50%; 
                display: inline-block;
                margin-bottom: 8px;
                box-shadow: 0 0 20px rgba(255,170,0,0.6);
              "></div>
              <div style="font-weight: 500;">Database: Checking</div>
            </div>
          </div>
          
          <div id="system-status-text" style="
            font-size: 1.2rem; 
            font-weight: 600; 
            margin-bottom: 20px;
            color: #FFB347;
          ">⚠️ Checking System Status...</div>
          
          <button 
            onclick="showPage('dashboard')" 
            style="
              background: linear-gradient(45deg, #FF6B6B, #4ECDC4);
              color: white;
              border: none;
              padding: 16px 32px;
              font-size: 1.1rem;
              font-weight: 600;
              border-radius: 12px;
              cursor: pointer;
              transition: all 0.3s ease;
              box-shadow: 0 8px 25px rgba(0,0,0,0.2);
            "
            onmouseover="this.style.transform='translateY(-2px)'; this.style.boxShadow='0 12px 35px rgba(0,0,0,0.3)'"
            onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='0 8px 25px rgba(0,0,0,0.2)'"
          >
            🎯 Access Dashboard
          </button>
        </div>
      </div>
    </div>

    <style>
      @keyframes pulse {
        0%, 100% { transform: scale(1); opacity: 1; }
        50% { transform: scale(1.2); opacity: 0.7; }
      }
    </style>
  `;
  
  updateStatusIndicators();
}

function showDashboard() {
  const root = document.getElementById('root');
  
  // Load the enhanced interactive dashboard
  root.innerHTML = createEnhancedBuildingDashboard();
  
  // Tailwind CSS is now loaded in HTML head - no need to load via JS
  updateDashboardStatus();
  updateHeaderTime();
  setInterval(updateHeaderTime, 1000);
}

function updateDashboardStatus() {
  // Update status indicators in the new Tailwind dashboard
  // This function is called after the dashboard loads to sync status
  
  console.log('Dashboard status updated:', systemStatus);
  
  // If we're on the dashboard page, we could update specific elements
  // The new dashboard has its own status management built-in
  
  // Just log the current status for now - the new dashboard handles its own updates
  if (currentPage === 'dashboard') {
    console.log('Current system status:', {
      frontend: systemStatus.frontend,
      backend: systemStatus.backend,
      database: systemStatus.database,
      backendData: backendData
    });
  }
}

function updateTime() {
  const timeElement = document.getElementById('current-time');
  if (timeElement) {
    timeElement.textContent = new Date().toLocaleTimeString();
  }
}

// Initialize the app
document.addEventListener('DOMContentLoaded', async function() {
  console.log('✅ DOM READY - Initializing Smart Building System');
  
  // Set frontend as online
  systemStatus.frontend = 'online';
  
  // Check backend status
  await checkBackendStatus();
  
  // Show home page
  showHomePage();
  
  // Set up periodic status checks
  setInterval(async () => {
    await checkBackendStatus();
    updateStatusIndicators();
    if (currentPage === 'dashboard') {
      updateDashboardStatus();
    }
  }, 10000); // Check every 10 seconds
  
  console.log('✅ Smart Building System Initialized Successfully!');
});



