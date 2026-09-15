# FinGenie Frontend Architecture & Flow

**Version:** 1.0.0  
**Last Updated:** October 2025  
**Status:** Production Ready ✅

> **📖 What is this?** A comprehensive guide to the FinGenie frontend architecture, component structure, data flow, and development practices.

---

## 📑 Table of Contents

1. [Project Overview](#-project-overview)
2. [Tech Stack](#-tech-stack)
3. [Project Structure](#-project-structure)
4. [Architecture Patterns](#-architecture-patterns)
5. [Key Components](#-key-components)
6. [Data Flow](#-data-flow)
7. [API Integration](#-api-integration)
8. [Authentication & Security](#-authentication--security)
9. [Routing & Navigation](#-routing--navigation)
10. [State Management](#-state-management)
11. [UI/UX Design Principles](#-uiux-design-principles)
12. [Development Workflow](#-development-workflow)
13. [Testing Strategy](#-testing-strategy)
14. [Deployment](#-deployment)
15. [Contributing Guidelines](#-contributing-guidelines)
16. [Troubleshooting](#-troubleshooting)

---

## 🎯 Project Overview

### What is FinGenie?

FinGenie is a modern financial management platform that helps users:
- 📊 **Analyze** financial documents (bank statements, insurance, portfolios, loans)
- 💬 **Chat** with an AI assistant for financial insights
- 📈 **Visualize** financial data with interactive dashboards
- 📁 **Manage** and preview financial documents

### Frontend Goals

- **Modern**: Built with latest React 18+ and TypeScript
- **Fast**: Optimized with Vite for instant HMR
- **Type-Safe**: Full TypeScript coverage
- **Accessible**: WCAG 2.1 AA compliant
- **Responsive**: Mobile-first design approach
- **Maintainable**: Clean architecture with clear separation of concerns

---

## 🔧 Tech Stack

### Core Technologies

| Technology | Version | Purpose |
|------------|---------|---------|
| **React** | 18.2.0 | UI library |
| **TypeScript** | 5.3.3 | Type safety |
| **Vite** | 5.0.7 | Build tool & dev server |
| **Tailwind CSS** | 3.3.6 | Styling framework |
| **Wouter** | 3.7.1 | Client-side routing |

### Key Libraries

#### UI & Visualization
- **Radix UI** - Accessible component primitives
- **Chart.js** + **react-chartjs-2** - Data visualization
- **Recharts** - Additional charting library
- **Framer Motion** - Animations & transitions
- **Lucide React** - Icon library

#### Data & API
- **Axios** - HTTP client with interceptors
- **React Query** (@tanstack/react-query) - Server state management
- **date-fns** - Date manipulation

#### Authentication
- **JWT Decode** - JWT token parsing
- **@react-oauth/google** - Google OAuth integration

#### Document Handling
- **React Dropzone** - File uploads
- **React Markdown** - Markdown rendering

#### Development Tools
- **ESLint** - Code linting
- **Prettier** - Code formatting
- **TypeScript ESLint** - TypeScript-specific linting

---

## 🏗️ Project Structure

```
FinGenie-Frontend/
│
├── public/                          # Static assets
│   ├── FinGenie-logo.svg
│   └── vite.svg
│
├── src/
│   ├── api/                         # API Layer (NEW ARCHITECTURE)
│   │   ├── axiosInstance.ts        # Axios config with auth interceptors
│   │   ├── endpoints.ts            # API endpoint constants
│   │   ├── index.ts                # Main API exports
│   │   └── services/               # Modular API functions
│   │       ├── auth.api.ts         # Authentication endpoints
│   │       ├── chat.api.ts         # Chat/AI endpoints
│   │       ├── dashboard.api.ts    # Dashboard data endpoints
│   │       ├── documents.api.ts    # Document management endpoints
│   │       └── index.ts            # Service exports
│   │
│   ├── components/                 # React Components
│   │   ├── about/                  # About page components
│   │   │   └── DeveloperSpotlight.tsx
│   │   │
│   │   ├── auth/                   # Authentication components
│   │   │   └── SessionExpiredModal.tsx
│   │   │
│   │   ├── charts/                 # Chart components
│   │   │   ├── expense-chart.tsx
│   │   │   └── trend-chart.tsx
│   │   │
│   │   ├── chat/                   # Chat interface components
│   │   │   ├── ChatHistory.tsx     # Chat conversation history
│   │   │   ├── ChatSidebar.tsx     # Chat sidebar navigation
│   │   │   ├── ConversationMenu.tsx
│   │   │   ├── DeleteConfirmationModal.tsx
│   │   │   ├── EnhancedChatInput.tsx  # Voice + text input
│   │   │   ├── MessageBubble.tsx   # Individual messages
│   │   │   └── TypingIndicator.tsx
│   │   │
│   │   ├── dashboard/              # Dashboard components
│   │   │   ├── ai-insights.tsx
│   │   │   ├── balance-card.tsx
│   │   │   ├── dashboard-layout.tsx
│   │   │   ├── dashboard-sidebar.tsx
│   │   │   ├── data-fallback.tsx   # Empty state component
│   │   │   ├── detailed-banking-dashboard.tsx
│   │   │   ├── DocumentList.tsx
│   │   │   ├── DocumentPreview.tsx
│   │   │   ├── DocumentUploadHub.tsx
│   │   │   ├── financial-forecast.tsx
│   │   │   ├── income-expense-chart.tsx
│   │   │   ├── insights.tsx
│   │   │   ├── portfolio.tsx
│   │   │   ├── settings.tsx
│   │   │   ├── spending-breakdown.tsx
│   │   │   ├── tab-switcher.tsx
│   │   │   ├── transaction-list.tsx
│   │   │   ├── unified-overview.tsx  # Main dashboard view
│   │   │   └── user-info.tsx
│   │   │
│   │   ├── lightswind/             # Custom animated components
│   │   │   └── border-beam.tsx
│   │   │
│   │   ├── ui/                     # Reusable UI components (Radix-based)
│   │   │   ├── alert-dialog.tsx
│   │   │   ├── avatar.tsx
│   │   │   ├── badge.tsx
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── dropdown-menu.tsx
│   │   │   ├── input.tsx
│   │   │   ├── progress.tsx
│   │   │   ├── scroll-area.tsx
│   │   │   ├── skeleton.tsx
│   │   │   ├── toast.tsx
│   │   │   └── ... (many more)
│   │   │
│   │   ├── chat-message.tsx        # Deprecated (use MessageBubble)
│   │   ├── navigation.tsx          # Main navigation
│   │   └── protected-route.tsx     # Auth guard component
│   │
│   ├── hooks/                      # Custom React Hooks
│   │   ├── use-mobile.tsx          # Mobile detection
│   │   ├── use-session-id.ts       # Session management
│   │   ├── use-toast.ts            # Toast notifications
│   │   ├── useCounterAnimation.ts  # Number counter animation
│   │   ├── useLocationWithScrollTop.ts  # Route navigation
│   │   ├── useReducedMotion.ts     # Accessibility
│   │   ├── useScrollAnimation.ts   # Scroll-based animations
│   │   └── useVoiceRecording.ts    # Voice input functionality
│   │
│   ├── lib/                        # Utilities & Helpers
│   │   ├── animations.ts           # Framer Motion variants
│   │   ├── queryClient.ts          # React Query config
│   │   └── utils.ts                # General utilities (cn, etc.)
│   │
│   ├── pages/                      # Page Components (Routes)
│   │   ├── about.tsx               # About page
│   │   ├── chat.tsx                # AI Chat interface
│   │   ├── dashboard.tsx           # Old dashboard (legacy)
│   │   ├── footer.tsx              # Footer component
│   │   ├── landing.tsx             # Landing/home page
│   │   ├── login.tsx               # Login/register page
│   │   ├── new-dashboard.tsx       # New unified dashboard
│   │   └── not-found.tsx           # 404 page
│   │
│   ├── services/                   # Business Logic Layer
│   │   ├── auth.service.ts         # Auth business logic
│   │   └── dashboard.service.ts    # Dashboard business logic
│   │
│   ├── utils/                      # Helper Functions
│   │   └── formatting.ts           # Currency, date, number formatting
│   │
│   ├── assets/                     # Images, videos, fonts
│   ├── App.tsx                     # Root component
│   ├── App.css                     # Global app styles
│   ├── main.tsx                    # Entry point
│   ├── index.css                   # Global CSS + Tailwind imports
│   └── vite-env.d.ts              # Vite type definitions
│
├── .prettierrc.json                # Prettier configuration
├── .prettierignore                 # Prettier ignore patterns
├── eslint.config.js                # ESLint configuration
├── tailwind.config.js              # Tailwind CSS configuration
├── tsconfig.json                   # TypeScript configuration
├── vite.config.ts                  # Vite configuration
├── package.json                    # Dependencies & scripts
│
└── Documentation/
    ├── FrontendFlow.md             # This file
    ├── API_QUICK_REFERENCE.md      # API usage examples
    ├── VOICE_RECORDING_README.md   # Voice feature docs
    └── README.md                   # Quick start guide
```

---

## 🏛️ Architecture Patterns

### 1. **Component-Based Architecture**

FinGenie follows a component-based architecture with clear separation:

```
┌─────────────────────────────────────┐
│         Pages (Routes)              │  ← Entry points
├─────────────────────────────────────┤
│      Feature Components             │  ← Business logic
│   (Dashboard, Chat, Documents)      │
├─────────────────────────────────────┤
│     UI Components (Reusable)        │  ← Presentation
│        (Button, Card, Input)        │
├─────────────────────────────────────┤
│    Services & API Layer             │  ← Data access
├─────────────────────────────────────┤
│    State Management (React Query)   │  ← Server state
└─────────────────────────────────────┘
```

### 2. **Layered Architecture**

#### Presentation Layer
- **Pages**: Route-level components
- **Components**: Reusable UI elements
- **Hooks**: Shared logic

#### Business Logic Layer
- **Services**: Complex business logic
- **Utils**: Pure helper functions

#### Data Access Layer
- **API Services**: HTTP requests
- **Axios Instance**: Request/response interceptors

### 3. **Design Patterns Used**

#### Container/Presentational Pattern
```typescript
// Container (Smart Component)
export function DashboardContainer() {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: getDashboardOverview,
  });
  
  return <DashboardPresentation data={data} isLoading={isLoading} />;
}

// Presentational (Dumb Component)
export function DashboardPresentation({ data, isLoading }) {
  return <div>{/* UI only, no logic */}</div>;
}
```

#### Custom Hooks Pattern
```typescript
// Extract reusable logic into hooks
function useDashboardData() {
  const query = useQuery({
    queryKey: ['dashboard'],
    queryFn: getDashboardOverview,
  });
  
  return {
    data: query.data,
    isLoading: query.isLoading,
    refetch: query.refetch,
  };
}
```

#### Compound Components Pattern
```typescript
// Used in UI components like Dialog, Dropdown
<Dialog>
  <DialogTrigger />
  <DialogContent>
    <DialogHeader />
    <DialogFooter />
  </DialogContent>
</Dialog>
```

---

## 🧩 Key Components

### Page Components

#### 1. **Landing Page** (`pages/landing.tsx`)
- **Purpose**: First impression, marketing, features showcase
- **Features**:
  - Hero section with animations
  - Feature highlights
  - Call-to-action buttons
  - Responsive design
- **Key Dependencies**: Framer Motion, Lucide icons

#### 2. **Login/Register** (`pages/login.tsx`)
- **Purpose**: User authentication entry point
- **Features**:
  - Email/password login
  - Google OAuth integration
  - Registration form
  - Form validation
  - Session management
- **Flow**: Login → Token Storage → Redirect to Dashboard

#### 3. **Chat Interface** (`pages/chat.tsx`)
- **Purpose**: AI-powered financial assistant
- **Features**:
  - Real-time messaging
  - Voice input support
  - Conversation history
  - Markdown message rendering
  - File attachments
- **Key Components**:
  - `ChatSidebar` - Conversation list
  - `EnhancedChatInput` - Message input with voice
  - `MessageBubble` - Individual messages
  - `ChatHistory` - Message list

#### 4. **Unified Dashboard** (`pages/new-dashboard.tsx`)
- **Purpose**: Main financial overview and document management
- **Features**:
  - Multi-tab interface (Overview, Banking, Insurance, Portfolio, Loans, Documents)
  - Interactive charts and visualizations
  - Document upload and preview
  - Real-time data updates
- **Key Components**:
  - `UnifiedOverview` - Main overview dashboard
  - `TabSwitcher` - Detailed views per document type
  - `DocumentUploadHub` - File management
  - `DocumentList` - Uploaded files

#### 5. **About Page** (`pages/about.tsx`)
- **Purpose**: Information about the platform and team
- **Features**: Developer spotlight, mission statement

#### 6. **404 Not Found** (`pages/not-found.tsx`)
- **Purpose**: Error handling for invalid routes
- **Features**: Animated error state, navigation back

### Feature Components

#### Dashboard Components

##### **UnifiedOverview** (`dashboard/unified-overview.tsx`)
**Purpose**: Consolidated view of all financial data

**Key Features**:
- Banking card with balance and transactions
- Insurance coverage summary
- Portfolio performance and holdings
- Loan obligations overview
- Quick insights (Net Worth, Monthly Surplus, Asset Allocation)
- Interactive charts (Cash Flow, Asset Distribution, Loan EMI)
- Financial health indicators (Savings Rate, Debt Ratio, Portfolio Growth)
- Empty state handling for missing data

**Data Sources**:
- `/api/dashboard/unified-overview` - Main data endpoint

**Props**:
```typescript
interface UnifiedOverviewProps {
  data: {
    bankStatements: { ... },
    insurance: { ... },
    portfolio: { ... },
    loans: { ... }
  };
  onNavigateToDetail?: (type: string) => void;
  onUploadClick?: () => void;
}
```

##### **DetailedBankingDashboard** (`dashboard/detailed-banking-dashboard.tsx`)
**Purpose**: In-depth banking analytics

**Features**:
- Balance overview with credits/debits
- Spending breakdown by category
- Income vs Expenses chart
- Recent transactions list
- Financial forecast
- Savings rate analysis

**Data Sources**:
- `/api/dashboard/bank-statement` - Detailed banking data

##### **TabSwitcher** (`dashboard/tab-switcher.tsx`)
**Purpose**: Navigate between different financial document views

**Tabs**:
1. **Banking** - Bank statement analysis
2. **Insurance** - Policy coverage details
3. **Portfolio** - Investment performance
4. **Loans** - Debt obligations

**Pattern**:
```typescript
const renderBankDashboard = () => {
  // Fetch data when tab is active
  const { data, isLoading } = useQuery({
    queryKey: ['bank-statement'],
    queryFn: getBankStatementDashboard,
    enabled: activeTab === 'bank',
  });
  
  return <DetailedBankingDashboard data={data} />;
};
```

##### **DocumentUploadHub** (`dashboard/DocumentUploadHub.tsx`)
**Purpose**: Central file upload interface

**Features**:
- Drag-and-drop file upload
- File type validation (PDF, CSV)
- Document categorization
- Upload progress
- File preview
- Bulk upload support

**Supported Document Types**:
- Bank Statements
- Insurance Information
- Stock Portfolio Reports
- Loan Documents

##### **DocumentList** (`dashboard/DocumentList.tsx`)
**Purpose**: Display uploaded documents with metadata

**Features**:
- Document cards with preview
- Status badges (completed, processing, pending)
- Delete functionality
- Document filtering by type
- Empty state handling

##### **DocumentPreview** (`dashboard/DocumentPreview.tsx`)
**Purpose**: View document contents without downloading

**Features**:
- PDF viewer integration
- Full-screen mode
- Download option
- Close/navigate controls

#### Chart Components

##### **ExpenseChart** (`charts/expense-chart.tsx`)
**Purpose**: Pie chart for spending breakdown

**Features**:
- Category-based visualization
- Modern color palette
- Interactive tooltips
- Percentage calculations
- Empty state handling

**Library**: react-chartjs-2 (Chart.js)

##### **TrendChart** (`charts/trend-chart.tsx`)
**Purpose**: Line chart for financial trends over time

**Features**:
- Multi-dataset support
- Time-based x-axis
- Smooth curves (tension: 0.4)
- Interactive legends
- Responsive design

#### Chat Components

##### **EnhancedChatInput** (`chat/EnhancedChatInput.tsx`)
**Purpose**: Advanced message input with voice support

**Features**:
- Text input with auto-resize
- Voice recording integration
- File attachment support
- Send button with keyboard shortcut (Enter)
- Character counter
- Emoji support

**Voice Recording**:
- Uses Web Speech API
- Real-time transcription
- Visual recording indicator
- Browser compatibility check

##### **MessageBubble** (`chat/MessageBubble.tsx`)
**Purpose**: Display individual chat messages

**Features**:
- User vs AI styling
- Markdown rendering (react-markdown)
- Code syntax highlighting
- Timestamp display
- Avatar support
- Message actions (copy, delete)

##### **ChatSidebar** (`chat/ChatSidebar.tsx`)
**Purpose**: Conversation management sidebar

**Features**:
- Conversation list
- New conversation button
- Active conversation highlighting
- Delete conversation
- Search/filter conversations
- Responsive collapse on mobile

##### **ChatHistory** (`chat/ChatHistory.tsx`)
**Purpose**: Scrollable message history

**Features**:
- Virtualized scrolling for performance
- Auto-scroll to latest message
- Date separators
- Loading skeleton
- Empty state

#### UI Components (Reusable)

##### **Button** (`ui/button.tsx`)
```typescript
<Button variant="default" size="md" disabled={false}>
  Click Me
</Button>
```

**Variants**: default, destructive, outline, secondary, ghost, link  
**Sizes**: sm, md, lg, icon

##### **Card** (`ui/card.tsx`)
```typescript
<Card>
  <CardHeader>
    <CardTitle>Title</CardTitle>
    <CardDescription>Description</CardDescription>
  </CardHeader>
  <CardContent>Content</CardContent>
  <CardFooter>Footer</CardFooter>
</Card>
```

##### **Dialog** (`ui/dialog.tsx`)
```typescript
<Dialog>
  <DialogTrigger asChild>
    <Button>Open</Button>
  </DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Title</DialogTitle>
    </DialogHeader>
    {/* Content */}
  </DialogContent>
</Dialog>
```

##### **Toast** (`ui/toast.tsx`)
```typescript
import { useToast } from '@/hooks/use-toast';

const { toast } = useToast();

toast({
  title: 'Success!',
  description: 'Operation completed',
  variant: 'default',
});
```

##### **DataFallback** (`dashboard/data-fallback.tsx`)
**Purpose**: Reusable empty state component

```typescript
<DataFallback
  icon={CreditCard}
  title="No data available"
  description="Upload documents to see insights"
  color="blue"
  onUploadClick={handleUpload}
  showUploadButton={true}
/>
```

---

## 🔄 Data Flow

### High-Level Data Flow

```
┌──────────────┐
│   User       │
│   Action     │
└──────┬───────┘
       │
       ▼
┌──────────────┐      ┌─────────────┐
│  Component   │ ───► │ React Query │
│  (UI Layer)  │      │  (Cache)    │
└──────────────┘      └──────┬──────┘
                             │
                             ▼
                      ┌─────────────┐
                      │   Service   │
                      │   Layer     │
                      └──────┬──────┘
                             │
                             ▼
                      ┌─────────────┐
                      │  API Layer  │
                      │  (Axios)    │
                      └──────┬──────┘
                             │
                             ▼
                      ┌─────────────┐
                      │   Backend   │
                      │   Server    │
                      └─────────────┘
```

### Detailed Flow Example: Dashboard Data Loading

#### 1. **Component Mount**
```typescript
// pages/new-dashboard.tsx
function NewDashboard() {
  // React Query automatically manages:
  // - Caching
  // - Loading states
  // - Error handling
  // - Refetching
  const { data, isLoading, error } = useQuery({
    queryKey: ['unified-overview'],
    queryFn: () => dashboardService.getUnifiedOverview(),
    refetchOnWindowFocus: false,
    retry: 1,
  });
  
  if (isLoading) return <LoadingSkeleton />;
  if (error) return <ErrorState />;
  
  return <UnifiedOverview data={data} />;
}
```

#### 2. **Service Layer**
```typescript
// services/dashboard.service.ts
export class DashboardService {
  async getUnifiedOverview() {
    // Business logic (if needed)
    // Validation
    // Data transformation
    
    const result = await dashboardApi.getUnifiedOverview();
    return result;
  }
}
```

#### 3. **API Layer**
```typescript
// api/services/dashboard.api.ts
export const getUnifiedOverview = async () => {
  const response = await axiosInstance.get(
    API_ENDPOINTS.DASHBOARD.UNIFIED_OVERVIEW
  );
  return response.data;
};
```

#### 4. **Axios Instance (with Interceptors)**
```typescript
// api/axiosInstance.ts
axiosInstance.interceptors.request.use((config) => {
  // Auto-add auth token
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    // Auto-retry on 401 with token refresh
    if (error.response?.status === 401) {
      const newToken = await refreshToken();
      // Retry original request
      return axiosInstance(error.config);
    }
    return Promise.reject(error);
  }
);
```

### State Flow Patterns

#### Local State (Component)
```typescript
// For UI-only state (modals, dropdowns, etc.)
const [isOpen, setIsOpen] = useState(false);
```

#### Server State (React Query)
```typescript
// For API data
const { data, isLoading } = useQuery({
  queryKey: ['key'],
  queryFn: apiCall,
});
```

#### Form State
```typescript
// Controlled components
const [formData, setFormData] = useState({
  email: '',
  password: '',
});

const handleChange = (e) => {
  setFormData(prev => ({
    ...prev,
    [e.target.name]: e.target.value
  }));
};
```

#### Global State (if needed)
```typescript
// Using Context API for auth state
const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  
  return (
    <AuthContext.Provider value={{ user, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}
```

---

## 🌐 API Integration

### API Architecture

FinGenie uses a centralized Axios-based API layer with automatic authentication and error handling.

### Configuration

#### Axios Instance (`api/axiosInstance.ts`)

```typescript
import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const axiosInstance = axios.create({
  baseURL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Request Interceptor: Add auth token
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Log requests in development
    if (import.meta.env.DEV) {
      console.log(`🚀 ${config.method?.toUpperCase()} ${config.url}`, config.data);
    }
    
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Handle errors
axiosInstance.interceptors.response.use(
  (response) => {
    if (import.meta.env.DEV) {
      console.log(`✅ ${response.config.method?.toUpperCase()} ${response.config.url}`, response.data);
    }
    return response;
  },
  async (error) => {
    if (import.meta.env.DEV) {
      console.error(`❌ API Error:`, error.response?.data || error.message);
    }
    
    // Handle 401 Unauthorized
    if (error.response?.status === 401) {
      // Try to refresh token
      try {
        const { refreshToken } = await import('./services/auth.api');
        await refreshToken();
        // Retry original request
        return axiosInstance(error.config);
      } catch (refreshError) {
        // Token refresh failed - redirect to login
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
    }
    
    return Promise.reject(error);
  }
);
```

#### API Endpoints (`api/endpoints.ts`)

```typescript
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/api/auth/login',
    REGISTER: '/api/auth/register',
    GOOGLE: '/api/auth/google',
    LOGOUT: '/api/auth/logout',
    REFRESH: '/api/auth/refresh-token',
    ME: '/api/auth/me',
  },
  
  DASHBOARD: {
    OVERVIEW: '/api/dashboard',
    UNIFIED_OVERVIEW: '/api/dashboard/unified-overview',
    BANK_STATEMENT: '/api/dashboard/bank-statement',
    STATS: '/api/dashboard/stats',
  },
  
  DOCUMENTS: {
    LIST: '/api/documents',
    UPLOAD: '/api/documents/upload',
    DETAILS: (id: string) => `/api/documents/${id}`,
    DELETE: (id: string) => `/api/documents/${id}`,
    PREVIEW: (id: string) => `/api/documents/${id}/preview`,
    DOWNLOAD: (id: string) => `/api/documents/${id}/download`,
  },
  
  CHAT: {
    SEND_MESSAGE: '/api/chat/send',
    CONVERSATIONS: '/api/chat/conversations',
    CONVERSATION: (id: string) => `/api/chat/conversations/${id}`,
    DELETE_CONVERSATION: (id: string) => `/api/chat/conversations/${id}`,
  },
};
```

### API Service Modules

Each module contains related API functions:

#### Authentication (`api/services/auth.api.ts`)

```typescript
import { axiosInstance } from '../axiosInstance';
import { API_ENDPOINTS } from '../endpoints';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest extends LoginRequest {
  name: string;
}

export const login = async (credentials: LoginRequest) => {
  const response = await axiosInstance.post(
    API_ENDPOINTS.AUTH.LOGIN,
    credentials
  );
  return response.data;
};

export const register = async (data: RegisterRequest) => {
  const response = await axiosInstance.post(
    API_ENDPOINTS.AUTH.REGISTER,
    data
  );
  return response.data;
};

export const googleAuth = async (credential: string) => {
  const response = await axiosInstance.post(
    API_ENDPOINTS.AUTH.GOOGLE,
    { credential }
  );
  return response.data;
};

export const logout = async () => {
  const response = await axiosInstance.post(API_ENDPOINTS.AUTH.LOGOUT);
  return response.data;
};

export const refreshToken = async () => {
  const response = await axiosInstance.post(API_ENDPOINTS.AUTH.REFRESH);
  return response.data;
};

export const getCurrentUser = async () => {
  const response = await axiosInstance.get(API_ENDPOINTS.AUTH.ME);
  return response.data;
};
```

#### Dashboard (`api/services/dashboard.api.ts`)

```typescript
export const getUnifiedOverview = async () => {
  const response = await axiosInstance.get(
    API_ENDPOINTS.DASHBOARD.UNIFIED_OVERVIEW
  );
  return response.data;
};

export const getBankStatementDashboard = async () => {
  const response = await axiosInstance.get(
    API_ENDPOINTS.DASHBOARD.BANK_STATEMENT
  );
  return response.data;
};

export const getDashboardStats = async () => {
  const response = await axiosInstance.get(
    API_ENDPOINTS.DASHBOARD.STATS
  );
  return response.data;
};
```

#### Documents (`api/services/documents.api.ts`)

```typescript
export const getUserDocuments = async () => {
  const response = await axiosInstance.get(
    API_ENDPOINTS.DOCUMENTS.LIST
  );
  return response.data;
};

export const uploadDocument = async (file: File, documentType: string) => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('documentType', documentType);
  
  const response = await axiosInstance.post(
    API_ENDPOINTS.DOCUMENTS.UPLOAD,
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }
  );
  return response.data;
};

export const deleteDocument = async (id: string) => {
  const response = await axiosInstance.delete(
    API_ENDPOINTS.DOCUMENTS.DELETE(id)
  );
  return response.data;
};
```

#### Chat (`api/services/chat.api.ts`)

```typescript
export const sendChatMessage = async (message: string, conversationId?: string) => {
  const response = await axiosInstance.post(
    API_ENDPOINTS.CHAT.SEND_MESSAGE,
    { message, conversationId }
  );
  return response.data;
};

export const getConversations = async () => {
  const response = await axiosInstance.get(
    API_ENDPOINTS.CHAT.CONVERSATIONS
  );
  return response.data;
};

export const getConversation = async (id: string) => {
  const response = await axiosInstance.get(
    API_ENDPOINTS.CHAT.CONVERSATION(id)
  );
  return response.data;
};

export const deleteConversation = async (id: string) => {
  const response = await axiosInstance.delete(
    API_ENDPOINTS.CHAT.DELETE_CONVERSATION(id)
  );
  return response.data;
};
```

### Usage Examples

#### Simple API Call
```typescript
import { getUnifiedOverview } from '@/api';

// Async/await
const data = await getUnifiedOverview();

// With error handling
try {
  const data = await getUnifiedOverview();
  console.log(data);
} catch (error) {
  if (error instanceof AxiosError) {
    console.error(error.response?.status);
    console.error(error.response?.data);
  }
}
```

#### With React Query
```typescript
import { useQuery } from '@tanstack/react-query';
import { getUnifiedOverview } from '@/api';

function MyComponent() {
  const {
    data,
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: ['unified-overview'],
    queryFn: getUnifiedOverview,
    refetchOnWindowFocus: false,
    retry: 1,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
  
  if (isLoading) return <Loading />;
  if (error) return <Error />;
  
  return <div>{/* Use data */}</div>;
}
```

#### With Mutations
```typescript
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { uploadDocument } from '@/api';

function UploadButton() {
  const queryClient = useQueryClient();
  
  const mutation = useMutation({
    mutationFn: (file: File) => uploadDocument(file, 'bank_statement'),
    onSuccess: () => {
      // Invalidate and refetch
      queryClient.invalidateQueries({ queryKey: ['documents'] });
    },
  });
  
  const handleUpload = (file: File) => {
    mutation.mutate(file);
  };
  
  return (
    <Button onClick={() => handleUpload(file)} disabled={mutation.isPending}>
      {mutation.isPending ? 'Uploading...' : 'Upload'}
    </Button>
  );
}
```

### Error Handling Best Practices

#### API Level
```typescript
// Already handled by Axios interceptors
// - 401: Auto token refresh
// - 403: Forbidden
// - 500: Server errors
```

#### Component Level
```typescript
function MyComponent() {
  const { data, error } = useQuery({
    queryKey: ['key'],
    queryFn: apiFunction,
  });
  
  if (error) {
    // Specific error handling
    if (error instanceof AxiosError) {
      const status = error.response?.status;
      
      if (status === 404) {
        return <NotFound />;
      }
      
      if (status === 403) {
        return <Forbidden />;
      }
      
      if (status >= 500) {
        return <ServerError />;
      }
    }
    
    // Generic error
    return <GenericError message={error.message} />;
  }
  
  return <div>{/* Normal render */}</div>;
}
```

---

## 🔐 Authentication & Security

### Authentication Flow

#### 1. **Login Process**

```
User enters credentials
        │
        ▼
Frontend validates input
        │
        ▼
POST /api/auth/login
        │
        ▼
Backend verifies credentials
        │
        ▼
Generate JWT tokens (access + refresh)
        │
        ▼
Return tokens to frontend
        │
        ▼
Store tokens in localStorage
        │
        ▼
Redirect to dashboard
```

#### 2. **Google OAuth Flow**

```
User clicks "Sign in with Google"
        │
        ▼
Google OAuth popup
        │
        ▼
User authorizes
        │
        ▼
Google returns credential
        │
        ▼
POST /api/auth/google with credential
        │
        ▼
Backend validates with Google
        │
        ▼
Create/find user account
        │
        ▼
Generate JWT tokens
        │
        ▼
Return tokens to frontend
        │
        ▼
Store and redirect
```

### Token Management

#### Access Token
- **Storage**: `localStorage.getItem('token')`
- **Usage**: Automatically added to all API requests via Axios interceptor
- **Lifetime**: 1 hour (configurable)
- **Format**: JWT (JSON Web Token)

#### Refresh Token
- **Storage**: HTTP-only cookie (more secure)
- **Usage**: Automatically sent with requests via `withCredentials: true`
- **Lifetime**: 7 days (configurable)
- **Purpose**: Get new access token without re-login

### Protected Routes

#### ProtectedRoute Component
```typescript
// components/protected-route.tsx
import { Navigate } from 'wouter';
import { useAuth } from '@/hooks/use-auth';

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  
  if (isLoading) {
    return <LoadingSpinner />;
  }
  
  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }
  
  return <>{children}</>;
}
```

#### Usage in App.tsx
```typescript
import { Route } from 'wouter';
import { ProtectedRoute } from './components/protected-route';

function App() {
  return (
    <>
      <Route path="/login" component={Login} />
      
      <Route path="/dashboard">
        <ProtectedRoute>
          <Dashboard />
        </ProtectedRoute>
      </Route>
      
      <Route path="/chat">
        <ProtectedRoute>
          <Chat />
        </ProtectedRoute>
      </Route>
    </>
  );
}
```

### Security Best Practices

#### 1. **Token Storage**
```typescript
// ✅ Good: Store in localStorage for access token
localStorage.setItem('token', accessToken);

// ✅ Better: Store refresh token in HTTP-only cookie (handled by backend)

// ❌ Bad: Store in regular cookies (vulnerable to XSS)
```

#### 2. **CORS Configuration**
```typescript
// Axios instance
withCredentials: true  // Allow cookies to be sent
```

Backend must allow:
```javascript
app.use(cors({
  origin: 'http://localhost:5173',  // Frontend URL
  credentials: true,
}));
```

#### 3. **Input Validation**
```typescript
// Always validate user input
const validateEmail = (email: string) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

const validatePassword = (password: string) => {
  return password.length >= 8;
};
```

#### 4. **XSS Protection**
```typescript
// ✅ React automatically escapes content
<div>{userInput}</div>  // Safe

// ⚠️ Be careful with dangerouslySetInnerHTML
<div dangerouslySetInnerHTML={{ __html: sanitizedHTML }} />

// Use a library like DOMPurify for sanitization
import DOMPurify from 'dompurify';
const clean = DOMPurify.sanitize(dirty);
```

#### 5. **HTTPS in Production**
```typescript
// Ensure all API calls use HTTPS
const baseURL = import.meta.env.PROD 
  ? 'https://api.fingenie.com'
  : 'http://localhost:3000';
```

### Session Management

#### Session Expiry Handling
```typescript
// Axios interceptor handles this automatically
interceptors.response.use(
  response => response,
  async error => {
    if (error.response?.status === 401) {
      // Token expired - try to refresh
      try {
        await refreshToken();
        // Retry original request
        return axiosInstance(error.config);
      } catch {
        // Refresh failed - force logout
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);
```

#### Logout
```typescript
// services/auth.service.ts
export const logout = async () => {
  try {
    // Call backend logout endpoint
    await authApi.logout();
  } finally {
    // Always clear local storage
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    // Redirect to login
    window.location.href = '/login';
  }
};
```

---

## 🧭 Routing & Navigation

### Routing Library: Wouter

FinGenie uses **Wouter** - a minimalist routing library (~1KB) that's faster and simpler than React Router.

### Route Configuration

```typescript
// App.tsx
import { Route, Switch } from 'wouter';

function App() {
  return (
    <Switch>
      {/* Public Routes */}
      <Route path="/" component={Landing} />
      <Route path="/login" component={Login} />
      <Route path="/about" component={About} />
      
      {/* Protected Routes */}
      <Route path="/dashboard">
        <ProtectedRoute>
          <NewDashboard />
        </ProtectedRoute>
      </Route>
      
      <Route path="/chat">
        <ProtectedRoute>
          <Chat />
        </ProtectedRoute>
      </Route>
      
      {/* 404 - Must be last */}
      <Route component={NotFound} />
    </Switch>
  );
}
```

### Navigation Patterns

#### 1. **Programmatic Navigation**
```typescript
import { useLocation } from 'wouter';

function MyComponent() {
  const [location, setLocation] = useLocation();
  
  const handleNavigate = () => {
    setLocation('/dashboard');
  };
  
  return <Button onClick={handleNavigate}>Go to Dashboard</Button>;
}
```

#### 2. **Link Components**
```typescript
import { Link } from 'wouter';

function Navigation() {
  return (
    <nav>
      <Link href="/">Home</Link>
      <Link href="/dashboard">Dashboard</Link>
      <Link href="/chat">Chat</Link>
    </nav>
  );
}
```

#### 3. **With Scroll Reset**
```typescript
import { useLocationWithScrollTop } from '@/hooks/useLocationWithScrollTop';

function MyComponent() {
  const navigate = useLocationWithScrollTop();
  
  const goToDashboard = () => {
    navigate('/dashboard');  // Auto-scrolls to top
  };
}
```

### Route Parameters

```typescript
// Define route with parameter
<Route path="/documents/:id">
  {(params) => <DocumentDetail id={params.id} />}
</Route>

// Access in component
function DocumentDetail({ id }: { id: string }) {
  const { data } = useQuery({
    queryKey: ['document', id],
    queryFn: () => getDocumentDetails(id),
  });
  
  return <div>{/* Render document */}</div>;
}
```

### Nested Routes

```typescript
// Dashboard with nested routes
function Dashboard() {
  return (
    <div>
      <DashboardSidebar />
      
      <Switch>
        <Route path="/dashboard/overview" component={Overview} />
        <Route path="/dashboard/banking" component={Banking} />
        <Route path="/dashboard/documents" component={Documents} />
      </Switch>
    </div>
  );
}
```

### Route Guards

```typescript
// Redirect if already authenticated
function Login() {
  const [location, setLocation] = useLocation();
  const { isAuthenticated } = useAuth();
  
  useEffect(() => {
    if (isAuthenticated) {
      setLocation('/dashboard');
    }
  }, [isAuthenticated]);
  
  return <LoginForm />;
}
```

### Navigation Utilities

#### Custom Hook: useLocationWithScrollTop
```typescript
// hooks/useLocationWithScrollTop.ts
import { useLocation } from 'wouter';

export function useLocationWithScrollTop() {
  const [, setLocation] = useLocation();
  
  return (path: string) => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setLocation(path);
  };
}
```

---

## 📊 State Management

### State Management Strategy

FinGenie uses a **hybrid approach**:

1. **Server State**: React Query (for API data)
2. **Local State**: React useState (for UI state)
3. **Global State**: Context API (for auth state)

### 1. Server State (React Query)

#### Configuration (`lib/queryClient.ts`)

```typescript
import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
      retry: 1,
      staleTime: 5 * 60 * 1000, // 5 minutes
      cacheTime: 10 * 60 * 1000, // 10 minutes
    },
    mutations: {
      retry: 0,
    },
  },
});
```

#### Provider Setup (`main.tsx`)

```typescript
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './lib/queryClient';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <QueryClientProvider client={queryClient}>
    <App />
  </QueryClientProvider>
);
```

#### Usage Patterns

**Queries (Read Operations)**
```typescript
import { useQuery } from '@tanstack/react-query';

function Component() {
  const {
    data,
    isLoading,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ['dashboard'],
    queryFn: getDashboardData,
    staleTime: 60000, // Override default
  });
}
```

**Mutations (Write Operations)**
```typescript
import { useMutation, useQueryClient } from '@tanstack/react-query';

function Component() {
  const queryClient = useQueryClient();
  
  const mutation = useMutation({
    mutationFn: uploadDocument,
    onSuccess: (data) => {
      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: ['documents'] });
      
      // Or update cache directly
      queryClient.setQueryData(['documents'], (old) => [...old, data]);
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
  
  return <Button onClick={() => mutation.mutate(file)}>Upload</Button>;
}
```

**Dependent Queries**
```typescript
function Component({ documentId }: { documentId: string }) {
  // First query
  const { data: document } = useQuery({
    queryKey: ['document', documentId],
    queryFn: () => getDocument(documentId),
  });
  
  // Second query depends on first
  const { data: transactions } = useQuery({
    queryKey: ['transactions', documentId],
    queryFn: () => getTransactions(documentId),
    enabled: !!document, // Only run if document exists
  });
}
```

**Pagination**
```typescript
function DocumentList() {
  const [page, setPage] = useState(1);
  
  const { data, isLoading } = useQuery({
    queryKey: ['documents', page],
    queryFn: () => getDocuments({ page, limit: 10 }),
    keepPreviousData: true, // Keep showing old data while fetching new
  });
  
  return (
    <>
      {data.documents.map(doc => <DocumentCard key={doc.id} {...doc} />)}
      <Button onClick={() => setPage(p => p + 1)}>Next Page</Button>
    </>
  );
}
```

### 2. Local Component State

```typescript
// Simple UI state
const [isOpen, setIsOpen] = useState(false);
const [selectedTab, setSelectedTab] = useState('overview');

// Form state
const [formData, setFormData] = useState({
  name: '',
  email: '',
});

// Derived state
const isFormValid = formData.name && formData.email;

// State with complex updates
const [hiddenAssets, setHiddenAssets] = useState<Set<number>>(new Set());

const toggleAsset = (index: number) => {
  setHiddenAssets(prev => {
    const newSet = new Set(prev);
    if (newSet.has(index)) {
      newSet.delete(index);
    } else {
      newSet.add(index);
    }
    return newSet;
  });
};
```

### 3. Global State (Context API)

#### Auth Context Example

```typescript
// contexts/AuthContext.tsx
import { createContext, useContext, useState, useEffect } from 'react';
import { getCurrentUser } from '@/api';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (user: User, token: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    // Check if user is logged in on mount
    const checkAuth = async () => {
      try {
        const token = localStorage.getItem('token');
        if (token) {
          const userData = await getCurrentUser();
          setUser(userData);
        }
      } catch (error) {
        localStorage.removeItem('token');
      } finally {
        setIsLoading(false);
      }
    };
    
    checkAuth();
  }, []);
  
  const login = (userData: User, token: string) => {
    localStorage.setItem('token', token);
    setUser(userData);
  };
  
  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };
  
  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
```

#### Usage

```typescript
// Wrap app with provider
function App() {
  return (
    <AuthProvider>
      <Routes />
    </AuthProvider>
  );
}

// Use in components
function Header() {
  const { user, logout } = useAuth();
  
  return (
    <header>
      <span>Welcome, {user?.name}</span>
      <Button onClick={logout}>Logout</Button>
    </header>
  );
}
```

### State Best Practices

#### 1. **Co-locate state with component**
```typescript
// ✅ Good: State only used in this component
function Modal() {
  const [isOpen, setIsOpen] = useState(false);
  return <Dialog open={isOpen} />;
}

// ❌ Bad: Lifting state unnecessarily
function Parent() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  return <Modal isOpen={isModalOpen} />;
}
```

#### 2. **Derive state when possible**
```typescript
// ✅ Good: Derive from existing state
const fullName = `${firstName} ${lastName}`;

// ❌ Bad: Duplicate state
const [firstName, setFirstName] = useState('');
const [lastName, setLastName] = useState('');
const [fullName, setFullName] = useState('');  // Redundant!
```

#### 3. **Use React Query for server data**
```typescript
// ✅ Good: React Query handles caching, loading, errors
const { data } = useQuery({
  queryKey: ['users'],
  queryFn: getUsers,
});

// ❌ Bad: Manual state management for server data
const [users, setUsers] = useState([]);
const [loading, setLoading] = useState(false);
const [error, setError] = useState(null);

useEffect(() => {
  setLoading(true);
  fetch('/api/users')
    .then(res => res.json())
    .then(setUsers)
    .catch(setError)
    .finally(() => setLoading(false));
}, []);
```

---

## 🎨 UI/UX Design Principles

### Design System

#### Color Palette

```typescript
// Primary Colors (defined in tailwind.config.js)
const colors = {
  primary: '#FF5A48',        // Brand red
  secondary: '#486CFF',      // Brand blue
  accent: '#92FE9E',         // Green accent
  
  // Neutrals (Zinc scale)
  background: '#09090B',     // zinc-950
  card: '#18181B',           // zinc-900
  border: '#27272A',         // zinc-800
  muted: '#3F3F46',          // zinc-700
  text: {
    primary: '#FAFAFA',      // zinc-50
    secondary: '#E4E4E7',    // zinc-200
    tertiary: '#A1A1AA',     // zinc-400
  },
  
  // Semantic Colors
  success: '#10B981',        // green-500
  warning: '#F59E0B',        // amber-500
  error: '#EF4444',          // red-500
  info: '#3B82F6',           // blue-500
};
```

#### Typography

```css
/* Font Family (defined in index.css) */
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700&display=swap');

/* Usage */
.font-outfit  /* Outfit font family */
.font-normal  /* 400 weight */
.font-medium  /* 500 weight */
.font-semibold /* 600 weight */
.font-bold     /* 700 weight */

/* Font Sizes */
.text-xs      /* 12px */
.text-sm      /* 14px */
.text-base    /* 16px */
.text-lg      /* 18px */
.text-xl      /* 20px */
.text-2xl     /* 24px */
.text-3xl     /* 30px */
.text-4xl     /* 36px */
```

#### Spacing System

```typescript
// Follows Tailwind's 0.25rem (4px) scale
const spacing = {
  xs: '0.5rem',    // 2 (8px)
  sm: '0.75rem',   // 3 (12px)
  md: '1rem',      // 4 (16px)
  lg: '1.5rem',    // 6 (24px)
  xl: '2rem',      // 8 (32px)
  '2xl': '3rem',   // 12 (48px)
};
```

#### Border Radius

```css
.rounded-none    /* 0 */
.rounded-sm      /* 2px */
.rounded         /* 4px */
.rounded-md      /* 6px */
.rounded-lg      /* 8px */
.rounded-xl      /* 12px */
.rounded-2xl     /* 16px */
.rounded-full    /* 9999px */
```

### Component Design Patterns

#### 1. **Consistent Card Design**

```typescript
<Card className="bg-zinc-950 border-zinc-800 hover:border-zinc-700 transition-all">
  <CardHeader className="pb-3">
    <CardTitle className="text-lg font-outfit font-medium text-white">
      Title
    </CardTitle>
  </CardHeader>
  <CardContent>
    Content
  </CardContent>
</Card>
```

#### 2. **Glass morphism Effects**

```css
/* Glassmorphism card */
.glass-card {
  background: rgba(24, 24, 27, 0.8);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.1);
}
```

#### 3. **Gradient Backgrounds**

```typescript
<div className="bg-gradient-to-r from-[#FF5A48]/10 via-transparent to-[#486CFF]/10" />
```

#### 4. **Glow Effects**

```css
/* Button glow on hover */
.glow-button:hover {
  box-shadow: 0 0 20px rgba(255, 90, 72, 0.5);
}

/* Text glow */
.glow-text {
  text-shadow: 0 0 10px rgba(255, 90, 72, 0.8);
}
```

### Animation Patterns

#### 1. **Framer Motion Variants**

```typescript
// lib/animations.ts
export const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: 'easeOut' }
  }
};

export const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2
    }
  }
};

// Usage
<motion.div
  variants={staggerContainer}
  initial="hidden"
  animate="visible"
>
  {items.map(item => (
    <motion.div key={item.id} variants={fadeInUp}>
      {item.content}
    </motion.div>
  ))}
</motion.div>
```

#### 2. **CSS Transitions**

```css
/* Always define transition property */
.transition-all {
  transition-property: all;
  transition-duration: 300ms;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
}

/* Common patterns */
.hover\:scale-105:hover {
  transform: scale(1.05);
}

.hover\:border-zinc-600:hover {
  border-color: rgb(82 82 91);
}
```

#### 3. **Loading States**

```typescript
// Skeleton loading
<Skeleton className="h-4 w-full" />
<Skeleton className="h-20 w-full mt-2" />

// Spinner
<Loader2 className="h-6 w-6 animate-spin text-[#FF5A48]" />

// Pulse animation
<div className="animate-pulse bg-zinc-800 rounded" />
```

### Responsive Design

#### Breakpoints
```typescript
// Tailwind breakpoints (mobile-first)
sm:  640px   // Small devices
md:  768px   // Medium devices (tablets)
lg:  1024px  // Large devices (desktops)
xl:  1280px  // Extra large devices
2xl: 1536px  // 2X Extra large devices

// Usage
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
  {/* 1 column on mobile, 2 on tablet, 3 on desktop */}
</div>
```

#### Mobile-First Approach
```typescript
// ✅ Good: Start with mobile styles
<div className="p-4 md:p-6 lg:p-8">
  {/* Padding increases on larger screens */}
</div>

// ❌ Bad: Desktop-first
<div className="p-8 lg:p-6 md:p-4">
  {/* Confusing and harder to maintain */}
</div>
```

#### Mobile Detection Hook
```typescript
// hooks/use-mobile.tsx
import { useEffect, useState } from 'react';

export function useMobile() {
  const [isMobile, setIsMobile] = useState(false);
  
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => window.removeEventListener('resize', checkMobile);
  }, []);
  
  return isMobile;
}
```

### Accessibility (a11y)

#### 1. **Semantic HTML**
```typescript
// ✅ Good: Semantic elements
<header>
  <nav>
    <ul>
      <li><Link href="/">Home</Link></li>
    </ul>
  </nav>
</header>

// ❌ Bad: Divs for everything
<div className="header">
  <div className="nav">
    <div className="nav-item">Home</div>
  </div>
</div>
```

#### 2. **ARIA Labels**
```typescript
<Button aria-label="Close dialog" onClick={onClose}>
  <X className="h-4 w-4" />
</Button>

<input
  type="text"
  aria-label="Search documents"
  aria-describedby="search-help"
/>
<span id="search-help" className="text-sm text-zinc-400">
  Type to search your documents
</span>
```

#### 3. **Keyboard Navigation**
```typescript
// Ensure all interactive elements are keyboard accessible
<div
  role="button"
  tabIndex={0}
  onClick={handleClick}
  onKeyPress={(e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      handleClick();
    }
  }}
>
  Click me
</div>
```

#### 4. **Focus States**
```css
/* Always show focus indicators */
.focus\:outline-none:focus {
  outline: 2px solid #FF5A48;
  outline-offset: 2px;
}

/* Visible focus ring */
.focus-visible\:ring-2:focus-visible {
  ring-width: 2px;
  ring-color: #FF5A48;
}
```

#### 5. **Reduced Motion**
```typescript
// hooks/useReducedMotion.ts
import { useEffect, useState } from 'react';

export function useReducedMotion() {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);
    
    const handler = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
    };
    
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);
  
  return prefersReducedMotion;
}

// Usage
const prefersReducedMotion = useReducedMotion();

<motion.div
  animate={prefersReducedMotion ? {} : { scale: 1.1 }}
>
  Content
</motion.div>
```

### Empty States

#### Pattern
```typescript
<DataFallback
  icon={FileText}
  title="No documents yet"
  description="Upload your first financial document to get started"
  color="blue"
  onUploadClick={handleUpload}
  showUploadButton={true}
/>
```

#### Design Guidelines
- **Icon**: Relevant to the content (16-24px)
- **Title**: Clear and concise
- **Description**: Helpful guidance
- **Action Button**: Clear CTA (when applicable)

---

## 💻 Development Workflow

### Getting Started

#### 1. **Clone & Install**
```bash
git clone <repository-url>
cd FinGenie/FinGenie-Frontend
npm install
```

#### 2. **Environment Setup**
```bash
# Create .env file
cp .env.example .env

# Configure environment variables
VITE_API_URL=http://localhost:3000
VITE_GOOGLE_CLIENT_ID=your_google_client_id
```

#### 3. **Start Development Server**
```bash
npm run dev

# Server runs at http://localhost:5173
```

### Development Commands

```bash
# Development
npm run dev              # Start dev server with HMR

# Code Quality
npm run lint             # Run ESLint
npm run lint:fix         # Auto-fix linting issues
npm run format           # Format code with Prettier
npm run format:check     # Check formatting without changes

# Build
npm run build            # Build for production
npm run preview          # Preview production build locally

# Type Checking
tsc --noEmit             # Type check without emitting files
```

### Code Style Guidelines

#### TypeScript

```typescript
// ✅ Good: Explicit types for function parameters and return values
function calculateTotal(price: number, tax: number): number {
  return price + (price * tax);
}

// ✅ Good: Interface for component props
interface ButtonProps {
  variant?: 'primary' | 'secondary';
  size?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
  children: React.ReactNode;
}

export function Button({ variant = 'primary', size = 'md', onClick, children }: ButtonProps) {
  // Implementation
}

// ❌ Bad: Using 'any'
function processData(data: any): any {
  return data;
}

// ✅ Good: Type assertion when necessary
const user = JSON.parse(userJson) as User;

// ✅ Good: Optional chaining and nullish coalescing
const userName = user?.name ?? 'Guest';
```

#### React Components

```typescript
// ✅ Good: Functional component with TypeScript
interface UserCardProps {
  name: string;
  email: string;
  onEdit: () => void;
}

export function UserCard({ name, email, onEdit }: UserCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{name}</CardTitle>
        <p>{email}</p>
      </CardHeader>
      <CardFooter>
        <Button onClick={onEdit}>Edit</Button>
      </CardFooter>
    </Card>
  );
}

// ❌ Bad: No types, unclear props
export function UserCard(props) {
  return <div>{props.name}</div>;
}
```

#### Imports

```typescript
// ✅ Good: Organized imports
// 1. External libraries
import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';

// 2. Internal modules
import { getDashboardData } from '@/api';
import { formatCurrency } from '@/utils/formatting';

// 3. Components
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

// 4. Types
import type { DashboardData } from '@/types';

// 5. Styles (if any)
import './styles.css';
```

#### Naming Conventions

```typescript
// Components: PascalCase
function UserProfile() {}

// Hooks: camelCase starting with 'use'
function useAuth() {}

// Constants: SCREAMING_SNAKE_CASE
const MAX_FILE_SIZE = 10 * 1024 * 1024;

// Variables/Functions: camelCase
const userData = {};
function fetchUserData() {}

// Types/Interfaces: PascalCase
interface UserData {}
type Status = 'pending' | 'completed';

// Files:
// - Components: PascalCase.tsx
// - Hooks: use-hook-name.ts
// - Utils: lowercase-with-hyphens.ts
```

### Git Workflow

#### Branch Naming
```bash
feature/dashboard-charts
bugfix/login-validation
hotfix/api-timeout
refactor/api-layer
```

#### Commit Messages
```bash
# Format: type(scope): message

# Types:
feat:     # New feature
fix:      # Bug fix
refactor: # Code refactoring
style:    # Formatting, no code change
docs:     # Documentation only
test:     # Adding tests
chore:    # Maintenance

# Examples:
feat(dashboard): add portfolio chart visualization
fix(auth): resolve token refresh loop
refactor(api): migrate from fetch to axios
docs(readme): update installation instructions
```

#### Pull Request Process
1. Create feature branch from `main`
2. Make changes and commit
3. Run linting and formatting
4. Push branch and create PR
5. Request code review
6. Address feedback
7. Merge after approval

### Debugging Tips

#### 1. **React Query Devtools**
```typescript
// Add to App.tsx in development
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';

function App() {
  return (
    <>
      <Routes />
      {import.meta.env.DEV && <ReactQueryDevtools />}
    </>
  );
}
```

#### 2. **Console Logging (Development Only)**
```typescript
// Axios requests are auto-logged in development
// See axiosInstance.ts interceptors

// Additional logging
if (import.meta.env.DEV) {
  console.log('Component rendered with props:', props);
}
```

#### 3. **Error Boundaries**
```typescript
// components/error-boundary.tsx
import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }
  
  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }
  
  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }
  
  render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div className="p-8 text-center">
          <h2>Something went wrong</h2>
          <p>{this.state.error?.message}</p>
          <Button onClick={() => window.location.reload()}>
            Reload Page
          </Button>
        </div>
      );
    }
    
    return this.props.children;
  }
}

// Usage
<ErrorBoundary fallback={<ErrorFallback />}>
  <App />
</ErrorBoundary>
```

#### 4. **TypeScript Errors**
```bash
# Check types without building
npx tsc --noEmit

# Watch mode
npx tsc --noEmit --watch
```

---

## 🧪 Testing Strategy

### Testing Approach

FinGenie follows a pragmatic testing strategy:

1. **Unit Tests**: For utilities and pure functions
2. **Component Tests**: For UI components
3. **Integration Tests**: For user flows
4. **E2E Tests**: For critical paths

### Current Testing Setup

#### Voice Recording Hook Test Example

```typescript
// hooks/__tests__/useVoiceRecording.test.ts
import { renderHook, act } from '@testing-library/react';
import { useVoiceRecording } from '../useVoiceRecording';

describe('useVoiceRecording', () => {
  it('should initialize with correct default state', () => {
    const { result } = renderHook(() => useVoiceRecording());
    
    expect(result.current.isRecording).toBe(false);
    expect(result.current.transcript).toBe('');
    expect(result.current.isSupported).toBeDefined();
  });
  
  // More tests...
});
```

### Recommended Testing Libraries

```json
{
  "devDependencies": {
    "@testing-library/react": "^14.0.0",
    "@testing-library/jest-dom": "^6.0.0",
    "@testing-library/user-event": "^14.0.0",
    "vitest": "^1.0.0",
    "@vitest/ui": "^1.0.0",
    "jsdom": "^23.0.0"
  }
}
```

### Testing Best Practices

#### 1. **Test User Behavior, Not Implementation**
```typescript
// ✅ Good: Test what the user sees/does
it('should display error message when login fails', async () => {
  const { getByText, getByLabelText } = render(<LoginForm />);
  
  const emailInput = getByLabelText('Email');
  const passwordInput = getByLabelText('Password');
  const submitButton = getByText('Login');
  
  await userEvent.type(emailInput, 'invalid@email.com');
  await userEvent.type(passwordInput, 'wrongpassword');
  await userEvent.click(submitButton);
  
  expect(getByText('Invalid credentials')).toBeInTheDocument();
});

// ❌ Bad: Testing implementation details
it('should call setError when credentials are invalid', () => {
  const setError = jest.fn();
  // Testing internal state instead of user-facing behavior
});
```

#### 2. **Mock API Calls**
```typescript
import { rest } from 'msw';
import { setupServer } from 'msw/node';

const server = setupServer(
  rest.get('/api/dashboard', (req, res, ctx) => {
    return res(ctx.json({ data: mockData }));
  })
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
```

#### 3. **Test Accessibility**
```typescript
import { axe, toHaveNoViolations } from 'jest-axe';

expect.extend(toHaveNoViolations);

it('should have no accessibility violations', async () => {
  const { container } = render(<Button>Click me</Button>);
  const results = await axe(container);
  expect(results).toHaveNoViolations();
});
```

---

## 🚀 Deployment

### Build Process

#### 1. **Production Build**
```bash
npm run build

# Output: dist/
# - Assets with content hashes
# - Minified and optimized
# - Source maps for debugging
```

#### 2. **Build Configuration** (`vite.config.ts`)

```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          charts: ['chart.js', 'react-chartjs-2'],
        },
      },
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
});
```

### Environment Variables

#### Development (`.env.development`)
```bash
VITE_API_URL=http://localhost:3000
VITE_GOOGLE_CLIENT_ID=dev_client_id
VITE_ENV=development
```

#### Production (`.env.production`)
```bash
VITE_API_URL=https://api.fingenie.com
VITE_GOOGLE_CLIENT_ID=prod_client_id
VITE_ENV=production
```

### Hosting Options

#### 1. **Vercel** (Recommended)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Production deployment
vercel --prod
```

#### 2. **Netlify**
```toml
# netlify.toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

#### 3. **Nginx** (Self-hosted)
```nginx
server {
    listen 80;
    server_name fingenie.com;
    root /var/www/fingenie/dist;
    index index.html;
    
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    location /api {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

### Performance Optimization

#### 1. **Code Splitting**
```typescript
// Lazy load routes
import { lazy, Suspense } from 'react';

const Dashboard = lazy(() => import('./pages/new-dashboard'));
const Chat = lazy(() => import('./pages/chat'));

function App() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/chat" component={Chat} />
    </Suspense>
  );
}
```

#### 2. **Image Optimization**
```typescript
// Use WebP format with fallback
<picture>
  <source srcSet="/image.webp" type="image/webp" />
  <img src="/image.jpg" alt="Description" />
</picture>

// Lazy load images
import { LazyLoadImage } from 'react-lazy-load-image-component';

<LazyLoadImage
  src="/large-image.jpg"
  alt="Description"
  effect="blur"
/>
```

#### 3. **Bundle Analysis**
```bash
npm install --save-dev rollup-plugin-visualizer

# Add to vite.config.ts
import { visualizer } from 'rollup-plugin-visualizer';

plugins: [
  react(),
  visualizer({ open: true }),
]

# Build and view bundle analysis
npm run build
```

### Monitoring & Analytics

#### Setup
```typescript
// Analytics service (e.g., Google Analytics, Plausible)
import ReactGA from 'react-ga4';

// Initialize
ReactGA.initialize('G-XXXXXXXXXX');

// Track page views
function App() {
  const [location] = useLocation();
  
  useEffect(() => {
    ReactGA.send({ hitType: 'pageview', page: location });
  }, [location]);
}
```

---

## 📚 Contributing Guidelines

### How to Contribute

#### 1. **Find an Issue**
- Check existing issues on GitHub
- Or propose a new feature/fix

#### 2. **Setup Development Environment**
```bash
# Fork the repository
git clone your-fork-url
cd FinGenie/FinGenie-Frontend
npm install
```

#### 3. **Create a Branch**
```bash
git checkout -b feature/your-feature-name
```

#### 4. **Make Changes**
- Follow code style guidelines
- Write tests for new features
- Update documentation if needed

#### 5. **Commit Changes**
```bash
# Format and lint
npm run format
npm run lint:fix

# Commit with descriptive message
git commit -m "feat(dashboard): add new chart component"
```

#### 6. **Push and Create PR**
```bash
git push origin feature/your-feature-name
# Create pull request on GitHub
```

### Code Review Checklist

**Before Submitting PR:**
- [ ] Code follows style guidelines
- [ ] All tests pass
- [ ] No console errors or warnings
- [ ] Documentation updated
- [ ] Accessible (keyboard nav, ARIA labels)
- [ ] Responsive design tested
- [ ] Performance considered

**During Review:**
- [ ] Code is readable and maintainable
- [ ] No security vulnerabilities
- [ ] Edge cases handled
- [ ] Error states implemented
- [ ] Loading states implemented

### Adding New Features

#### New Component Checklist
```typescript
// 1. Create component file
// components/feature/MyComponent.tsx

// 2. Define TypeScript interface
interface MyComponentProps {
  // Props with types
}

// 3. Implement component
export function MyComponent({ ...props }: MyComponentProps) {
  // Component logic
}

// 4. Add to barrel export
// components/feature/index.ts
export { MyComponent } from './MyComponent';

// 5. Write documentation
/**
 * MyComponent displays [description]
 * 
 * @example
 * <MyComponent prop1="value" />
 */
```

#### New API Endpoint
```typescript
// 1. Add endpoint constant
// api/endpoints.ts
export const API_ENDPOINTS = {
  FEATURE: {
    GET: '/api/feature',
    CREATE: '/api/feature/create',
  },
};

// 2. Create API service
// api/services/feature.api.ts
export const getFeatureData = async () => {
  const response = await axiosInstance.get(
    API_ENDPOINTS.FEATURE.GET
  );
  return response.data;
};

// 3. Export from barrel
// api/services/index.ts
export * from './feature.api';

// 4. Create service wrapper (if needed)
// services/feature.service.ts
export class FeatureService {
  async getData() {
    const data = await featureApi.getFeatureData();
    // Transform or add business logic
    return data;
  }
}
```

### Documentation Standards

#### Component Documentation
```typescript
/**
 * Button component with multiple variants and sizes
 * 
 * @component
 * @example
 * ```tsx
 * <Button variant="primary" size="md" onClick={handleClick}>
 *   Click me
 * </Button>
 * ```
 * 
 * @param {ButtonProps} props - Component props
 * @param {'primary' | 'secondary' | 'outline'} props.variant - Button style variant
 * @param {'sm' | 'md' | 'lg'} props.size - Button size
 * @param {() => void} props.onClick - Click handler
 * @param {React.ReactNode} props.children - Button content
 */
export function Button({ variant, size, onClick, children }: ButtonProps) {
  // Implementation
}
```

#### Function Documentation
```typescript
/**
 * Format a number as currency
 * 
 * @param {number} amount - The amount to format
 * @param {string} currency - Currency code (default: 'INR')
 * @returns {string} Formatted currency string
 * 
 * @example
 * formatCurrency(1234.56) // "₹1,234.56"
 * formatCurrency(1000, 'USD') // "$1,000.00"
 */
export function formatCurrency(amount: number, currency = 'INR'): string {
  // Implementation
}
```

---

## 🔧 Troubleshooting

### Common Issues

#### 1. **Build Errors**

**Problem:** `Cannot find module '@/components/...'`

**Solution:**
```bash
# Check tsconfig.json paths configuration
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}

# Check vite.config.ts alias
resolve: {
  alias: {
    '@': path.resolve(__dirname, './src'),
  },
}
```

#### 2. **API Connection Issues**

**Problem:** CORS errors or 401 Unauthorized

**Solution:**
```typescript
// 1. Check API URL in .env
VITE_API_URL=http://localhost:3000

// 2. Verify backend CORS settings
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true,
}));

// 3. Check token in localStorage
console.log(localStorage.getItem('token'));

// 4. Verify Axios withCredentials
withCredentials: true  // in axiosInstance.ts
```

#### 3. **React Query Not Updating**

**Problem:** Data not refreshing after mutation

**Solution:**
```typescript
// Invalidate queries after mutation
const mutation = useMutation({
  mutationFn: updateData,
  onSuccess: () => {
    // Invalidate related queries
    queryClient.invalidateQueries({ queryKey: ['data'] });
  },
});
```

#### 4. **TypeScript Errors**

**Problem:** Type errors in production build

**Solution:**
```bash
# Run type check before build
npx tsc --noEmit

# Fix all type errors before deploying
```

#### 5. **Tailwind Styles Not Applied**

**Problem:** Classes not working

**Solution:**
```javascript
// Check tailwind.config.js content paths
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",  // Include all source files
  ],
};
```

#### 6. **Voice Recording Not Working**

**Problem:** Microphone not accessible

**Solution:**
```typescript
// 1. Check browser compatibility
// Chrome/Edge: ✅ Supported
// Firefox: ❌ Not supported
// Safari: ⚠️ Limited support

// 2. Check HTTPS (required for microphone)
// localhost: ✅ Works on HTTP
// Production: ⚠️ Requires HTTPS

// 3. Check permissions
navigator.permissions.query({ name: 'microphone' })
  .then(result => console.log(result.state));
```

### Debugging Checklist

When something goes wrong:

1. **Check Browser Console**
   - Look for errors (red)
   - Check network tab for failed requests
   - Verify API responses

2. **Check React Query Devtools**
   - Query status (loading, error, success)
   - Cached data
   - Query invalidation

3. **Check Authentication**
   - Token in localStorage
   - Token not expired
   - Axios interceptors working

4. **Check Environment**
   - Correct .env file loaded
   - API URL configured
   - Environment variables accessible

5. **Clear Cache**
   ```bash
   # Clear browser cache
   # Hard refresh: Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)
   
   # Clear npm cache
   npm cache clean --force
   
   # Reinstall dependencies
   rm -rf node_modules package-lock.json
   npm install
   ```

### Getting Help

**Resources:**
- **Documentation**: Check this file and other docs in the project
- **GitHub Issues**: Search existing issues or create new one
- **Code Comments**: Many components have inline documentation
- **API Quick Reference**: See `API_QUICK_REFERENCE.md`

**Before Asking:**
1. Search existing issues
2. Check documentation
3. Review error messages carefully
4. Try debugging with console.log

**When Asking:**
- Provide error messages
- Share relevant code snippets
- Explain what you've tried
- Include browser/environment info

---

## 📞 Support & Resources

### Documentation Files

- **`FrontendFlow.md`** (this file) - Complete architecture guide
- **`API_QUICK_REFERENCE.md`** - Quick API examples
- **`VOICE_RECORDING_README.md`** - Voice feature documentation
- **`README.md`** - Quick start guide

### External Resources

- **React**: https://react.dev
- **TypeScript**: https://www.typescriptlang.org
- **Tailwind CSS**: https://tailwindcss.com
- **React Query**: https://tanstack.com/query
- **Framer Motion**: https://www.framer.com/motion
- **Radix UI**: https://www.radix-ui.com

### Community

- **GitHub Repository**: [Link to repo]
- **Issue Tracker**: [Link to issues]
- **Discussions**: [Link to discussions]

---

## 🎓 Learning Path

### For New Contributors

#### Week 1: Setup & Basics
- [ ] Clone and run the project
- [ ] Explore project structure
- [ ] Read this documentation
- [ ] Make a simple UI change

#### Week 2: Components & State
- [ ] Understand component hierarchy
- [ ] Learn React Query basics
- [ ] Create a simple component
- [ ] Add a new page

#### Week 3: API Integration
- [ ] Study API layer structure
- [ ] Make API calls with Axios
- [ ] Use React Query for data fetching
- [ ] Handle loading and error states

#### Week 4: Advanced Features
- [ ] Implement animations
- [ ] Add form validation
- [ ] Write tests
- [ ] Optimize performance

---

## 📄 License

This project is part of the FinGenie platform.

---

## 📝 Changelog

### Version 1.0.0 (October 2025)
- ✅ Complete architecture documentation
- ✅ Comprehensive component guide
- ✅ API integration patterns
- ✅ Development workflow
- ✅ Testing strategy
- ✅ Deployment guide
- ✅ Troubleshooting section

---

**🎉 Congratulations!** You now have a complete understanding of the FinGenie frontend architecture. Happy coding! 🚀

**Questions or feedback?** Open an issue or discussion on GitHub.

**Last Updated:** October 15, 2025

