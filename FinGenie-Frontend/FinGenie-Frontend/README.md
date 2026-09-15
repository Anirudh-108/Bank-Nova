# FinGenie Frontend

Modern, type-safe frontend for FinGenie financial management platform built with React, TypeScript, and Vite.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Format code
npm run format

# Lint code
npm run lint

# Build for production
npm run build
```

## 📚 Documentation

**👉 [Complete Frontend Documentation](./FrontendFlow.md)** - Comprehensive architecture guide covering everything from setup to deployment.

### Quick Links

- **[FrontendFlow.md](./FrontendFlow.md)** - Complete architecture & development guide (⭐ **Start here!**)
- **[API_QUICK_REFERENCE.md](./API_QUICK_REFERENCE.md)** - Quick API usage examples
- **[VOICE_RECORDING_README.md](./VOICE_RECORDING_README.md)** - Voice input feature documentation

## 🏗️ Project Structure

```
src/
├── api/                    # API Layer (Axios-based)
│   ├── axiosInstance.ts   # Axios config with interceptors
│   ├── endpoints.ts       # API endpoint constants
│   └── services/          # Modular API functions
├── components/            # React components
│   ├── dashboard/        # Dashboard components
│   ├── chat/            # Chat interface
│   ├── ui/              # Reusable UI components
│   └── ...
├── pages/                # Page components (routes)
├── services/            # Business logic layer
├── hooks/               # Custom React hooks
├── lib/                 # Utilities & config
└── utils/               # Helper functions
```

## 💻 Making API Calls

```typescript
// Import API functions
import { getUnifiedOverview, uploadDocument } from '@/api';

// Use directly - authentication is automatic!
const overview = await getUnifiedOverview();
const doc = await uploadDocument(file, 'bank_statement');
```

## 🔧 Tech Stack

- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool & dev server
- **Tailwind CSS** - Styling
- **React Query** - Server state management
- **Axios** - HTTP client
- **Wouter** - Routing
- **Framer Motion** - Animations
- **Radix UI** - Accessible components
- **Chart.js** - Data visualization

## 🛠️ Development Commands

```bash
# Development
npm run dev              # Start dev server (http://localhost:5173)

# Code Quality
npm run lint             # Run ESLint
npm run lint:fix         # Auto-fix linting issues
npm run format           # Format code with Prettier
npm run format:check     # Check formatting

# Build & Preview
npm run build            # Build for production
npm run preview          # Preview production build
```

## 📖 Key Features

### Dashboard
- **Unified Overview** - Consolidated view of all financial data
- **Document Management** - Upload, preview, and manage financial documents
- **Interactive Charts** - Visualize spending, income, and trends
- **Real-time Updates** - Live data with React Query

### Chat Interface
- **AI Assistant** - Financial insights and guidance
- **Voice Input** - Speak your questions (Web Speech API)
- **Markdown Support** - Rich message formatting
- **Conversation History** - Manage multiple conversations

### Authentication
- **Email/Password Login** - Traditional authentication
- **Google OAuth** - One-click sign-in
- **JWT Tokens** - Secure, automatic token management
- **Protected Routes** - Route guards for authenticated pages

## 🎨 UI/UX Principles

- **Dark Theme** - Modern, eye-friendly interface
- **Responsive Design** - Mobile-first approach
- **Accessibility** - WCAG 2.1 AA compliant
- **Smooth Animations** - Framer Motion transitions
- **Empty States** - Helpful guidance when data is missing

## 🔐 Security

- JWT-based authentication
- Automatic token refresh
- HTTP-only cookies for refresh tokens
- CORS configuration
- Input validation
- XSS protection (React auto-escaping)

## 📊 Performance

- **Code Splitting** - Lazy-loaded routes
- **Tree Shaking** - Unused code elimination
- **Bundle Optimization** - Vite's optimized builds
- **Image Optimization** - WebP with fallbacks
- **React Query Caching** - Efficient data management

## 🤝 Contributing

See the **[Contributing Guidelines](./FrontendFlow.md#-contributing-guidelines)** section in FrontendFlow.md.

### Quick Contribution Steps

1. Fork the repository
2. Create a feature branch (`feature/amazing-feature`)
3. Make your changes
4. Run `npm run format && npm run lint:fix`
5. Commit with descriptive message
6. Push and create a Pull Request

## 🐛 Troubleshooting

Common issues and solutions are documented in the **[Troubleshooting](./FrontendFlow.md#-troubleshooting)** section of FrontendFlow.md.

### Quick Fixes

**Build errors?**
```bash
rm -rf node_modules package-lock.json
npm install
```

**API not connecting?**
- Check `.env` file exists with correct `VITE_API_URL`
- Verify backend is running
- Check browser console for CORS errors

**Types not working?**
```bash
npx tsc --noEmit  # Check for type errors
```

## 📁 Environment Variables

Create a `.env` file in the root directory:

```bash
VITE_API_URL=http://localhost:3000
VITE_GOOGLE_CLIENT_ID=your_google_client_id
```

## 🚢 Deployment

### Build for Production

```bash
npm run build
# Output: dist/
```

### Deployment Platforms

- **Vercel** (Recommended) - Automatic deployments
- **Netlify** - Easy static hosting
- **Nginx** - Self-hosted option

See **[Deployment Guide](./FrontendFlow.md#-deployment)** in FrontendFlow.md for detailed instructions.

## 📄 License

This project is part of the FinGenie financial management platform.

## 🙋 Getting Help

- **Documentation**: Read [FrontendFlow.md](./FrontendFlow.md) for comprehensive guide
- **API Reference**: Check [API_QUICK_REFERENCE.md](./API_QUICK_REFERENCE.md)
- **Issues**: Open an issue on GitHub
- **Discussions**: Join project discussions

## 🎓 Learning Resources

New to the codebase? Follow this learning path:

1. **Week 1**: Setup & explore project structure
2. **Week 2**: Understand components & state management
3. **Week 3**: Learn API integration patterns
4. **Week 4**: Implement features & optimize

See the **[Learning Path](./FrontendFlow.md#-learning-path)** section in FrontendFlow.md.

---

**Built with ❤️ by the FinGenie team**

For complete documentation, architecture details, and development guidelines, see **[FrontendFlow.md](./FrontendFlow.md)**.

**Last Updated:** October 2025
