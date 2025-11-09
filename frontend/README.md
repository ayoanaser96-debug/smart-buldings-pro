# Smart Building Management System - Frontend

## Technology Stack

### Core Framework
- **Framework**: React 18+ with TypeScript
- **State Management**: Redux Toolkit + RTK Query
- **Routing**: React Router DOM v6
- **UI Library**: Material-UI (MUI) v5
- **Charts & Visualization**: Chart.js with react-chartjs-2
- **Build Tools**: Vite
- **Testing**: Jest + React Testing Library + Playwright (E2E)

### Key Dependencies
```json
{
  "react": "^18.2.0",
  "react-dom": "^18.2.0",
  "typescript": "^5.2.2",
  "@reduxjs/toolkit": "^1.9.7",
  "react-redux": "^8.1.3",
  "react-router-dom": "^6.16.0",
  "@mui/material": "^5.14.0",
  "@mui/icons-material": "^5.14.0",
  "@mui/x-data-grid": "^6.16.0",
  "@mui/x-date-pickers": "^6.16.0",
  "chart.js": "^4.4.0",
  "react-chartjs-2": "^5.2.0",
  "socket.io-client": "^4.7.2",
  "axios": "^1.5.0",
  "formik": "^2.4.5",
  "yup": "^1.3.3"
}
```

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    Frontend Architecture                    │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │Manager Portal│  │Tenant Portal │  │Mobile App    │      │
│  │              │  │              │  │(React Native)│      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│                                                             │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │               Shared Components Layer                   │  │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐   │  │
│  │  │Dashboard │ │ Device   │ │ Energy   │ │ Access   │   │  │
│  │  │Components│ │ Mgmt     │ │Analytics │ │ Control  │   │  │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────┘   │  │
│  └─────────────────────────────────────────────────────────┘  │
│                                                             │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │                  State Management                       │  │
│  │    Redux Store + RTK Query + WebSocket Client          │  │
│  └─────────────────────────────────────────────────────────┘  │
│                                                             │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │                  Services Layer                         │  │
│  │    API Client + Authentication + Real-time Updates     │  │
│  └─────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

## Project Structure

