# CryptoTracer - Architecture Diagram

## System Architecture Overview

The architecture of CryptoTracer is conceived as a modern, decoupled three-tier system, ensuring a clear separation of concerns that promotes scalability, security, and maintainability.

### Three-Tier Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Tier 1: Frontend                         │
│  ┌─────────────────────────────────────────────────────┐    │
│  │  React Single-Page Application (SPA)               │    │
│  │  • User Interface Rendering                        │    │
│  │  • User Interaction Management                     │    │
│  │  • Client-side State Management                    │    │
│  └─────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
                               │
                               │ HTTPS REST API
                               │ WebSocket Connection
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                    Tier 2: Backend                          │
│  ┌─────────────────────────────────────────────────────┐    │
│  │  Python FastAPI Server                              │    │
│  │  • Business Logic Orchestration                     │    │
│  │  • External Service Communication                   │    │
│  │  • Risk Analysis Engine                             │    │
│  │  • Data Processing & Serving                        │    │
│  └─────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
                               │
                               │ Secure API Calls
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                    Tier 3: External Services                │
│  ┌─────────────────────────────────────────────────────┐    │
│  │  Etherscan API                                      │    │
│  │  • Authoritative Blockchain Data Source             │    │
│  │  • Ethereum Transaction Data                         │    │
│  │  • Wallet Balance Information                       │    │
│  └─────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
```

## Detailed Component Architecture

### Frontend Tier (React SPA)
The first tier is the client-side frontend, a sophisticated Single-Page Application (SPA) built with React. This tier is solely responsible for rendering the user interface, managing user interactions, and handling the client-side state.

**Key Components:**
- **Navigation System**: Route management and user navigation
- **Page Components**: Home, WalletTrace, RiskAnalytics, Reports
- **Visualization Components**: TransactionGraph, RiskHeatmap, NetworkAnalysis, TimelineView
- **State Management**: TraceContext, ThemeContext for centralized state
- **WebSocket Client**: Real-time data updates

### Backend Tier (Python FastAPI)
The second tier is the backend server, a high-performance application built with Python and FastAPI. This server acts as the central nervous system of the platform, orchestrating all business logic, managing the secure communication with external services, performing the complex risk analysis, and serving data to connected clients.

**Core Services:**
- **API Endpoints**: `/api/track/{address}` for wallet data retrieval
- **WebSocket Handler**: `/ws/track/{address}` for real-time updates
- **Risk Analysis Engine**: AI-powered transaction risk scoring
- **Transaction Processor**: Blockchain data processing and analysis
- **Data Orchestration**: Coordinating data flow between tiers

### External Services Tier
The third and final tier consists of the external Etherscan API, which functions as the authoritative data source for all Ethereum blockchain information.

**Data Sources:**
- **Account Data**: Wallet balances and basic information
- **Transaction History**: Complete transaction records
- **Real-time Updates**: Live blockchain data feeds
- **Network Information**: Ethereum network statistics

## Communication Architecture

### Dual Communication Channels

```
Frontend ↔ Backend Communication:
├── HTTPS REST API Channel
│   ├── Initial data requests
│   ├── Wallet analysis queries
│   ├── Risk assessment data
│   └── Static configuration
│
└── WebSocket Channel
    ├── Real-time updates (every 10 seconds)
    ├── Live transaction monitoring
    ├── Dynamic risk score updates
    └── Instant notifications
```

### Data Flow Pattern

```
User Interaction → Frontend Component → State Management → API/WebSocket Request → Backend Processing → External API Call → Risk Analysis → Response → UI Update → Real-time Sync
```

## Technology Stack

```
Frontend Layer:
├── React 18 (UI Framework)
├── TypeScript (Type Safety)
├── Vite (Build Tool)
├── Tailwind CSS (Styling)
└── React Router (Navigation)

Backend Layer:
├── Python 3.8+ (Runtime)
├── FastAPI (Web Framework)
├── WebSocket Support (Real-time)
├── AsyncIO (Concurrency)
└── Requests (HTTP Client)

External Integration:
├── Etherscan API (Data Source)
├── Environment Variables (Configuration)
└── CORS Middleware (Security)
```

## Architectural Benefits

### Scalability
- **Independent Scaling**: Each tier can scale independently
- **Horizontal Scaling**: Backend can handle multiple concurrent users
- **Resource Optimization**: Frontend is lightweight and CDN-deployable

### Security
- **API Key Management**: Secure external service authentication
- **CORS Configuration**: Controlled cross-origin resource sharing
- **Input Validation**: Comprehensive address and data validation
- **Error Handling**: Graceful failure modes with fallback data

### Maintainability
- **Separation of Concerns**: Clear boundaries between tiers
- **Modular Design**: Independent component development
- **Technology Flexibility**: Each tier can evolve independently
- **Testing Isolation**: Unit testing at each architectural level

## Deployment Architecture

```
Production Environment:
├── Frontend: Static hosting (Vercel/Netlify/CDN)
├── Backend: Containerized Python server (Docker/K8s)
├── Database: In-memory storage (Redis/External DB)
├── Load Balancer: API Gateway for backend scaling
└── Monitoring: Application performance monitoring
```

This decoupled three-tier architecture ensures that CryptoTracer remains a flexible, scalable, and maintainable platform capable of evolving with changing requirements while maintaining high performance and security standards.