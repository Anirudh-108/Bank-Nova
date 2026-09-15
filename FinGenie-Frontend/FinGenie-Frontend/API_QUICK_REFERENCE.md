# API Quick Reference Card

> Quick guide for making API calls in FinGenie Frontend

---

## 📦 Import Paths

```typescript
// Main API exports
import { 
  // Auth
  login, logout, googleAuth, getCurrentUser,
  // Dashboard
  getUnifiedOverview, getBankStatementDashboard,
  // Documents
  getUserDocuments, uploadDocument, deleteDocument,
  // Chat
  sendChatMessage, getConversations
} from '@/api';

// Or import specific services
import * as authApi from '@/api/services/auth.api';
import * as dashboardApi from '@/api/services/dashboard.api';
```

---

## 🔐 Authentication

```typescript
// Login
const response = await login({ email, password });

// Google OAuth
const response = await googleAuth(credentialToken);

// Get current user
const user = await getCurrentUser();

// Logout
await logout();
```

---

## 📊 Dashboard

```typescript
// Unified overview (all documents)
const overview = await getUnifiedOverview();

// Bank statement dashboard
const banking = await getBankStatementDashboard();

// Document stats
const stats = await getDashboardStats();
```

---

## 📄 Documents

```typescript
// List documents
const { documents } = await getUserDocuments({
  documentType: 'bank_statement',
  limit: 20
});

// Upload document
const doc = await uploadDocument(file, {
  documentType: 'bank_statement'
});

// Get document details
const details = await getDocumentDetails(docId);

// Delete document
await deleteDocument(docId);

// Download document
const blob = await downloadDocument(docId);
```

---

## 💬 Chat

```typescript
// Send message
const response = await sendChatMessage({
  message: 'Hello',
  conversationId: 'optional-id'
});

// Get conversations
const conversations = await getConversations();

// Get conversation details
const chat = await getConversation(conversationId);

// Delete conversation
await deleteConversation(conversationId);
```

---

## ⚠️ Error Handling

```typescript
import { AxiosError } from 'axios';

try {
  const data = await someApiCall();
} catch (error) {
  if (error instanceof AxiosError) {
    // HTTP error
    console.error('Status:', error.response?.status);
    console.error('Message:', error.response?.data?.message);
  } else {
    // Network or other error
    console.error('Error:', error);
  }
}
```

---

## 🔄 With React Query

```typescript
import { useQuery, useMutation } from '@tanstack/react-query';
import { getUserDocuments, uploadDocument } from '@/api';

// Query
const { data, isLoading, error } = useQuery({
  queryKey: ['documents'],
  queryFn: getUserDocuments
});

// Mutation
const { mutate } = useMutation({
  mutationFn: uploadDocument,
  onSuccess: () => {
    queryClient.invalidateQueries(['documents']);
  }
});
```

---

## 🛠️ Custom Axios Config

```typescript
import axiosInstance from '@/api/axiosInstance';

// Custom request
const response = await axiosInstance.post('/api/custom', data, {
  timeout: 10000,
  headers: { 'X-Custom-Header': 'value' }
});
```

---

## 📝 Adding New Endpoints

**1. Add to `endpoints.ts`:**
```typescript
FEATURE: {
  LIST: '/api/feature',
  DETAILS: (id: string) => `/api/feature/${id}`
}
```

**2. Create service function:**
```typescript
export const getFeatures = async () => {
  const response = await axiosInstance.get(API_ENDPOINTS.FEATURE.LIST);
  return response.data;
};
```

**3. Export in `index.ts`:**
```typescript
export * from './feature.api';
```

---

## 💡 Tips

✅ **Do:**
- Use TypeScript interfaces for responses
- Handle errors with try/catch
- Use React Query for caching
- Check dev console for request logs

❌ **Don't:**
- Bypass the API layer
- Hardcode API URLs
- Ignore error handling
- Use `any` type for responses

---

**Need More Help?** See `REFACTORING_GUIDE.md` for detailed documentation.