```
frontend/
├── public/                     # Static assets
│   ├── favicon.ico
│   ├── manifest.json
│   └── robots.txt
├── src/
│   ├── components/            # Reusable UI components
│   │   ├── common/           # Generic components (Button, Input, Modal)
│   │   ├── charts/           # Chart components (LineChart, BarChart, Gauge)
│   │   ├── forms/            # Form components (DeviceForm, UserForm)
│   │   ├── layout/           # Layout components (Header, Sidebar, Footer)
│   │   └── data/             # Data display components (DataGrid, Cards)
│   ├── pages/                # Page components (route-level)
│   │   ├── auth/             # Authentication pages
│   │   │   ├── Login.tsx
│   │   │   ├── Register.tsx
│   │   │   └── ForgotPassword.tsx
│   │   ├── dashboard/        # Dashboard pages
│   │   │   ├── Overview.tsx
│   │   │   ├── Energy.tsx
│   │   │   └── Devices.tsx
│   │   ├── devices/          # Device management pages
│   │   │   ├── DeviceList.tsx
│   │   │   ├── DeviceDetail.tsx
│   │   │   └── DeviceConfig.tsx
│   │   ├── energy/           # Energy monitoring pages
│   │   │   ├── EnergyDashboard.tsx
│   │   │   ├── Analytics.tsx
│   │   │   └── Reports.tsx
│   │   ├── access/           # Access control pages
│   │   │   ├── AccessControl.tsx
│   │   │   ├── VisitorManagement.tsx
│   │   │   └── AccessLogs.tsx
│   │   ├── alerts/           # Alert management pages
│   │   │   ├── AlertsList.tsx
│   │   │   └── AlertDetail.tsx
│   │   ├── maintenance/      # Maintenance pages
│   │   │   ├── MaintenanceRequests.tsx
│   │   │   └── WorkOrders.tsx
│   │   ├── users/            # User management pages
│   │   │   ├── UserList.tsx
│   │   │   └── UserProfile.tsx
│   │   └── settings/         # Settings pages
│   │       ├── SystemSettings.tsx
│   │       ├── SiteSettings.tsx
│   │       └── NotificationSettings.tsx
│   ├── hooks/                # Custom React hooks
│   │   ├── useAuth.ts
│   │   ├── useWebSocket.ts
│   │   ├── useLocalStorage.ts
│   │   └── useDeviceStatus.ts
│   ├── services/             # API services
│   │   ├── api.ts            # Axios configuration
│   │   ├── auth.ts           # Authentication API
│   │   ├── devices.ts        # Device management API
│   │   ├── energy.ts         # Energy monitoring API
│   │   ├── access.ts         # Access control API
│   │   ├── alerts.ts         # Alert management API
│   │   └── websocket.ts      # WebSocket service
│   ├── store/                # Redux store configuration
│   │   ├── index.ts          # Store setup
│   │   ├── slices/           # Redux slices
│   │   │   ├── authSlice.ts
│   │   │   ├── devicesSlice.ts
│   │   │   ├── energySlice.ts
│   │   │   ├── alertsSlice.ts
│   │   │   └── uiSlice.ts
│   │   └── api/              # RTK Query API slices
│   │       ├── authApi.ts
│   │       ├── devicesApi.ts
│   │       ├── energyApi.ts
│   │       └── alertsApi.ts
│   ├── types/                # TypeScript type definitions
│   │   ├── auth.ts
│   │   ├── device.ts
│   │   ├── energy.ts
│   │   ├── access.ts
│   │   ├── alert.ts
│   │   └── api.ts
│   ├── utils/                # Utility functions
│   │   ├── constants.ts      # App constants
│   │   ├── formatters.ts     # Data formatting utilities
│   │   ├── validators.ts     # Form validation
│   │   ├── dateHelpers.ts    # Date manipulation
│   │   └── chartHelpers.ts   # Chart configuration helpers
│   ├── styles/               # Global styles and themes
│   │   ├── theme.ts          # MUI theme configuration
│   │   ├── globals.css       # Global CSS
│   │   └── components.css    # Component-specific styles
│   ├── assets/               # Static assets (images, icons)
│   │   ├── images/
│   │   └── icons/
│   ├── App.tsx               # Main App component
│   ├── main.tsx              # Entry point
│   └── vite-env.d.ts         # Vite type definitions
├── tests/                    # Test files
│   ├── __mocks__/           # Test mocks
│   ├── components/          # Component tests
│   ├── pages/               # Page tests
│   ├── utils/               # Utility tests
│   └── e2e/                 # End-to-end tests
├── .env.example             # Environment variables template
├── .eslintrc.js             # ESLint configuration
├── .prettierrc              # Prettier configuration
├── vite.config.ts           # Vite configuration
├── tsconfig.json            # TypeScript configuration
├── package.json
└── README.md
```

## User Interface Design

### Manager Portal Features

#### 1. Dashboard Overview
- **Site Summary Cards**: Active devices, energy consumption, alerts, occupancy
- **Real-time Metrics**: Live data feeds with auto-refresh
- **Quick Actions**: Common tasks and shortcuts
- **System Health**: Overall system status and performance indicators

#### 2. Device Management
- **Device Grid**: Sortable, filterable list of all devices
- **Device Details**: Configuration, status, historical data
- **Bulk Operations**: Mass configuration updates, device grouping
- **Device Commissioning**: Wizard for adding new devices

#### 3. Energy Dashboard
- **Consumption Charts**: Real-time and historical energy usage
- **Cost Analysis**: Billing breakdown, cost per kWh, demand charges
- **Efficiency Metrics**: Benchmarking, efficiency scores, recommendations
- **Load Profiles**: Peak demand analysis, load forecasting

#### 4. Access Control Center
- **Door Status**: Real-time door lock/unlock status
- **Access Logs**: Searchable history of all access events
- **User Management**: Card assignments, access permissions
- **Visitor System**: Temporary access codes, visitor registration

#### 5. Alert Management
- **Alert Dashboard**: Active alerts by severity and category
- **Alert History**: Resolved alerts, response times, patterns
- **Notification Settings**: Email, SMS, push notification preferences
- **Escalation Rules**: Automated alert escalation workflows

### Tenant Portal Features

#### 1. Tenant Dashboard
- **Space Overview**: Assigned spaces, current occupancy
- **Environmental Controls**: Temperature, lighting preferences
- **Energy Usage**: Personal consumption tracking and tips
- **Maintenance Requests**: Submit and track service requests

#### 2. Comfort Controls
- **HVAC Control**: Set temperature preferences within allowed ranges
- **Lighting Control**: Adjust lighting levels and schedules
- **Blind Control**: Automated or manual blind/shade control
- **Air Quality**: Monitor CO2, humidity, air quality metrics

