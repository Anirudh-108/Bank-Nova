/**
 * Chat History Sidebar Component
 * Displays past conversations with search and navigation
 */
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MessageSquare, 
  Pin, 
  X,
  Plus,
  Clock,
  Check,
  RefreshCw,
  Loader2
} from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Card, CardContent } from '../ui/card';
import { useToast } from '../../hooks/use-toast';
import { authenticatedApiRequest } from '../../lib/queryClient';
import ConversationMenu from './ConversationMenu';

interface Conversation {
  id: string;
  title: string;
  createdAt: string;
  lastMessageAt?: string;
  totalMessages: number;
  isPinned: boolean;
  isActive: boolean;
}

interface ChatHistoryProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectConversation: (conversationId: string) => void;
  onCreateNewChat: () => void;
  currentConversationId?: string;
  newConversation?: Conversation | null;
  isEmbedded?: boolean;
  searchQuery?: string;
}

export default function ChatHistory({
  isOpen,
  onClose,
  onSelectConversation,
  onCreateNewChat,
  currentConversationId,
  newConversation,
  isEmbedded = false,
  searchQuery = ""
}: ChatHistoryProps) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [filteredConversations, setFilteredConversations] = useState<Conversation[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [newlyCreatedId, setNewlyCreatedId] = useState<string | null>(null);
  const [loadingConversationId, setLoadingConversationId] = useState<string | null>(null);
  const renameInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  // Check authentication status and load conversations on mount
  useEffect(() => {
    if (isOpen) {
      const token = localStorage.getItem('authToken');
      setIsAuthenticated(!!token);
      
      if (token) {
        loadConversations();
      } else {
        setConversations([]);
        setIsLoading(false);
      }
    }
  }, [isOpen]);

  // Filter conversations based on search query
  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredConversations(conversations);
    } else {
      const filtered = conversations.filter(conv =>
        conv.title.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredConversations(filtered);
    }
  }, [searchQuery, conversations]);

  // Handle new conversation updates
  useEffect(() => {
    if (newConversation) {
      setConversations(prev => {
        // Check if conversation already exists to avoid duplicates
        const exists = prev.some(conv => conv.id === newConversation.id);
        if (!exists) {
          // Add new conversation at the top of the list
          const updated = [newConversation, ...prev];
          // Mark as newly created for highlighting
          setNewlyCreatedId(newConversation.id);
          // Clear highlight after 3 seconds
          setTimeout(() => setNewlyCreatedId(null), 3000);
          return updated;
        }
        return prev;
      });
    }
  }, [newConversation]);

  // Select text when rename input becomes active
  useEffect(() => {
    if (editingId && renameInputRef.current) {
      // Use setTimeout to ensure the input is rendered and focused
      setTimeout(() => {
        renameInputRef.current?.select();
      }, 0);
    }
  }, [editingId]);

  // Refresh conversations when currentConversationId changes to update active states
  useEffect(() => {
    if (currentConversationId && conversations.length > 0) {
      setConversations(prev => 
        prev.map(conv => ({
          ...conv,
          isActive: conv.id === currentConversationId
        }))
      );
    }
  }, [currentConversationId]);

  const handleConversationClick = async (conversationId: string) => {
    if (conversationId === currentConversationId) {
      // Already selected, no need to switch
      return;
    }
    
    setLoadingConversationId(conversationId);
    try {
      await onSelectConversation(conversationId);
    } finally {
      setLoadingConversationId(null);
    }
  };

  const loadConversations = async (retryCount = 0) => {
    setIsLoading(true);
    try {
      const response = await authenticatedApiRequest('GET', '/api/chat-enhanced/conversations');
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      
      // Sort conversations: active first, then pinned, then by last message time
      const sortedData = data.sort((a: Conversation, b: Conversation) => {
        // Active conversation first
        if (a.isActive && !b.isActive) return -1;
        if (!a.isActive && b.isActive) return 1;
        
        // Then pinned conversations
        if (a.isPinned && !b.isPinned) return -1;
        if (!a.isPinned && b.isPinned) return 1;
        
        // Finally by last message time
        const aTime = new Date(a.lastMessageAt || a.createdAt).getTime();
        const bTime = new Date(b.lastMessageAt || b.createdAt).getTime();
        return bTime - aTime;
      });
      
      setConversations(sortedData);
    } catch (error) {
      
      // Retry logic for network errors
      if (retryCount < 2 && error instanceof Error && 
          (error.message.includes('Failed to fetch') || error.message.includes('NetworkError'))) {
        setTimeout(() => {
          loadConversations(retryCount + 1);
        }, 1000);
        return;
      }
      
      // Check if it's an authentication error
      if (error instanceof Error && error.message.includes('No authentication token found')) {
        toast({
          title: "Authentication Required",
          description: "Please sign in to view your chat history",
          variant: "destructive",
        });
        // Don't show conversations if user is not authenticated
        setConversations([]);
      } else if (error instanceof Error && error.message.includes('HTTP 401')) {
        toast({
          title: "Session Expired",
          description: "Please sign in again to view your chat history",
          variant: "destructive",
        });
        setConversations([]);
      } else if (error instanceof Error && error.message.includes('Failed to fetch')) {
        toast({
          title: "Connection Error",
          description: "Unable to connect to the server. Please check your internet connection.",
          variant: "destructive",
        });
        setConversations([]);
      } else {
        toast({
          title: "Error",
          description: "Failed to load chat history. Please try again.",
          variant: "destructive",
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handlePinToggle = async (conversationId: string, _isPinned: boolean) => {
    try {
      await authenticatedApiRequest('PUT', `/api/chat-enhanced/conversation/${conversationId}/pin`);
      
      setConversations(prev => 
        prev.map(conv => 
          conv.id === conversationId 
            ? { ...conv, isPinned: !conv.isPinned }
            : conv
        )
      );
    } catch (error) {
      console.error('Failed to toggle pin:', error);
      throw error; // Re-throw to let the menu handle the error
    }
  };

  const handleDeleteConversation = async (conversationId: string) => {
    try {
      await authenticatedApiRequest('DELETE', `/api/chat-enhanced/conversation/${conversationId}`);
      
      setConversations(prev => prev.filter(conv => conv.id !== conversationId));

      // If we deleted the current conversation, create a new one
      if (conversationId === currentConversationId) {
        onCreateNewChat();
      }
    } catch (error) {
      console.error('Failed to delete conversation:', error);
      throw error; // Re-throw to let the menu handle the error
    }
  };

  const handleRenameConversation = async (conversationId: string, newTitle: string) => {
    try {
      await authenticatedApiRequest('PUT', `/api/chat-enhanced/conversation/${conversationId}/title`, {
        title: newTitle
      });
      
      setConversations(prev => 
        prev.map(conv => 
          conv.id === conversationId 
            ? { ...conv, title: newTitle }
            : conv
        )
      );
    } catch (error) {
      console.error('Failed to update title:', error);
      throw error; // Re-throw to let the menu handle the error
    }
  };

  const handleStartRename = (conversationId: string) => {
    const conversation = conversations.find(conv => conv.id === conversationId);
    if (conversation) {
      setEditingId(conversationId);
      setEditTitle(conversation.title);
    }
  };

  const handleConfirmRename = async () => {
    if (!editingId || !editTitle.trim()) return;

    try {
      await handleRenameConversation(editingId, editTitle.trim());
      setEditingId(null);
      setEditTitle('');
      toast({
        title: "Renamed",
        description: "Conversation title updated successfully",
      });
    } catch (error) {
      console.error('Failed to rename conversation:', error);
      toast({
        title: "Error",
        description: "Failed to rename conversation",
        variant: "destructive",
      });
    }
  };

  const handleCancelRename = () => {
    setEditingId(null);
    setEditTitle('');
  };

  const handleShareConversation = async (conversationId: string) => {
    try {
      // Generate a shareable link
      const shareUrl = `${window.location.origin}/chat?conversation=${conversationId}`;
      
      // Copy to clipboard
      await navigator.clipboard.writeText(shareUrl);
      
      console.log('Share URL:', shareUrl);
    } catch (error) {
      console.error('Failed to share conversation:', error);
      throw error; // Re-throw to let the menu handle the error
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);
    
    if (diffInHours < 24) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (diffInHours < 24 * 7) {
      return date.toLocaleDateString([], { weekday: 'short' });
    } else {
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
  };

  const sortedConversations = [...filteredConversations].sort((a, b) => {
    // Pinned conversations first
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;
    
    // Then by last message time
    const aTime = new Date(a.lastMessageAt || a.createdAt).getTime();
    const bTime = new Date(b.lastMessageAt || b.createdAt).getTime();
    return bTime - aTime;
  });

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ x: -300, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: -300, opacity: 0 }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
          className={`${isEmbedded ? 'relative h-full' : 'fixed left-0 top-0 h-full w-80 bg-black border-r border-zinc-800/50 z-50'} flex flex-col`}
        >
          {/* Header */}
          {!isEmbedded && (
            <div className="p-4 border-b border-zinc-800/50">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-normal text-white">Chat History</h2>
                <div className="flex items-center space-x-2">
                  <Button
                    onClick={() => loadConversations()}
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0 text-zinc-400 hover:text-white hover:bg-inherit"
                    aria-label="Refresh chat history"
                    disabled={isLoading}
                  >
                    <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={onClose}
                    className="h-8 w-8 p-0 text-zinc-400 hover:text-white hover:bg-inherit"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* New Chat Button */}
          {!isEmbedded && (
            <div className="p-4 border-b border-zinc-800/50">
              <Button
                onClick={onCreateNewChat}
                className="w-full bg-black text-[#FF5A48]/90 hover:text-white hover:bg-zinc-800/50 border border-zinc-700 border-[#FF5A48]/50 transition-all duration-300"
                size="sm"
              >
                <Plus className="h-4 w-4" />
                Start New Chat
              </Button>
            </div>
          )}

          {/* Conversations List */}
          <div className="flex-1 overflow-y-auto p-4">
            {isLoading ? (
              <div className="space-y-3">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="h-16 bg-zinc-800/50 animate-pulse rounded-lg" />
                ))}
              </div>
            ) : sortedConversations.length === 0 ? (
              <div className="text-center text-zinc-400 py-8">
                <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50 text-zinc-400" />
                <p className="text-sm text-zinc-400">
                  {!isAuthenticated 
                    ? 'Please sign in to view your chat history'
                    : searchQuery 
                      ? 'No conversations found' 
                      : 'No conversations yet'
                  }
                </p>
                {!searchQuery && isAuthenticated && (
                  <p className="text-xs mt-1 text-zinc-500">Start a new chat to begin</p>
                )}
              </div>
            ) : (
              <div className="space-y-2">
                {sortedConversations.map((conversation) => (
                  <motion.div
                    key={conversation.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className="relative"
                  >
                    <Card
                      className={`group cursor-pointer transition-all duration-200 hover:shadow-md bg-zinc-900/50 border-zinc-800/50 ${
                        conversation.id === currentConversationId
                          ? 'ring-2 ring-[#FF5A48] bg-[#FF5A48]/10'
                          : conversation.isActive
                          ? 'ring-1 ring-[#FF5A48]/50 bg-[#FF5A48]/5'
                          : newlyCreatedId === conversation.id
                          ? 'ring-2 ring-green-500 bg-green-500/10 animate-pulse'
                          : 'hover:bg-zinc-800/50'
                      } ${loadingConversationId === conversation.id ? 'opacity-75' : ''}`}
                      onClick={() => handleConversationClick(conversation.id)}
                    >
                      <CardContent className="p-3">
                        <div className="flex items-start justify-between">
                          <div className="flex-1 min-w-0">
                            {editingId === conversation.id ? (
                              <div className="flex items-center space-x-2">
                                <Input
                                  ref={renameInputRef}
                                  value={editTitle}
                                  onChange={(e) => setEditTitle(e.target.value)}
                                  className="h-6 text-sm bg-zinc-800/50 border-zinc-700/50 text-white placeholder-zinc-400 flex-1"
                                  placeholder="Enter new title"
                                  autoFocus
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      handleConfirmRename();
                                    } else if (e.key === 'Escape') {
                                      handleCancelRename();
                                    }
                                  }}
                                />
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-6 w-6 p-0 text-green-400 hover:text-green-300 hover:bg-zinc-800/50"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleConfirmRename();
                                  }}
                                >
                                  <Check className="h-3 w-3" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-6 w-6 p-0 text-red-400 hover:text-red-300 hover:bg-zinc-800/50"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleCancelRename();
                                  }}
                                >
                                  <X className="h-3 w-3" />
                                </Button>
                              </div>
                            ) : (
                              <div className="flex items-center space-x-2">
                                <h3 className="font-medium text-sm truncate text-white">
                                  {conversation.title}
                                </h3>
                                {loadingConversationId === conversation.id && (
                                  <Loader2 className="h-3 w-3 text-[#FF5A48] animate-spin" />
                                )}
                                {conversation.id === currentConversationId && !loadingConversationId && (
                                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                                )}
                                {conversation.isPinned && (
                                  <Pin className="h-3 w-3 text-[#FF5A48]" />
                                )}
                              </div>
                            )}
                            
                            <div className="flex items-center space-x-2 mt-1 text-xs text-zinc-400">
                              <Clock className="h-3 w-3" />
                              <span>{formatDate(conversation.lastMessageAt || conversation.createdAt)}</span>
                              <span>•</span>
                              <span>{conversation.totalMessages} messages</span>
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-1 ml-2">
                            <ConversationMenu
                              conversationId={conversation.id}
                              currentTitle={conversation.title}
                              isPinned={conversation.isPinned}
                              onRename={handleRenameConversation}
                              onPinToggle={handlePinToggle}
                              onDelete={handleDeleteConversation}
                              onShare={handleShareConversation}
                              onStartRename={handleStartRename}
                            />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

