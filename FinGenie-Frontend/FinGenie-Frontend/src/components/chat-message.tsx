import MessageBubble from "./chat/MessageBubble";

interface ChatMessageProps {
  isUser: boolean;
  message: string;
  isLoading?: boolean;
  messageId?: string;
  timestamp?: Date;
  onRegenerate?: () => void;
}

export default function ChatMessage({ 
  isUser, 
  message, 
  isLoading = false,
  messageId,
  timestamp,
  onRegenerate
}: ChatMessageProps) {
  return (
    <MessageBubble
      isUser={isUser}
      message={message}
      isLoading={isLoading}
      messageId={messageId}
      timestamp={timestamp}
      onRegenerate={onRegenerate}
    />
  );
}