### Mobile App Features

#### 1. Mobile-First Design
- **Responsive Layout**: Optimized for smartphones and tablets
- **Touch Interface**: Finger-friendly controls and navigation
- **Offline Support**: Critical functions work without internet
- **Push Notifications**: Real-time alerts and updates

#### 2. Quick Actions
- **Door Control**: Unlock doors, check access status
- **Space Booking**: Reserve meeting rooms, common areas
- **Emergency**: Quick access to emergency contacts and procedures
- **QR Code**: Scan QR codes for device information and controls

## Component Library

### Core UI Components

```typescript
// Button Component
interface ButtonProps {
  variant: 'primary' | 'secondary' | 'danger' | 'ghost';
  size: 'small' | 'medium' | 'large';
  disabled?: boolean;
  loading?: boolean;
  icon?: ReactNode;
  onClick: () => void;
  children: ReactNode;
}

// DataGrid Component
interface DataGridProps<T> {
  data: T[];
  columns: GridColumn<T>[];
  loading?: boolean;
  pagination?: PaginationProps;
  sorting?: SortingProps;
  filtering?: FilteringProps;
  selection?: SelectionProps;
  onRowClick?: (row: T) => void;
}

// Chart Components
interface LineChartProps {
  data: ChartData;
  options?: ChartOptions;
  height?: number;
  realTime?: boolean;
  updateInterval?: number;
}

// Modal Component
interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  size: 'small' | 'medium' | 'large' | 'fullscreen';
  children: ReactNode;
  actions?: ReactNode;
}
```

### Dashboard Widgets

```typescript
// Metric Card
interface MetricCardProps {
  title: string;
  value: string | number;
  unit?: string;
  trend?: 'up' | 'down' | 'stable';
  trendValue?: number;
  icon?: ReactNode;
  color?: 'primary' | 'success' | 'warning' | 'error';
}

// Device Status Card
interface DeviceStatusProps {
  device: Device;
  showControls?: boolean;
  onControlChange?: (control: string, value: any) => void;
}

// Energy Gauge
interface EnergyGaugeProps {
  current: number;
  target: number;
  max: number;
  unit: string;
  label: string;
}
```

## State Management

### Redux Store Structure

```typescript
interface RootState {
  auth: AuthState;
  ui: UIState;
  devices: DevicesState;
  energy: EnergyState;
  access: AccessState;
  alerts: AlertsState;
  maintenance: MaintenanceState;
}

interface AuthState {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

interface DevicesState {
  devices: Device[];
  selectedDevice: Device | null;
  loading: boolean;
  error: string | null;
  filters: DeviceFilters;
}

interface EnergyState {
  currentUsage: EnergyReading[];
  historicalData: EnergyReading[];
  analytics: EnergyAnalytics;
  loading: boolean;
  error: string | null;
}
```

### RTK Query API Configuration

```typescript
// Base API configuration
export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: '/api/v1',
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.token;
      if (token) {
        headers.set('authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ['User', 'Device', 'Energy', 'Alert', 'Access'],
  endpoints: () => ({}),
});

// Device API endpoints
export const devicesApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getDevices: builder.query<Device[], DeviceFilters>({
      query: (filters) => ({
        url: 'devices',
        params: filters,
      }),
      providesTags: ['Device'],
    }),
    getDevice: builder.query<Device, string>({
      query: (id) => `devices/${id}`,
      providesTags: (result, error, id) => [{ type: 'Device', id }],
    }),
    updateDevice: builder.mutation<Device, Partial<Device>>({
      query: ({ id, ...patch }) => ({
        url: `devices/${id}`,
        method: 'PATCH',
        body: patch,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Device', id }],
    }),
  }),
});
```

## Real-Time Data Management

### WebSocket Integration

```typescript
// WebSocket service
class WebSocketService {
  private socket: Socket | null = null;
  private store: AppStore;

  connect(token: string) {
    this.socket = io(WS_URL, {
      auth: { token },
      transports: ['websocket'],
    });

    this.socket.on('device:update', (data) => {
      this.store.dispatch(devicesSlice.actions.updateDevice(data));
    });

    this.socket.on('energy:reading', (data) => {
      this.store.dispatch(energySlice.actions.addReading(data));
    });

    this.socket.on('alert:new', (data) => {
      this.store.dispatch(alertsSlice.actions.addAlert(data));
      // Show toast notification
      toast.warning(data.title);
    });
  }

  subscribe(channels: string[]) {
    if (this.socket) {
      this.socket.emit('subscribe', channels);
    }
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }
}
```

