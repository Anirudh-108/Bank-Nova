/**
 * Chat & AI API Service
 * Handles all chat and AI-related API calls
 */

import axiosInstance from '../axiosInstance';
import { API_ENDPOINTS } from '../endpoints';

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp?: string;
}

export interface ChatMessageRequest {
  message: string;
  conversationId?: string;
  sessionId?: string;
  context?: any;
}

export interface ChatMessageResponse {
  reply: string;
  conversationId: string;
  timestamp: string;
}

export interface Conversation {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messageCount: number;
}

export interface ConversationDetails extends Conversation {
  messages: ChatMessage[];
}

/**
 * Send a chat message to the AI
 */
export const sendChatMessage = async (
  request: ChatMessageRequest
): Promise<ChatMessageResponse> => {
  const response = await axiosInstance.post<ChatMessageResponse>(
    API_ENDPOINTS.CHAT.MESSAGE,
    request
  );
  return response.data;
};

/**
 * Get all user conversations
 */
export const getConversations = async (): Promise<Conversation[]> => {
  const response = await axiosInstance.get<{ conversations: Conversation[] }>(
    API_ENDPOINTS.CHAT.CONVERSATIONS
  );
  return response.data.conversations;
};

/**
 * Get specific conversation details with messages
 */
export const getConversation = async (
  conversationId: string
): Promise<ConversationDetails> => {
  const response = await axiosInstance.get<ConversationDetails>(
    API_ENDPOINTS.CHAT.CONVERSATION(conversationId)
  );
  return response.data;
};

/**
 * Delete a conversation
 */
export const deleteConversation = async (conversationId: string): Promise<void> => {
  await axiosInstance.delete(API_ENDPOINTS.CHAT.DELETE_CONVERSATION(conversationId));
};

/**
 * Get chat history
 */
export const getChatHistory = async (options?: {
  limit?: number;
  offset?: number;
}): Promise<ChatMessage[]> => {
  const response = await axiosInstance.get<{ messages: ChatMessage[] }>(
    API_ENDPOINTS.CHAT.HISTORY,
    { params: options }
  );
  return response.data.messages;
};

