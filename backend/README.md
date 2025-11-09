# Smart Building Management System - Backend

## Technology Stack

### Core Framework
- **Runtime**: Node.js 20+ LTS
- **Framework**: Express.js + TypeScript
- **Database**: MongoDB Atlas (cloud) + MongoDB (edge)
- **Authentication**: JWT with refresh tokens, OAuth 2.0
- **Real-time**: Socket.io for live data streams
- **Message Queue**: Redis for job processing
- **API Documentation**: OpenAPI 3.0 (Swagger)

### Key Dependencies
```json
{
  "express": "^4.18.2",
  "mongoose": "^8.0.0",
  "typescript": "^5.2.2",
  "jsonwebtoken": "^9.0.2",
  "bcryptjs": "^2.4.3",
  "socket.io": "^4.7.2",
  "redis": "^4.6.8",
  "swagger-jsdoc": "^6.2.8",
  "swagger-ui-express": "^5.0.0",
  "cors": "^2.8.5",
  "helmet": "^7.0.0",
  "rate-limiter-flexible": "^3.0.8"
}
```

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    Backend Services                         │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   API Gateway │  │  Auth Service │  │ User Service │      │
│  │              │  │              │  │              │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│                                                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │Device Service│  │Energy Service│  │Access Service│      │
│  │              │  │              │  │              │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│                                                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ Alert Service│  │ Report Service│ │ AI/ML Service│      │
│  │              │  │              │  │              │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│                   Data & Infrastructure                     │
│                                                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   MongoDB    │  │    Redis     │  │  Job Queue   │      │
│  │   Database   │  │    Cache     │  │   System     │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
```

## Service Architecture

### Microservices Breakdown

1. **API Gateway**: Route requests, rate limiting, authentication middleware
2. **Authentication Service**: JWT handling, OAuth, password management
3. **User Service**: User management, RBAC, organization handling
4. **Device Service**: IoT device registration, telemetry processing
5. **Energy Service**: Consumption tracking, analytics, optimization
6. **Access Service**: Door control, visitor management, access logs
7. **Alert Service**: Threshold monitoring, notification dispatch
8. **Report Service**: Data aggregation, analytics, billing
9. **AI/ML Service**: Predictive maintenance, energy optimization

## Project Structure

```
backend/
├── src/
│   ├── api/                    # API route definitions
│   │   ├── auth/              # Authentication endpoints
│   │   ├── devices/           # Device management endpoints
│   │   ├── energy/            # Energy monitoring endpoints
│   │   ├── access/            # Access control endpoints
│   │   ├── alerts/            # Alert management endpoints
│   │   ├── users/             # User management endpoints
│   │   └── reports/           # Reporting endpoints
│   ├── services/              # Business logic layer
│   │   ├── authService.ts
│   │   ├── deviceService.ts
│   │   ├── energyService.ts
│   │   ├── accessService.ts
│   │   ├── alertService.ts
│   │   └── aiService.ts
│   ├── models/                # MongoDB schemas
│   │   ├── User.ts
│   │   ├── Organization.ts
│   │   ├── Site.ts
│   │   ├── Device.ts
│   │   ├── TelemetryData.ts
│   │   ├── EnergyReading.ts
│   │   └── AccessEvent.ts
│   ├── middleware/            # Express middleware
│   │   ├── auth.ts
│   │   ├── rbac.ts
│   │   ├── rateLimiter.ts
│   │   └── validation.ts
│   ├── utils/                # Utility functions
│   │   ├── database.ts
│   │   ├── redis.ts
│   │   ├── notifications.ts
│   │   └── logger.ts
│   ├── config/               # Configuration files
│   │   ├── database.ts
│   │   ├── redis.ts
│   │   └── environment.ts
│   ├── types/                # TypeScript type definitions
│   │   ├── auth.ts
│   │   ├── device.ts
│   │   └── api.ts
│   └── app.ts                # Main application entry
├── tests/                    # Test files
├── docker/                   # Docker configurations
├── docs/                     # API documentation
├── package.json
├── tsconfig.json
├── docker-compose.yml
└── README.md
```

## Security Implementation

### Authentication & Authorization
- JWT-based authentication with refresh tokens
- Role-based access control (RBAC) with granular permissions
- Multi-factor authentication support
- OAuth 2.0 integration for enterprise SSO
- API rate limiting and DDoS protection

### Data Protection
- Input validation and sanitization
- SQL injection prevention (NoSQL injection for MongoDB)
- XSS protection headers
- CORS configuration
- Request/response logging for audit trails

## Performance & Scalability

### Caching Strategy
- Redis for session storage and frequently accessed data
- Database query result caching
- Real-time data caching for dashboard performance

### Database Optimization
- Proper indexing for time-series data
- Data aggregation pipelines for analytics
- Connection pooling and query optimization
- Horizontal scaling with sharding

### Monitoring & Logging
- Application performance monitoring (APM)
- Structured logging with correlation IDs
- Health check endpoints
- Metrics collection and alerting

## Development Workflow

### Setup Instructions
```bash
# Clone and setup
cd backend
npm install

# Environment setup
cp .env.example .env
# Configure database, Redis, and other services

# Development
npm run dev          # Start development server
npm run build        # Build for production
npm run test         # Run test suite
npm run lint         # Code linting
npm run doc          # Generate API documentation
```

### Code Standards
- TypeScript strict mode enabled
- ESLint + Prettier for code formatting
- Conventional commits for version control
- Unit tests with Jest
- Integration tests for API endpoints

This backend architecture provides a robust, scalable foundation for the Smart Building Management System with clear separation of concerns, security best practices, and performance optimization.



