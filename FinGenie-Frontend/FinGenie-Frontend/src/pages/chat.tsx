import { useEffect, useState, useRef, useCallback } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { useAppContext } from "../App";
import { Card, CardContent } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Skeleton } from "../components/ui/skeleton";
import {
  Zap,
  TrendingUp,
  PieChart,
  Target,
  Calculator,
  Loader2,
  Upload,
  Shield,
  Eye,
  ArrowDown,
} from "lucide-react";
import { apiRequest, queryClient } from "../lib/queryClient";
import { useToast } from "../hooks/use-toast";
import { authService } from "../services/auth.service";
import {
  useScrollAnimation,
  useStaggerAnimation,
} from "../hooks/useScrollAnimation";

// Import new modular components
import ChatSidebar from "../components/chat/ChatSidebar";
import EnhancedChatInput, { type EnhancedChatInputRef, type ChatMode } from "../components/chat/EnhancedChatInput";
import MessageBubble from "../components/chat/MessageBubble";
import TypingIndicator from "../components/chat/TypingIndicator";
import Footer from "./footer";

interface ChatMessageData {
  id: string;
  message: string;
  response: string;
  createdAt: Date;
}

export default function Chat() {
  const { setCurrentSection, sessionId, setSessionId, user } = useAppContext();

  // Conversation management state
  const [currentConversationId, setCurrentConversationId] = useState<
    string | null
  >(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(() => {
    // Show sidebar by default on larger screens, hide on mobile
    if (typeof window !== "undefined") {
      return window.innerWidth >= 768;
    }
    return true; // Default to true for SSR
  });
  const [isTyping, setIsTyping] = useState(false);
  const [pendingUserMessage, setPendingUserMessage] = useState<string>("");
  const [isAtBottom, setIsAtBottom] = useState(true);
  const [newConversation, setNewConversation] = useState<any>(null);
  const [conversationMetadata, setConversationMetadata] = useState({
    title: "New Chat",
    createdAt: new Date().toISOString(),
    lastMessageAt: null as string | null,
    totalMessages: 0,
  });
  const [selectedChatMode, setSelectedChatMode] = useState<ChatMode | null>(null);

  // Refs
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<EnhancedChatInputRef>(null);
  const { toast } = useToast();

  // Session management for backward compatibility
  const storedSessionId = localStorage.getItem("fingenieSessionId");
  const currentSessionId = sessionId || storedSessionId;

  // Initialize conversation system
  useEffect(() => {
    setCurrentSection("chat");

    // If user is authenticated, try to initialize conversation system
    if (user && user.email) {
      initializeConversationSystem();
    } else {
      // For non-authenticated users, use legacy session-based approach
      initializeLegacySession();
    }
  }, [setCurrentSection, user]);

  // Load messages when conversation changes
  useEffect(() => {
    if (currentConversationId) {
      loadConversationMessages(currentConversationId);
    }
  }, [currentConversationId]);

  // Clear newConversation after it's been processed
  useEffect(() => {
    if (newConversation) {
      // Clear the newConversation after a short delay to allow ChatHistory to process it
      const timer = setTimeout(() => {
        setNewConversation(null);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [newConversation]);

  // Handle responsive sidebar behavior
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setIsSidebarOpen(false);
      } else {
        setIsSidebarOpen(true);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const initializeConversationSystem = async () => {
    try {
      // First, validate the session to ensure we have a valid token
      const sessionData = await authService.validateSession();
      if (!sessionData) {
        console.warn("No valid session found, falling back to legacy system");
        initializeLegacySession();
        return;
      }

      // Check if we have a CSV session (legacy system) - if so, use that instead
      const hasCSVSession =
        localStorage.getItem("hasUploadedCSV") === "true" && currentSessionId;
      if (hasCSVSession) {
        console.log(
          "User has CSV session, using legacy chat system instead of conversations"
        );
        initializeLegacySession();
        return;
      }

      // Load all conversations with safe request
      const response = await safeAuthenticatedRequest(
        "GET",
        "/api/chat-enhanced/conversations"
      );
      if (!response) {
        console.warn("API request failed, falling back to legacy system");
        initializeLegacySession();
        return;
      }

      const conversationsData = await response.json();

      // Find active conversation or create new one
      const activeConversation = conversationsData.find(
        (conv: any) => conv.isActive
      );

      if (activeConversation) {
        setCurrentConversationId(activeConversation.id);
      } else {
        // Create new conversation
        await handleStartNewChat();
      }
    } catch (error) {
      console.error("Failed to initialize conversation system:", error);

      // Always fallback to legacy system instead of redirecting
      initializeLegacySession();
    }
  };

  const initializeLegacySession = () => {
    // For non-authenticated users, use the existing session-based approach
    if (currentSessionId) {
      setIsAtBottom(true);
    }
  };

  // Safe API request that doesn't redirect on auth failure
  const safeAuthenticatedRequest = async (
    method: string,
    url: string,
    data?: unknown
  ): Promise<Response | null> => {
    try {
      const token = await authService.getValidToken();
      if (!token) {
        return null;
      }

      const headers: Record<string, string> = {
        Authorization: `Bearer ${token}`,
      };

      if (data) {
        headers["Content-Type"] = "application/json";
      }

      const res = await fetch(url, {
        method,
        headers,
        body: data ? JSON.stringify(data) : undefined,
        credentials: "include",
      });

      if (res.status === 401) {
        // Clear session but don't redirect
        authService.clearSession();
        return null;
      }

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}: ${res.statusText}`);
      }

      return res;
    } catch (error) {
      console.warn("Safe authenticated request failed:", error);
      return null;
    }
  };

  // Initialize sessionId and upload state from localStorage if available (one-time sync)
  useEffect(() => {
    const localStorageSessionId = localStorage.getItem("fingenieSessionId");
    const hasUploadedCSV = localStorage.getItem("hasUploadedCSV") === "true";

    console.log(
      "🔄 Chat.tsx: Checking persistent state - sessionId:",
      localStorageSessionId,
      "hasUploadedCSV:",
      hasUploadedCSV
    );

    if (localStorageSessionId && hasUploadedCSV) {
      console.log(
        "🔄 Chat.tsx: Syncing complete upload state from localStorage"
      );

      // Force synchronization with localStorage
      if (sessionId !== localStorageSessionId) {
        setSessionId(localStorageSessionId);
      }

      setIsChatActive(true);
      console.log(
        "🔄 Chat.tsx: Set isChatActive to true for existing session with upload"
      );

      // Force refetch to ensure we have the latest data
      queryClient.fetchQuery({
        queryKey: ["/api/analysis", localStorageSessionId],
      });
      queryClient.fetchQuery({
        queryKey: ["/api/chat", localStorageSessionId],
      });
    } else if (localStorageSessionId && !hasUploadedCSV) {
      // Check if we can recover the session
      console.log(
        "⚠️ Chat.tsx: Found sessionId without upload flag - keeping for now, will validate via API"
      );

      // If no upload flag but sessionId exists, let's try to set the flag
      // This handles the case where upload happened in dashboard but flag wasn't set
      if (localStorageSessionId) {
        localStorage.setItem("hasUploadedCSV", "true");
        setIsChatActive(true);
      }
      // This prevents clearing recently created sessions that are still valid
    }
  }, []); // Run only once on mount

  const [inputMessage, setInputMessage] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [isChatActive, setIsChatActive] = useState(() => {
    // Initialize based on existing sessionId - be more permissive
    const hasExistingSession =
      sessionId || localStorage.getItem("fingenieSessionId");
    const hasUploadedCSV = localStorage.getItem("hasUploadedCSV") === "true";
    // If we have a sessionId, assume it's valid until proven otherwise
    const initialState = !!hasExistingSession;
    console.log(
      "📤 Chat.tsx: Initializing isChatActive to:",
      initialState,
      "(sessionId:",
      !!hasExistingSession,
      "uploaded:",
      hasUploadedCSV,
      ")"
    );
    return initialState;
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto-focus input after session activation
  useEffect(() => {
    if (currentSessionId && inputRef.current) {
      // Immediate focus without timeout for instant UX
      requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
    }
  }, [currentSessionId]);

  // Scroll animation hooks for chat sections
  const welcomeMessageAnim = useScrollAnimation({
    animationType: "slideUp",
    viewportSize: "default",
  });
  const messagesStagger = useStaggerAnimation({ viewportSize: "small" });
  const quickActionsStagger = useStaggerAnimation({ viewportSize: "default" });
  const emptyStateAnim = useScrollAnimation({
    animationType: "hero",
    viewportSize: "large",
  });

  useEffect(() => {
    setCurrentSection("chat");
  }, [setCurrentSection]);

  const { data: messages, isLoading } = useQuery<ChatMessageData[]>({
    queryKey: ["/api/chat", currentSessionId],
    enabled: !!currentSessionId,
  });

  // Chat History Persistence
  const [localMessages, setLocalMessages] = useState<ChatMessageData[]>([]);

  // Track which messages are newly received (should have typing animation)
  const [newMessageIds, setNewMessageIds] = useState<Set<string>>(new Set());

  // Load messages from localStorage on mount/sessionId change
  useEffect(() => {
    if (currentSessionId) {
      const savedMessages = localStorage.getItem(
        `chatHistory:${currentSessionId}`
      );
      if (savedMessages) {
        try {
          const parsed = JSON.parse(savedMessages);
          setLocalMessages(parsed);
        } catch (error) {
          console.warn("Failed to parse saved chat history:", error);
          setLocalMessages([]);
        }
      } else {
        setLocalMessages([]);
      }
    } else {
      setLocalMessages([]);
    }

    // Clear new message IDs when session changes (existing messages should show immediately)
    setNewMessageIds(new Set());
  }, [currentSessionId]);

  // Save messages to localStorage when API data changes
  useEffect(() => {
    if (currentSessionId && messages && messages.length > 0) {
      localStorage.setItem(
        `chatHistory:${currentSessionId}`,
        JSON.stringify(messages)
      );
      setLocalMessages(messages);
    }
  }, [currentSessionId, messages]);

  // New chat functions
  const handleStartNewChat = async () => {
    try {
      const response = await safeAuthenticatedRequest(
        "POST",
        "/api/chat-enhanced/conversation/new",
        {
          title: "New Chat",
        }
      );

      if (!response) {
        console.warn("Failed to create new chat, falling back to legacy mode");
        // Fallback to legacy mode - just clear current conversation
        setCurrentConversationId(null);
        setLocalMessages([]);
        setNewMessageIds(new Set());
        setIsAtBottom(true);
        return;
      }

      const data = await response.json();

      if (data.conversationId) {
        // Mark previous conversation as inactive
        if (currentConversationId) {
          await safeAuthenticatedRequest(
            "PUT",
            `/api/chat-enhanced/conversation/${currentConversationId}/active`,
            {
              isActive: false,
            }
          );
        }

        // Create conversation object for ChatHistory
        const conversationData = {
          id: data.conversationId,
          title: "New Chat",
          createdAt: new Date().toISOString(),
          lastMessageAt: new Date().toISOString(),
          totalMessages: 0,
          isPinned: false,
          isActive: true,
        };

        setCurrentConversationId(data.conversationId);
        setLocalMessages([]);
        setNewMessageIds(new Set());
        setNewConversation(conversationData);

        toast({
          title: "New Chat Started",
          description: "You can now start a fresh conversation",
        });
      }
    } catch (error) {
      console.error("Failed to create new chat:", error);
      toast({
        title: "Error",
        description: "Failed to start new chat. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleSelectConversation = async (conversationId: string) => {
    try {
      // Mark previous conversation as inactive
      if (currentConversationId) {
        try {
          await safeAuthenticatedRequest(
            "PUT",
            `/api/chat-enhanced/conversation/${currentConversationId}/active`,
            {
              isActive: false,
            }
          );
        } catch (error) {
          console.warn("Failed to deactivate previous conversation:", error);
          // Continue anyway - this might be because the conversation was deleted
        }
      }

      // Mark selected conversation as active
      const response = await safeAuthenticatedRequest(
        "PUT",
        `/api/chat-enhanced/conversation/${conversationId}/active`,
        {
          isActive: true,
        }
      );

      if (!response) {
        // Conversation might have been deleted, create a new one
        console.warn("Failed to activate conversation, creating new one");
        await handleStartNewChat();
        return;
      }

      setCurrentConversationId(conversationId);
      // Keep Chat History panel open for easy conversation switching
      // setIsHistoryOpen(false); // Removed to keep panel open

      // Load conversation messages
      await loadConversationMessages(conversationId);
    } catch (error) {
      console.error("Failed to select conversation:", error);

      // If the conversation doesn't exist, create a new one instead of showing error
      if (
        error instanceof Error &&
        (error.message.includes("404") || error.message.includes("not found"))
      ) {
        console.warn("Conversation not found, creating new one");
        await handleStartNewChat();
      } else {
        toast({
          title: "Error",
          description: "Failed to switch conversation",
          variant: "destructive",
        });
      }
    }
  };

  const handleDiscover = () => {
    toast({
      title: "Discover is coming soon",
      // description: "This capability is under active development. Stay tuned for a seamless experience.",
      description:
        "A smarter feed for insights, updates, and financial clarity—powered by FinGenie AI.",
    });
  };

  const handleLabs = () => {
    toast({
      title: "Labs is coming soon",
      description:
        "A playground for experimental finance tools and early AskFin prototypes—stay tuned for innovation.",
    });
  };

  const loadConversationMessages = async (conversationId: string) => {
    try {
      const response = await safeAuthenticatedRequest(
        "GET",
        `/api/chat-enhanced/conversation/${conversationId}/messages`
      );

      if (!response) {
        console.warn(
          "Failed to load conversation messages, conversation might be deleted"
        );
        // Clear current conversation and create new one
        setCurrentConversationId(null);
        setLocalMessages([]);
        await handleStartNewChat();
        return;
      }

      const messages = await response.json();

      // Convert to ChatMessageData format
      const formattedMessages: ChatMessageData[] = [];
      for (let i = 0; i < messages.length; i += 2) {
        if (i + 1 < messages.length) {
          const userMessage = messages[i];
          const aiMessage = messages[i + 1];

          if (userMessage.role === "user" && aiMessage.role === "assistant") {
            formattedMessages.push({
              id: userMessage.id,
              message: userMessage.content,
              response: aiMessage.content,
              createdAt: new Date(userMessage.createdAt),
            });
          }
        }
      }

      setLocalMessages(formattedMessages);
      setNewMessageIds(new Set());

      // Update conversation metadata
      if (messages.length > 0) {
        const lastMessage = messages[messages.length - 1];
        setConversationMetadata((prev) => ({
          ...prev,
          lastMessageAt: lastMessage.createdAt,
          totalMessages: formattedMessages.length,
        }));
      }

      // Scroll to bottom
      setTimeout(() => scrollToBottom(), 100);
    } catch (error) {
      console.error("Failed to load conversation messages:", error);

      // If conversation not found, create new one
      if (
        error instanceof Error &&
        (error.message.includes("404") || error.message.includes("not found"))
      ) {
        console.warn("Conversation not found, creating new one");
        setCurrentConversationId(null);
        setLocalMessages([]);
        await handleStartNewChat();
      } else {
        toast({
          title: "Error",
          description: "Failed to load conversation history",
          variant: "destructive",
        });
      }
    }
  };

  // This will be defined after chatMutation
  let displayMessages: ChatMessageData[] | undefined;

  const chatMutation = useMutation({
    mutationFn: async (message: string) => {
      if (!currentSessionId) {
        throw new Error("No active session");
      }

      console.log("🚀 Sending chat request with message:", message);

      // Use enhanced chat API if conversation ID is available, otherwise fallback to legacy
      if (currentConversationId) {
        // Enhanced chat with conversation management
        const response = await safeAuthenticatedRequest(
          "POST",
          "/api/chat-enhanced/send",
          {
            conversationId: currentConversationId,
            sessionId: currentSessionId,
            message,
          }
        );

        if (!response) {
          // Fallback to legacy API if enhanced fails
          console.warn("Enhanced chat failed, falling back to legacy API");
          const legacyResponse = await apiRequest("POST", "/api/chat", {
            sessionId: currentSessionId,
            message,
          });
          const data = await legacyResponse.json();
          console.log("✅ Received legacy chat response:", data);
          return data;
        }

        const data = await response.json();
        console.log("✅ Received enhanced chat response:", data);
        return data;
      } else {
        // Legacy chat for session-based conversations (like CSV uploads)
        const response = await apiRequest("POST", "/api/chat", {
          sessionId: currentSessionId,
          message,
        });
        const data = await response.json();
        console.log("✅ Received legacy chat response:", data);
        return data;
      }
    },
    onMutate: (message: string) => {
      // Show user message immediately
      setPendingUserMessage(message);
      setIsTyping(true);

      // Scroll to show the new user message
      setTimeout(() => scrollToBottom(), 50);
    },
    onSuccess: (data) => {
      // Update conversation ID if provided by enhanced API
      if (
        data.conversationId &&
        data.conversationId !== currentConversationId
      ) {
        setCurrentConversationId(data.conversationId);
      }

      // Immediately update the UI with the new message and response
      const newMessage = {
        id: new Date().getTime().toString(),
        message: pendingUserMessage,
        response: data.response,
        createdAt: new Date(),
      };

      // Mark this message as new (should have typing animation)
      setNewMessageIds((prev) => new Set([...prev, newMessage.id]));

      // Update local messages state
      setLocalMessages((prev) => [...prev, newMessage]);

      // Also update localStorage for persistence
      const updatedMessages = [...(localMessages || []), newMessage];
      if (currentSessionId) {
        localStorage.setItem(
          `chatHistory:${currentSessionId}`,
          JSON.stringify(updatedMessages)
        );
      }

      // Still invalidate query for future fetches
      queryClient.invalidateQueries({
        queryKey: ["/api/chat", currentSessionId],
      });

      setInputMessage("");
      setPendingUserMessage(""); // Clear pending message
      setIsTyping(false);
      requestAnimationFrame(() => scrollToBottom()); // Immediate scroll

      // Clear the new message flag after typing animation completes (estimate 3-5 seconds)
      setTimeout(() => {
        setNewMessageIds((prev) => {
          const updated = new Set(prev);
          updated.delete(newMessage.id);
          return updated;
        });
      }, 5000);
    },
    onError: (error) => {
      setIsTyping(false);
      setPendingUserMessage(""); // Clear pending message on error
      console.error("Chat mutation error:", error);
      toast({
        title: "Message failed",
        description:
          error instanceof Error
            ? error.message
            : "Failed to send message. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Fix the displayMessages handling to ensure messages don't disappear
  // Always use localMessages as the primary source, fall back to API messages only if local is empty
  displayMessages = localMessages?.length > 0 ? localMessages : messages;

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, []);

  // Check if user is at bottom of chat
  const checkIfAtBottom = useCallback(() => {
    if (!chatContainerRef.current) return;

    const { scrollTop, scrollHeight, clientHeight } = chatContainerRef.current;
    const threshold = 100; // 100px threshold for "at bottom"
    const isAtBottom = scrollHeight - (scrollTop + clientHeight) <= threshold;
    setIsAtBottom(isAtBottom);
  }, []);

  // Add scroll listener to chat container
  useEffect(() => {
    const chatContainer = chatContainerRef.current;
    if (!chatContainer) return;

    const handleScroll = () => {
      checkIfAtBottom();
    };

    chatContainer.addEventListener("scroll", handleScroll);
    // Check initial position
    checkIfAtBottom();

    return () => {
      chatContainer.removeEventListener("scroll", handleScroll);
    };
  }, [checkIfAtBottom]);

  const handleSendMessage = useCallback(async () => {
    // If no session, create a demo session automatically
    if (!currentSessionId) {
      try {
        const response = await fetch("/api/demo", { method: "POST" });
        if (response.ok) {
          const result = await response.json();
          setSessionId(result.sessionId);
          localStorage.setItem("fingenieSessionId", result.sessionId);
          localStorage.setItem("hasUploadedCSV", "true");
          setIsChatActive(true);

          // After setting session, send the message
          setTimeout(() => {
            if (inputMessage.trim() && !chatMutation.isPending) {
              chatMutation.mutate(inputMessage.trim());
              setInputMessage(""); // Clear input immediately when sending
            }
          }, 100);
          return;
        }
      } catch (error) {
        console.error("Failed to create demo session:", error);
      }
    }

    if (inputMessage.trim() && !chatMutation.isPending) {
      const messageToSend = inputMessage.trim();
      setInputMessage(""); // Clear input immediately when sending
      chatMutation.mutate(messageToSend);
    }
  }, [
    inputMessage,
    chatMutation,
    currentSessionId,
    toast,
    setSessionId,
    setIsChatActive,
  ]);

  const clearChatMutation = useMutation({
    mutationFn: async () => {
      if (!currentSessionId) {
        throw new Error("No active session ID available");
      }
      const response = await apiRequest(
        "DELETE",
        `/api/chat/${currentSessionId}`
      );
      return response.json();
    },
    onSuccess: () => {
      // Clear local state and localStorage
      setInputMessage("");
      setIsTyping(false);
      setLocalMessages([]);

      // Clear localStorage chat history
      if (currentSessionId) {
        localStorage.removeItem(`chatHistory:${currentSessionId}`);
      }

      // Invalidate and refetch chat data to refresh UI
      queryClient.invalidateQueries({
        queryKey: ["/api/chat", currentSessionId],
      });

      toast({
        title: "Chat cleared",
        description: "Your conversation has been cleared successfully.",
      });
    },
    onError: (error) => {
      console.error("Clear chat error:", error);
      toast({
        title: "Clear chat failed",
        description:
          error instanceof Error
            ? error.message
            : "Failed to clear chat history. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleClearChat = useCallback(() => {
    if (!currentSessionId) {
      toast({
        title: "No session",
        description: "No active session to clear.",
        variant: "destructive",
      });
      return;
    }

    if (!clearChatMutation.isPending) {
      clearChatMutation.mutate();
    }
  }, [clearChatMutation, currentSessionId, toast]);

  const handleRegenerateResponse = useCallback(
    (messageId: string) => {
      if (!currentSessionId) {
        toast({
          title: "Session required",
          description: "Please upload your financial data first.",
          variant: "destructive",
        });
        return;
      }

      // Find the original message to regenerate
      const message = displayMessages?.find((msg) => msg.id === messageId);
      if (message) {
        chatMutation.mutate(message.message);
      }
    },
    [displayMessages, chatMutation, currentSessionId, toast]
  );

  // Enhanced quick actions with icons and descriptions
  const quickActions = [
    {
      icon: TrendingUp,
      text: "How can I optimize my budget?",
      description: "Get personalized budgeting advice",
    },
    {
      icon: PieChart,
      text: "Show my spending breakdown",
      description: "Analyze your expense patterns",
    },
    {
      icon: Target,
      text: "Should I consider investing?",
      description: "Explore investment opportunities",
    },
    {
      icon: Calculator,
      text: "Help me set financial goals",
      description: "Create achievable financial targets",
    },
  ];

  const handleQuickAction = useCallback(
    (action: string) => {
      if (!currentSessionId) {
        toast({
          title: "Session required",
          description:
            "Please upload your financial data first to start chatting.",
          variant: "destructive",
        });
        return;
      }

      if (!chatMutation.isPending) {
        setInputMessage(action);
        // Immediate execution without timeout
        chatMutation.mutate(action);
      }
    },
    [chatMutation, currentSessionId, toast]
  );

  // File upload functionality
  const handleUploadClick = useCallback(() => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  }, []);

  const handleFileSelect = useCallback(
    async (event: React.ChangeEvent<HTMLInputElement>) => {
      console.log("📤 Chat.tsx: handleFileSelect started");
      const file = event.target.files?.[0];
      if (!file) {
        console.log("📤 Chat.tsx: No file selected");
        return;
      }
      console.log("📤 Chat.tsx: File selected:", file.name, file.size, "bytes");

      if (!file.name.toLowerCase().endsWith(".csv")) {
        toast({
          title: "Invalid file type",
          description: "Please upload a CSV file.",
          variant: "destructive",
        });
        return;
      }

      if (file.size > 10 * 1024 * 1024) {
        // 10MB
        toast({
          title: "File too large",
          description: "Please upload a file smaller than 10MB.",
          variant: "destructive",
        });
        return;
      }

      console.log("📤 Chat.tsx: File validation passed, starting upload...");
      setIsUploading(true);
      try {
        const formData = new FormData();
        formData.append("file", file);

        // If we have an existing session ID, include it in the request
        const existingSessionId = localStorage.getItem("fingenieSessionId");
        if (existingSessionId) {
          formData.append("sessionId", existingSessionId);
        }

        console.log(
          "📤 Chat.tsx: FormData created, sending request to /api/upload..."
        );

        const response = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        console.log(
          "📤 Chat.tsx: Upload response received:",
          response.status,
          response.statusText
        );

        if (!response.ok) {
          let errorMessage = "Upload failed";
          try {
            const errorData = await response.json();
            errorMessage = errorData.error || errorMessage;
          } catch (e) {
            errorMessage = `HTTP ${response.status}: ${response.statusText}`;
          }
          throw new Error(errorMessage);
        }

        const result = await response.json();
        console.log("📤 Chat.tsx: Upload successful! Server response:", result);

        if (!result.sessionId) {
          console.error("❌ Chat.tsx: No sessionId in server response!");
          throw new Error("No session ID received from server");
        }

        console.log("📤 Chat.tsx: Setting sessionId to:", result.sessionId);
        console.log("📤 Chat.tsx: Current sessionId before update:", sessionId);

        // Persist upload success flag immediately to localStorage
        localStorage.setItem("hasUploadedCSV", "true");
        localStorage.setItem("fingenieSessionId", result.sessionId);
        console.log(
          "📤 Chat.tsx: hasUploadedCSV flag and sessionId set in localStorage"
        );

        // Set immediate chat active state to bypass race condition
        setIsChatActive(true);
        console.log(
          "📤 Chat.tsx: isChatActive set to true - chat should render immediately!"
        );

        // Set sessionId to activate chat interface with immediate updates - no timeout needed
        setSessionId(result.sessionId);

        console.log(
          "📤 Chat.tsx: setSessionId called. Context should update immediately."
        );

        // Clear old chat history from localStorage if there was a previous session
        const oldSessionId = currentSessionId;
        if (oldSessionId && oldSessionId !== result.sessionId) {
          localStorage.removeItem(`chatHistory:${oldSessionId}`);
        }

        // Clear old cache and refetch with new sessionId
        queryClient.removeQueries({ queryKey: ["/api/analysis"] });
        queryClient.removeQueries({ queryKey: ["/api/chat"] });

        // Force invalidation with the new sessionId
        queryClient.invalidateQueries({
          queryKey: ["/api/analysis", result.sessionId],
        });
        queryClient.invalidateQueries({
          queryKey: ["/api/chat", result.sessionId],
        });

        // Force refetch
        queryClient.fetchQuery({
          queryKey: ["/api/analysis", result.sessionId],
        });
        queryClient.fetchQuery({
          queryKey: ["/api/chat", result.sessionId],
        });

        toast({
          title: "Upload successful!",
          description: `Processed ${
            result.transactionsCount || 0
          } transactions. Your AI chat is now ready!`,
        });
      } catch (error) {
        console.error("❌ Chat.tsx: Upload error:", error);
        const errorMessage =
          error instanceof Error ? error.message : "Failed to process file";
        console.error("Full error details:", errorMessage);

        toast({
          title: "Upload failed",
          description: errorMessage.includes("fetch")
            ? "Network error. Please check your connection and try again."
            : errorMessage,
          variant: "destructive",
        });
      } finally {
        console.log(
          "📤 Chat.tsx: Upload process completed, setting isUploading to false"
        );
        setIsUploading(false);
        // Reset the file input
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
      }
    },
    [setSessionId, queryClient, toast, sessionId]
  );

  // Auto-scroll effect
  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  // Check both sessionId and hasUploadedCSV flag to determine if we should show upload screen
  const hasUploadedCSV = localStorage.getItem("hasUploadedCSV") === "true";
  const shouldShowUploadScreen = !currentSessionId || !hasUploadedCSV;
  console.log(
    "🔎 Chat.tsx: shouldShowUploadScreen:",
    shouldShowUploadScreen,
    "(based on currentSessionId:",
    currentSessionId,
    "hasUploadedCSV:",
    hasUploadedCSV,
    "and isChatActive:",
    isChatActive,
    ")"
  );

  if (shouldShowUploadScreen) {
    return (
      <div
        className="min-h-screen bg-black relative overflow-hidden"
        data-testid="upload-screen"
      >
        {/* Background Effects */}
        <div className="absolute inset-0 opacity-30">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,90,72,0.15),transparent_50%)]" />
          <div
            className="absolute inset-0 bg-[linear-gradient(0deg,transparent_24%,rgba(255,90,72,0.05)_25%,rgba(255,90,72,0.05)_26%,transparent_27%,transparent_74%,rgba(255,90,72,0.05)_75%,rgba(255,90,72,0.05)_76%,transparent_77%,transparent)]"
            style={{ backgroundSize: "100px 100px" }}
          />
        </div>

        {/* Main Container */}
        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 min-h-screen flex flex-col justify-center">
          {/* Hero Section */}
          <motion.section
            ref={emptyStateAnim.ref}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            variants={emptyStateAnim.variants}
            className="text-center mb-16"
          >
            <div className="relative">
              {/* <motion.div
                animate={{
                  scale: [1, 1.05, 1],
                  rotate: [0, 1, -1, 0],
                }}
                transition={{
                  duration: 6,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="w-24 h-24 bg-gradient-to-br from-[#FF5A48] via-[#FF7A5A] to-[#FF5A48] rounded-full flex items-center justify-center mx-auto mb-8 shadow-[0_0_50px_rgba(255,90,72,0.3)]"
              >
                <Sparkles className="w-12 h-12 text-white" />
              </motion.div> */}
              {/* className="mt-20 text-4xl md:text-6xl font-outlet font-normal mb-6 bg-gradient-to-r from-white via-[#FF5A48] to-white bg-clip-text text-transparent" */}

              <motion.h1
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.8 }}
                className="mt-20 text-4xl md:text-6xl font-outlet font-normal mb-6 text-white"
              >
                <span className="text-[#FF5A48]">AskFin</span> is Currently
                <br />
                <span className="text-white">Unavailable</span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, duration: 0.8 }}
                className="text-xl text-zinc-400 max-w-2xl mx-auto leading-relaxed"
              >
                Your AI financial advisor is waiting to be activated. Upload
                your financial data to unlock intelligent insights and
                personalized guidance.
              </motion.p>
            </div>
          </motion.section>

          {/* Upload Prompt Section */}
          <motion.section
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.8 }}
            className="mb-16"
          >
            <div className="max-w-2xl mx-auto">
              <Card className="relative bg-zinc-900/40 backdrop-blur-xl border border-zinc-800/50 overflow-hidden">
                <CardContent className="p-8">
                  <div className="text-center space-y-6">
                    <div className="flex items-center justify-center space-x-2 text-zinc-400 mb-6">
                      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-zinc-700 to-transparent" />
                      <Upload className="w-5 h-5 text-[#FF5A48]" />
                      <span className="text-sm font-medium">
                        UPLOAD REQUIRED
                      </span>
                      <Upload className="w-5 h-5 text-[#FF5A48]" />
                      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-zinc-700 to-transparent" />
                    </div>

                    <motion.div
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <Button
                        onClick={handleUploadClick}
                        disabled={isUploading}
                        data-testid="upload-data-button"
                        className="bg-[#FF5A48] hover:bg-[#FF5A48]/90 text-white px-12 py-4 text-lg font-normal rounded-sm h-13"
                      >
                        {/* <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" /> */}
                        <div className="absolute hover:bg-white/20 inset-0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
                        {isUploading ? (
                          <>
                            <Loader2 className="w-5 h-5 mr-3 animate-spin" />
                            Processing Your Data...
                          </>
                        ) : (
                          <>
                            <Upload className="w-5 h-5 mr-3" />
                            Upload Financial Data
                          </>
                        )}
                      </Button>
                    </motion.div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-zinc-400">
                      <div className="flex items-center justify-center space-x-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full" />
                        <span>CSV Files Only</span>
                      </div>
                      <div className="flex items-center justify-center space-x-2">
                        <div className="w-2 h-2 bg-blue-500 rounded-full" />
                        <span>Max 10MB</span>
                      </div>
                      <div className="flex items-center justify-center space-x-2">
                        <div className="w-2 h-2 bg-purple-500 rounded-full" />
                        <span>Bank Statements</span>
                      </div>
                    </div>

                    {/* transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }} */}
                    {/* Drag & Drop Visual Indicator */}
                    <motion.div
                      animate={{ y: [0, -8, 0] }}
                      className="mt-6 p-4 border-2 border-dashed border-zinc-700/50 rounded-xl bg-zinc-800/20"
                    >
                      <p className="text-zinc-500 text-sm">
                        Drag & drop your CSV file here or click the button above
                      </p>
                    </motion.div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </motion.section>

          {/* Feature Preview Section */}
          <motion.section
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9, duration: 0.8 }}
            className="mb-16"
          >
            <div className="text-center mb-12">
              <motion.h3
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.0, duration: 0.6 }}
                className="text-2xl md:text-3xl font-outlet text-white mb-4"
              >
                What You'll Unlock
              </motion.h3>
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.1, duration: 0.6 }}
                className="text-zinc-400 text-lg"
              >
                Once activated, your AI advisor will provide these powerful
                insights
              </motion.p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  icon: Zap,
                  title: "Instant Financial Answers",
                  description:
                    "Get immediate responses to your financial questions",
                  delay: 1.2,
                },
                {
                  icon: TrendingUp,
                  title: "Smart Spending Insights",
                  description:
                    "Discover patterns and optimize your spending habits",
                  delay: 1.3,
                },
                {
                  icon: Target,
                  title: "Personalized Financial Guidance",
                  description:
                    "Receive tailored advice based on your unique situation",
                  delay: 1.4,
                },
                {
                  icon: PieChart,
                  title: "Real-time Budget Analysis",
                  description:
                    "Track and analyze your budget with intelligent recommendations",
                  delay: 1.5,
                },
              ].map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: feature.delay, duration: 0.6 }}
                >
                  <Card className="h-full bg-zinc-900/30 backdrop-blur border border-zinc-800/30 hover:border-[#FF5A48]/30 transition-all duration-300 group cursor-pointer overflow-hidden">
                    <CardContent className="p-6 text-center space-y-4">
                      <motion.div
                        whileHover={{ scale: 1.1, rotate: 5 }}
                        className="w-12 h-12 bg-gradient-to-br from-[#FF5A48]/20 to-[#FF7A5A]/20 rounded-lg flex items-center justify-center mx-auto group-hover:shadow-[0_0_20px_rgba(255,90,72,0.3)] transition-all duration-300"
                      >
                        <feature.icon className="w-6 h-6 text-[#FF5A48]" />
                      </motion.div>
                      <h4 className="font-outlet text-white group-hover:text-[#FF5A48] transition-colors">
                        {feature.title}
                      </h4>
                      <p className="text-sm text-zinc-400 leading-relaxed">
                        {feature.description}
                      </p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.section>

          {/* AI Placeholder Section */}
          <motion.section
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.6, duration: 0.8 }}
            className="mb-16"
          >
            <div className="max-w-md mx-auto text-center">
              <Card className="bg-zinc-900/40 backdrop-blur-xl border border-zinc-800/50 relative overflow-hidden">
                <CardContent className="p-8">
                  <motion.div
                    animate={{
                      scale: [1, 1.1, 1],
                      opacity: [0.7, 1, 0.7],
                    }}
                    transition={{
                      duration: 3,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className="relative"
                  >
                    {/* <div className="w-20 h-20 bg-gradient-to-br from-zinc-800 to-zinc-700 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner"> */}
                    <div className="w-20 h-20 bg-gradient-to-br from-zinc-800 to-zinc-700 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                      <motion.div
                        animate={{ rotate: [0, 360] }}
                        transition={{
                          duration: 20,
                          repeat: Infinity,
                          ease: "linear",
                        }}
                        className="w-16 h-16 border-2 border-dashed border-zinc-600 rounded-full flex items-center justify-center"
                      >
                        <Calculator className="w-8 h-8 text-zinc-500" />
                      </motion.div>
                    </div>

                    <motion.div
                      animate={{ opacity: [0.5, 1, 0.5] }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                      className="absolute inset-0 rounded-full bg-[#FF5A48]/10 blur-xl"
                    />
                  </motion.div>

                  <h4 className="text-lg font-semibold text-zinc-300 mb-2">
                    AI Assistant Waiting
                  </h4>
                  <p className="text-sm text-zinc-500">
                    Your intelligent financial advisor is ready to activate once
                    you upload your data
                  </p>
                </CardContent>
              </Card>
            </div>
          </motion.section>

          {/* Call-to-Action Footer */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.8, duration: 0.8 }}
            className="text-center"
          >
            <div className="max-w-2xl mx-auto">
              <motion.h4
                className="text-2xl font-outlet text-white mb-4"
                animate={{ opacity: [0.8, 1, 0.8] }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                Ready to Get Started?
              </motion.h4>
              <p className="text-zinc-400 mb-6 leading-relaxed">
                Upload your bank statement now and unlock the power of AI-driven
                financial insights. Your data is processed securely and never
                shared.
              </p>

              <div className="flex items-center justify-center space-x-6 text-sm text-zinc-500">
                <div className="flex items-center space-x-2">
                  <Shield className="w-4 h-4 text-green-500" />
                  <span>Secure Processing</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Eye className="w-4 h-4 text-blue-500" />
                  <span>Privacy Protected</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Zap className="w-4 h-4 text-[#FF5A48]" />
                  <span>Instant Analysis</span>
                </div>
              </div>
            </div>
          </motion.section>
        </div>

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv"
          style={{ display: "none" }}
          onChange={handleFileSelect}
          data-testid="hidden-file-input"
        />

        {/* Footer Component */}
        <Footer />
      </div>
    );
  }

  // Debug check to ensure ChatHeader is included
  console.log("Current session ID:", currentSessionId);
  console.log("Chat header should be visible");
  console.log(
    "Chat History button should be visible - isSidebarOpen:",
    isSidebarOpen
  );
  console.log("Current conversation ID:", currentConversationId);

  return (
    <div className="min-h-screen bg-black">
      {/* Chat Sidebar */}
      <ChatSidebar
        isOpen={isSidebarOpen}
        onToggle={() => setIsSidebarOpen(!isSidebarOpen)}
        onSelectConversation={handleSelectConversation}
        onCreateNewChat={handleStartNewChat}
        onDiscover={handleDiscover}
        onLabs={handleLabs}
        onClearChat={handleClearChat}
        currentConversationId={currentConversationId || undefined}
        newConversation={newConversation}
        isLoading={chatMutation.isPending || isUploading}
        hasActiveSession={!!currentConversationId}
        conversationTitle={conversationMetadata.title}
        conversationMetadata={{
          createdAt: conversationMetadata.createdAt,
          lastMessageAt: conversationMetadata.lastMessageAt || undefined,
          totalMessages: conversationMetadata.totalMessages,
        }}
      />

      {/* Main Chat Area - Positioned below navbar */}
      <div
        className={`transition-all duration-300 ${
          isSidebarOpen ? "ml-80" : "ml-0"
        }`}
      >
        <div className="h-screen flex flex-col overflow-hidden pt-16">
          <div
            ref={chatContainerRef}
            className="flex-1 overflow-y-auto bg-black relative"
            data-testid="chat-container"
          >
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-5">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,90,72,0.1),transparent_50%)]" />
              <div
                className="absolute inset-0 bg-[linear-gradient(0deg,transparent_24%,rgba(255,90,72,0.03)_25%,rgba(255,90,72,0.03)_26%,transparent_27%,transparent_74%,rgba(255,90,72,0.03)_75%,rgba(255,90,72,0.03)_76%,transparent_77%,transparent)]"
                style={{ backgroundSize: "50px 50px" }}
              />
            </div>

            <div className="relative z-10 px-4 sm:px-6 lg:px-8 py-8 space-y-6 max-w-6xl mx-auto">
              {/* Welcome Message - Only show when no existing messages */}
              {(!displayMessages || displayMessages.length === 0) && (
                <motion.div
                  ref={welcomeMessageAnim.ref}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.3 }}
                  variants={welcomeMessageAnim.variants}
                  className="bg-black"
                >
                  <MessageBubble
                    isUser={false}
                    message="Hello! I'm your AI financial advisor. I've analyzed your bank statement and I'm ready to help you make smarter financial decisions. What would you like to know?"
                    messageId="welcome"
                    timestamp={new Date()}
                    isNewMessage={false} // Welcome message should show immediately
                  />
                </motion.div>
              )}

              {/* Loading State */}
              {isLoading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-6"
                >
                  <div className="flex justify-start">
                    <Skeleton className="h-20 w-3/4 bg-zinc-800/50 rounded-2xl" />
                  </div>
                  <div className="flex justify-end">
                    <Skeleton className="h-16 w-1/2 bg-zinc-800/50 rounded-2xl" />
                  </div>
                </motion.div>
              )}

              {/* Chat Messages - Enhanced with scroll animations */}
              <motion.div
                ref={messagesStagger.container.ref}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.1 }}
                variants={messagesStagger.container.variants}
                className="bg-black"
              >
                <AnimatePresence>
                  {displayMessages?.map((msg) => (
                    <motion.div
                      key={msg.id}
                      variants={messagesStagger.item.variants}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.3, delay: 0 }}
                      className="space-y-6"
                    >
                      <MessageBubble
                        isUser={true}
                        message={msg.message}
                        messageId={`${msg.id}-user`}
                        timestamp={new Date(msg.createdAt)}
                        isNewMessage={false} // User messages always show immediately
                      />
                      {msg.response && (
                        <MessageBubble
                          isUser={false}
                          message={msg.response}
                          messageId={`${msg.id}-ai`}
                          timestamp={new Date(msg.createdAt)}
                          onRegenerate={() => handleRegenerateResponse(msg.id)}
                          isNewMessage={newMessageIds.has(msg.id)} // Only new AI messages get typing animation
                          key={`${msg.id}-ai-response`} /* Adding a key to ensure React re-renders */
                        />
                      )}
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>

              {/* Pending User Message - Shows immediately when user sends */}
              {pendingUserMessage && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <MessageBubble
                    isUser={true}
                    message={pendingUserMessage}
                    messageId="pending-user"
                    isNewMessage={false} // User messages always show immediately
                  />
                </motion.div>
              )}

              {/* Typing Indicator */}
              <TypingIndicator isVisible={isTyping || chatMutation.isPending} />

              {/* Enhanced Quick Actions - Only show when no messages and session is active */}
              {currentSessionId &&
                (!displayMessages || displayMessages.length === 0) &&
                !chatMutation.isPending &&
                !clearChatMutation.isPending && (
                  <motion.div
                    ref={quickActionsStagger.container.ref}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.3 }}
                    variants={quickActionsStagger.container.variants}
                    className="bg-zinc-900/30 backdrop-blur border border-zinc-800/50 rounded-2xl p-6 mx-4 mb-6"
                  >
                    <motion.h3
                      variants={quickActionsStagger.item.variants}
                      className="text-sm font-medium text-zinc-400 mb-4 text-center"
                    >
                      Quick Start - Try asking:
                    </motion.h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {quickActions.map((action, index) => (
                        <motion.div
                          key={index}
                          variants={quickActionsStagger.item.variants}
                        >
                          <Button
                            onClick={() => handleQuickAction(action.text)}
                            disabled={!currentSessionId}
                            variant="ghost"
                            className="w-full h-auto p-4 text-left bg-zinc-800/30 hover:bg-zinc-700/50 border border-zinc-700/30 hover:border-[#FF5A48]/50 rounded-xl transition-all duration-300 group disabled:opacity-50 disabled:cursor-not-allowed"
                            data-testid={`quick-action-${index}`}
                          >
                            <div className="flex items-start space-x-3">
                              <div className="w-8 h-8 bg-[#FF5A48]/20 rounded-lg flex items-center justify-center group-hover:bg-[#FF5A48]/30 transition-colors">
                                <action.icon className="w-4 h-4 text-[#FF5A48]" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-white group-hover:text-[#FF5A48] transition-colors">
                                  {action.text}
                                </p>
                                <p className="text-xs text-zinc-500 mt-1">
                                  {action.description}
                                </p>
                              </div>
                            </div>
                          </Button>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                )}

              {/* Scroll anchor */}
              <div ref={messagesEndRef} />
            </div>
          </div>

          {/* Scroll to Bottom Button - Positioned above chat input */}
          <AnimatePresence>
            {!isAtBottom && displayMessages && displayMessages.length > 0 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.8, y: 20 }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
                className={`absolute z-[999999] ${isSidebarOpen ? 'left-[calc(50%+160px)]' : 'left-1/2'} transform -translate-x-1/2 ${selectedChatMode ? 'bottom-32' : 'bottom-24'}`}
              >
                 <button
                   onClick={scrollToBottom}
                   className="mb-[18px] h-10 w-10 rounded-full border border-zinc-700 bg-zinc-800 hover:bg-zinc-700 shadow-lg backdrop-blur-sm transition-all duration-300 group flex items-center justify-center text-white"
                   data-testid="scroll-to-bottom"
                 >
                   <ArrowDown className="h-5 w-5 text-white group-hover:scale-110 transition-transform" />
                 </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Chat Input - Sticky at bottom like ChatGPT */}
          <div className="shrink-0 sticky bottom-0 bg-black/95 backdrop-blur-sm z-50">
            <EnhancedChatInput
              ref={inputRef}
              value={inputMessage}
              onChange={setInputMessage}
              onSubmit={handleSendMessage}
              isLoading={chatMutation.isPending}
              disabled={false}
              helperText="Please upload your financial data first to start chatting"
              selectedMode={selectedChatMode}
              onModeChange={setSelectedChatMode}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