## Performance Optimization

### Code Splitting & Lazy Loading

```typescript
// Lazy load major pages
const Dashboard = lazy(() => import('./pages/dashboard/Overview'));
const Devices = lazy(() => import('./pages/devices/DeviceList'));
const Energy = lazy(() => import('./pages/energy/EnergyDashboard'));
const Access = lazy(() => import('./pages/access/AccessControl'));

// Route configuration with suspense
<Router>
  <Routes>
    <Route
      path="/dashboard"
      element={
        <Suspense fallback={<LoadingSpinner />}>
          <Dashboard />
        </Suspense>
      }
    />
  </Routes>
</Router>
```

### Memoization & Performance

```typescript
// Memoized components for expensive renders
const DeviceChart = memo(({ data, options }: DeviceChartProps) => {
  return <Line data={data} options={options} />;
});

// Memoized selectors
const selectActiveDevices = createSelector(
  (state: RootState) => state.devices.devices,
  (devices) => devices.filter(device => device.status === 'online')
);

// Virtual scrolling for large lists
const VirtualizedDeviceList = ({ devices }: { devices: Device[] }) => {
  return (
    <FixedSizeList
      height={600}
      itemCount={devices.length}
      itemSize={80}
      itemData={devices}
    >
      {DeviceListItem}
    </FixedSizeList>
  );
};
```

## Security Implementation

### Authentication & Authorization

```typescript
// Protected route component
const ProtectedRoute = ({ children, requiredPermissions }: ProtectedRouteProps) => {
  const { user, isAuthenticated } = useAuth();
  const hasPermission = usePermissions(requiredPermissions);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!hasPermission) {
    return <UnauthorizedPage />;
  }

  return <>{children}</>;
};

// Permission hook
const usePermissions = (requiredPermissions: string[]) => {
  const { user } = useAuth();
  
  return useMemo(() => {
    if (!user?.permissions) return false;
    return requiredPermissions.every(permission => 
      user.permissions.includes(permission)
    );
  }, [user?.permissions, requiredPermissions]);
};
```

### Data Validation & Sanitization

```typescript
// Form validation with Yup
const deviceSchema = yup.object({
  name: yup.string().required('Device name is required').max(100),
  deviceType: yup.string().required('Device type is required'),
  location: yup.object({
    building: yup.string().required(),
    floor: yup.number().min(1).max(100),
    room: yup.string().required()
  }),
  thresholds: yup.object({
    temperature: yup.object({
      min: yup.number().min(-50).max(50),
      max: yup.number().min(-50).max(50)
    })
  })
});

// XSS protection for user inputs
const sanitizeInput = (input: string): string => {
  return DOMPurify.sanitize(input, {
    ALLOWED_TAGS: [],
    ALLOWED_ATTR: []
  });
};
```

## Development Workflow

### Setup Instructions

```bash
# Clone and setup
cd frontend
npm install

# Environment setup
cp .env.example .env.local
# Configure API_URL, WS_URL, and other environment variables

# Development
npm run dev          # Start development server (Vite)
npm run build        # Build for production
npm run preview      # Preview production build
npm run test         # Run unit tests
npm run test:e2e     # Run end-to-end tests
npm run lint         # ESLint code checking
npm run format       # Prettier code formatting
npm run type-check   # TypeScript type checking
```

### Code Standards

- **TypeScript**: Strict mode enabled, explicit types required
- **ESLint**: React, TypeScript, and accessibility rules
- **Prettier**: Consistent code formatting
- **Husky**: Pre-commit hooks for linting and testing
- **Conventional Commits**: Standardized commit messages
- **Component Testing**: Jest + React Testing Library
- **E2E Testing**: Playwright for user journey testing

### Build & Deployment

- **Production Build**: Optimized bundle with code splitting
- **PWA Support**: Service worker for offline functionality
- **CDN Deployment**: Static assets served from CDN
- **Environment Configs**: Separate configs for dev/staging/prod
- **Performance Monitoring**: Core Web Vitals tracking
- **Error Reporting**: Sentry integration for error tracking

This frontend architecture provides a modern, scalable, and maintainable user interface for the Smart Building Management System with excellent performance and user experience.



