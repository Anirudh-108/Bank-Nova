import { useState, useCallback, useMemo, useEffect } from "react";
import { motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkBreaks from "remark-breaks";
import { Avatar, AvatarFallback } from "../ui/avatar";
import { Button } from "../ui/button";
import {
  User,
  Copy,
  RotateCcw,
  Check,
  Clock,
  Sparkles,
  ThumbsUp,
  ThumbsDown,
  Zap,
  Brain,
} from "lucide-react";
import { useToast } from "../../hooks/use-toast";
import { useReducedMotion } from "../../hooks/useReducedMotion";

// Use simple number type for timeouts instead of NodeJS.Timeout
// This makes it compatible with setTimeout/clearTimeout which use numbers

interface MessageBubbleProps {
  isUser: boolean;
  message: string;
  timestamp?: Date;
  onRegenerate?: () => void;
  isLoading?: boolean;
  messageId?: string;
  isNewMessage?: boolean; // Controls whether to show typing animation
}

export default function MessageBubble({
  isUser,
  message,
  timestamp,
  onRegenerate,
  isLoading = false,
  messageId,
  isNewMessage = true, // Default to true for backward compatibility
}: MessageBubbleProps) {
  const [copied, setCopied] = useState(false);
  const [showTimestamp, setShowTimestamp] = useState(false);
  // Add state for tracking thumbs up and down selection
  const [isThumbsUpSelected, setIsThumbsUpSelected] = useState(false);
  const [isThumbsDownSelected, setIsThumbsDownSelected] = useState(false);

  // Typing effect state for AI messages
  const [displayedText, setDisplayedText] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  // Track timeout IDs and cancellation for cleanup
  // Define timeout type to handle both number and NodeJS.Timeout
  const [timeoutIds, setTimeoutIds] = useState<any[]>([]); // Using any[] for compatibility
  const [isCancelled, setIsCancelled] = useState(false);
  const { toast } = useToast();
  const prefersReducedMotion = useReducedMotion();

  const messageDisplayId = messageId || "unknown";

  // Memoize animation props based on reduced motion preference
  const animationProps = useMemo(() => {
    if (prefersReducedMotion) {
      return {
        initial: { opacity: 1, x: 0 },
        animate: { opacity: 1, x: 0 },
        transition: { duration: 0 },
      };
    }
    return isUser
      ? {
          initial: { opacity: 0, x: 20 },
          animate: { opacity: 1, x: 0 },
          transition: { duration: 0.4, ease: "easeOut" },
        }
      : {
          initial: { opacity: 0, x: -20 },
          animate: { opacity: 1, x: 0 },
          transition: { duration: 0.4, ease: "easeOut" },
        };
  }, [prefersReducedMotion, isUser]);

  const handleCopy = useCallback(async () => {
    try {
      const textToCopy = isUser ? message : convertCurrencySymbols(message);
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      // toast({
      //   title: "Message copied!",
      //   description: "The message has been copied to your clipboard.",
      //   duration: 5000, 
      // });

      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast({
        title: "Copy failed",
        description: "Failed to copy message to clipboard.",
        variant: "destructive",
      });
    }
  }, [message, toast, isUser]);

  // Handle thumbs up toggle
  const handleThumbsUp = useCallback(() => {
    setIsThumbsUpSelected((prev) => !prev);
    if (isThumbsDownSelected) {
      setIsThumbsDownSelected(false); // Unselect thumbs down if it was selected
    }
    // Here you could add analytics or API calls to track user feedback
  }, [isThumbsDownSelected]);

  // Handle thumbs down toggle
  const handleThumbsDown = useCallback(() => {
    setIsThumbsDownSelected((prev) => !prev);
    if (isThumbsUpSelected) {
      setIsThumbsUpSelected(false); // Unselect thumbs up if it was selected
    }
    // Here you could add analytics or API calls to track user feedback
  }, [isThumbsUpSelected]);

  const formatTimestamp = (date: Date) => {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  // Function to convert dollar symbols to rupee symbols
  const convertCurrencySymbols = (text: string) => {
    // Replace $ with ₹ in various contexts
    return text
      .replace(/\$(\d+(?:\.\d{2})?)/g, '₹$1') // $100 -> ₹100
      .replace(/\$(\d+(?:,\d{3})*(?:\.\d{2})?)/g, '₹$1') // $1,000 -> ₹1,000
      .replace(/\$\s*(\d+(?:\.\d{2})?)/g, '₹$1') // $ 100 -> ₹100
      .replace(/\$\s*(\d+(?:,\d{3})*(?:\.\d{2})?)/g, '₹$1') // $ 1,000 -> ₹1,000
      .replace(/\$(\d+(?:\.\d{2})?)\s*(?:USD|usd|dollars?|Dollars?)/g, '₹$1') // $100 USD -> ₹100
      .replace(/\$(\d+(?:,\d{3})*(?:\.\d{2})?)\s*(?:USD|usd|dollars?|Dollars?)/g, '₹$1') // $1,000 USD -> ₹1,000
      .replace(/\$\s*(\d+(?:\.\d{2})?)\s*(?:USD|usd|dollars?|Dollars?)/g, '₹$1') // $ 100 USD -> ₹100
      .replace(/\$\s*(\d+(?:,\d{3})*(?:\.\d{2})?)\s*(?:USD|usd|dollars?|Dollars?)/g, '₹$1'); // $ 1,000 USD -> ₹1,000
  };

  // Typing effect for AI messages with proper cleanup
  useEffect(() => {
    // Clear previous timeouts and reset cancellation flag
    timeoutIds.forEach((id) => clearTimeout(id));
    setTimeoutIds([]);
    setIsCancelled(false);

    if (!isUser && !isLoading && message) {
      console.log(
        `📝 MessageBubble: Rendering AI message for ${messageDisplayId}:`,
        message.substring(0, 50) + (message.length > 50 ? "..." : "")
      );

      // If user prefers reduced motion, we have very long messages, or this is not a new message, show full message immediately
      if (prefersReducedMotion || message.length > 5000 || !isNewMessage) {
        setDisplayedText(message);
        setIsTyping(false);
        return;
      }

      setDisplayedText("");
      setIsTyping(true);

      // Calculate adaptive pacing for long messages
      const messageLength = message.length;
      const maxTypingTime = 3000; // 3 seconds max (even faster)
      const minDelay = 5; // minimum delay between characters (faster)
      const maxDelay = 20; // maximum delay for readability (faster)

      let delay = 10; // default 10ms (faster than before)
      let stepSize = 1; // characters to type per step

      // For messages over 1000 characters, use adaptive pacing
      if (messageLength > 1000) {
        // Calculate delay to cap at maxTypingTime
        delay = Math.max(
          minDelay,
          Math.min(maxDelay, maxTypingTime / messageLength)
        );

        // If delay is too small, increase step size instead
        if (delay <= minDelay) {
          stepSize = Math.ceil(messageLength / (maxTypingTime / minDelay));
          delay = minDelay;
        }
      }

      let currentIndex = 0;
      const newTimeoutIds: any[] = [];

      const typeText = () => {
        // Check if typing was cancelled
        if (isCancelled) {
          setIsTyping(false);
          setDisplayedText(message); // Always show full message if cancelled
          return;
        }

        if (currentIndex < messageLength) {
          const nextIndex = Math.min(currentIndex + stepSize, messageLength);
          setDisplayedText(message.slice(0, nextIndex));
          currentIndex = nextIndex;

          const timeoutId = setTimeout(typeText, delay);
          newTimeoutIds.push(timeoutId);
          setTimeoutIds((prev) => [...prev, timeoutId]);
        } else {
          setIsTyping(false);
        }
      };

      // Small delay before starting to type
      const initialTimeoutId = setTimeout(typeText, 50); // Reduced initial delay
      newTimeoutIds.push(initialTimeoutId);
      setTimeoutIds([initialTimeoutId]);
    } else if (isUser) {
      // For user messages, show immediately
      setDisplayedText(message);
      setIsTyping(false);
    } else if (isLoading) {
      // Reset when loading
      setDisplayedText("");
      setIsTyping(true);
    }

    // Cleanup function
    return () => {
      setIsCancelled(true);
      timeoutIds.forEach((id) => clearTimeout(id));
      setTimeoutIds([]);
    };
  }, [message, isUser, isLoading, prefersReducedMotion, messageDisplayId, isNewMessage]);

  if (isUser) {
    return (
      <motion.div
        {...animationProps}
        className="flex justify-end group mb-6"
        data-testid={`message-user-${messageDisplayId}`}
      >
        <div className="flex items-end space-x-4 max-w-2xl">
          <div className="relative">
            <motion.div className="bg-zinc-900 text-white rounded-2xl rounded-br-md px-5 py-4 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent" />

              <p
                className="text-white relative z-10 font-medium leading-relaxed"
                data-testid={`text-user-content-${messageDisplayId}`}
              >
                {message}
              </p>
            </motion.div>

            {timestamp && showTimestamp && (
              <motion.div
                initial={
                  prefersReducedMotion
                    ? { opacity: 1, scale: 1 }
                    : { opacity: 0, scale: 0.8 }
                }
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
                className="absolute -bottom-8 right-0 text-xs text-zinc-400 bg-zinc-900/80 backdrop-blur px-3 py-1 rounded-full border border-zinc-700/50 flex items-center space-x-1"
                data-testid={`text-timestamp-${messageDisplayId}`}
              >
                <Clock className="w-3 h-3" aria-hidden="true" />
                <span>{formatTimestamp(timestamp)}</span>
              </motion.div>
            )}
          </div>

          <motion.div
            whileHover={
              prefersReducedMotion
                ? {}
                : { scale: 1.15, rotate: [0, -10, 10, 0] }
            }
            onHoverStart={() => setShowTimestamp(true)}
            onHoverEnd={() => setShowTimestamp(false)}
            onFocus={() => setShowTimestamp(true)}
            onBlur={() => setShowTimestamp(false)}
            tabIndex={0}
            role="button"
            aria-label={`Show timestamp for user message sent at ${
              timestamp ? formatTimestamp(timestamp) : "unknown time"
            }`}
            className="relative focus-visible timestamp-accessible"
            data-testid={`button-user-avatar-${messageDisplayId}`}
          >
            {!prefersReducedMotion && (
              <motion.div
                animate={{
                  boxShadow: [
                    "0 0 15px rgba(99, 102, 241, 0.2)",
                    "0 0 25px rgba(99, 102, 241, 0.4)",
                    "0 0 15px rgba(99, 102, 241, 0.2)",
                  ],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="absolute inset-0 rounded-full"
              />
            )}
            <Avatar className="w-9 h-9 bg-black relative z-10">
              <AvatarFallback className="bg-black">
                <User className="w-4 h-4 text-[#FF5A48]" aria-hidden="true" />
              </AvatarFallback>
            </Avatar>
          </motion.div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      {...animationProps}
      className="flex justify-start group mb-6"
      data-testid={`message-ai-${messageDisplayId}`}
    >
      <div className="flex items-start space-x-3 max-w-4xl">
        <motion.div
          whileHover={
            prefersReducedMotion ? {} : { scale: 1.1, rotate: [0, -5, 5, 0] }
          }
          onHoverStart={() => setShowTimestamp(true)}
          onHoverEnd={() => setShowTimestamp(false)}
          onFocus={() => setShowTimestamp(true)}
          onBlur={() => setShowTimestamp(false)}
          tabIndex={0}
          role="button"
          aria-label={`Show timestamp for AI message sent at ${
            timestamp ? formatTimestamp(timestamp) : "unknown time"
          }`}
          className="relative focus-visible timestamp-accessible"
          data-testid={`button-ai-avatar-${messageDisplayId}`}
        >
          {!prefersReducedMotion && (
            <motion.div
              animate={{
                boxShadow: [
                  "0 0 20px rgba(255, 90, 72, 0.3)",
                  "0 0 30px rgba(255, 90, 72, 0.5)",
                  "0 0 20px rgba(255, 90, 72, 0.3)",
                ],
              }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              className="absolute inset-0 rounded-full"
            />
          )}
          <Avatar className="w-10 h-10 bg-black relative z-10">
            <AvatarFallback className="bg-black">
              {!prefersReducedMotion ? (
                // <motion.div
                //   animate={{ rotate: 360 }}
                //   transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                // >
                //   <Brain className="w-5 h-5 text-white" aria-hidden="true" />
                // </motion.div>
                <div>
                  <Brain
                    className="w-5 h-5 text-[#FF5A48]"
                    aria-hidden="true"
                  />
                </div>
              ) : (
                <Brain className="w-5 h-5 text-[#FF5A48]" aria-hidden="true" />
              )}
            </AvatarFallback>
          </Avatar>
          {!prefersReducedMotion && (
            <motion.div
              className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-zinc-900 flex items-center justify-center"
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              aria-hidden="true"
            >
              {/* <Zap className="w-2 h-2 text-zinc-900" /> */}
            </motion.div>
          )}
        </motion.div>

        <div className="flex-1">
          <motion.div className="bg-zinc-900/70 backdrop-blur-xl border border-zinc-700/60 rounded-2xl rounded-tl-md px-6 py-4 shadow-2xl relative overflow-hidden">
            {/* Enhanced glassmorphism background */}
            <div className="absolute inset-0 bg-gradient-to-br from-zinc-800/20 via-zinc-900/40 to-zinc-950/60" />

            <div className="relative z-10">
              {isLoading ? (
                <div
                  className="flex items-center space-x-3 py-2"
                  data-testid={`loading-indicator-${messageDisplayId}`}
                >
                  <div
                    className="flex space-x-2"
                    role="status"
                    aria-label="FinGenie is thinking"
                  >
                    {!prefersReducedMotion ? (
                      <>
                        <motion.div
                          className="w-3 h-3 bg-gradient-to-r from-[#FF5A48] to-[#FF7A5A] rounded-full"
                          animate={{ scale: [1, 1.4, 1], opacity: [1, 0.5, 1] }}
                          transition={{
                            duration: 0.8,
                            repeat: Infinity,
                            delay: 0,
                          }}
                          aria-hidden="true"
                        />
                        <motion.div
                          className="w-3 h-3 bg-gradient-to-r from-[#FF5A48] to-[#FF7A5A] rounded-full"
                          animate={{ scale: [1, 1.4, 1], opacity: [1, 0.5, 1] }}
                          transition={{
                            duration: 0.8,
                            repeat: Infinity,
                            delay: 0.2,
                          }}
                          aria-hidden="true"
                        />
                        <motion.div
                          className="w-3 h-3 bg-gradient-to-r from-[#FF5A48] to-[#FF7A5A] rounded-full"
                          animate={{ scale: [1, 1.4, 1], opacity: [1, 0.5, 1] }}
                          transition={{
                            duration: 0.8,
                            repeat: Infinity,
                            delay: 0.4,
                          }}
                          aria-hidden="true"
                        />
                      </>
                    ) : (
                      <>
                        <div
                          className="w-3 h-3 bg-gradient-to-r from-[#FF5A48] to-[#FF7A5A] rounded-full"
                          aria-hidden="true"
                        />
                        <div
                          className="w-3 h-3 bg-gradient-to-r from-[#FF5A48] to-[#FF7A5A] rounded-full"
                          aria-hidden="true"
                        />
                        <div
                          className="w-3 h-3 bg-gradient-to-r from-[#FF5A48] to-[#FF7A5A] rounded-full"
                          aria-hidden="true"
                        />
                      </>
                    )}
                  </div>
                  <span className="text-zinc-300 font-medium">
                    FinGenie is thinking...
                  </span>
                </div>
              ) : (
                <motion.div
                  initial={
                    prefersReducedMotion
                      ? { opacity: 1, y: 0 }
                      : { opacity: 0, y: 10 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: prefersReducedMotion ? 0 : 0.3 }}
                  className="relative"
                  data-testid={`text-ai-content-${messageDisplayId}`}
                >
                  <div
                    className="prose prose-lg max-w-none prose-invert
                      prose-headings:text-zinc-100 prose-headings:font-semibold
                      prose-p:text-zinc-200 prose-p:leading-relaxed
                      prose-strong:text-[#FF5A48] prose-strong:font-bold
                      prose-em:text-zinc-300 prose-em:italic
                      prose-code:text-[#FF7A5A] prose-code:bg-zinc-800/50 prose-code:px-2 prose-code:py-1 prose-code:rounded
                      prose-pre:bg-zinc-800/50 prose-pre:border prose-pre:border-zinc-700/50
                      prose-blockquote:border-l-[#FF5A48] prose-blockquote:border-l-4 prose-blockquote:text-zinc-300
                      prose-ul:text-zinc-200 prose-ol:text-zinc-200
                      prose-li:text-zinc-200 prose-li:leading-relaxed
                      prose-a:text-[#FF5A48] prose-a:no-underline hover:prose-a:underline"
                    aria-live="polite"
                    aria-label="AI assistant response"
                  >
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm, remarkBreaks]}
                      components={{
                        h1: ({ children }) => (
                          <h1 className="text-xl font-bold mb-3 text-zinc-100 flex items-center gap-2">
                            <Sparkles
                              className="w-5 h-5 text-[#FF5A48]"
                              aria-hidden="true"
                            />
                            {children}
                          </h1>
                        ),
                        h2: ({ children }) => (
                          <h2 className="text-lg font-semibold mb-2 text-zinc-100 flex items-center gap-2">
                            <Zap
                              className="w-4 h-4 text-[#FF5A48]"
                              aria-hidden="true"
                            />
                            {children}
                          </h2>
                        ),
                        h3: ({ children }) => (
                          <h3 className="text-md font-medium mb-2 text-zinc-200">
                            {children}
                          </h3>
                        ),
                        p: ({ children }) => (
                          <p className="mb-3 text-zinc-200 leading-7">
                            {children}
                          </p>
                        ),
                        ul: ({ children }) => (
                          <ul className="mb-3 space-y-1 text-zinc-200">
                            {children}
                          </ul>
                        ),
                        ol: ({ children }) => (
                          <ol className="mb-3 space-y-1 text-zinc-200">
                            {children}
                          </ol>
                        ),
                        li: ({ children }) => (
                          <li className="flex items-start gap-2">
                            <span
                              className="text-[#FF5A48] mt-1"
                              aria-hidden="true"
                            >
                              •
                            </span>
                            <span className="flex-1">{children}</span>
                          </li>
                        ),
                        strong: ({ children }) => (
                          <strong className="text-[#FF5A48] font-bold">
                            {children}
                          </strong>
                        ),
                        em: ({ children }) => (
                          <em className="text-zinc-300 italic">{children}</em>
                        ),
                        code: ({ children }) => (
                          <code className="text-[#FF7A5A] bg-zinc-800/50 px-2 py-1 rounded text-sm font-mono">
                            {children}
                          </code>
                        ),
                        blockquote: ({ children }) => (
                          <blockquote className="border-l-4 border-[#FF5A48] pl-4 py-2 my-4 bg-zinc-800/30 rounded-r text-zinc-300 italic">
                            {children}
                          </blockquote>
                        ),
                      }}
                    >
                      {convertCurrencySymbols(displayedText)}
                    </ReactMarkdown>
                    {isTyping && !prefersReducedMotion && (
                      <span
                        className="inline-block w-0.5 h-5 bg-[#FF5A48] ml-1 animate-pulse"
                        aria-hidden="true"
                      >
                        |
                      </span>
                    )}
                  </div>
                </motion.div>
              )}
            </div>

            {timestamp && showTimestamp && (
              <motion.div
                initial={
                  prefersReducedMotion
                    ? { opacity: 1, scale: 1 }
                    : { opacity: 0, scale: 0.8 }
                }
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
                className="absolute -bottom-8 left-4 text-xs text-zinc-400 flex items-center space-x-2 bg-zinc-900/80 backdrop-blur px-3 py-1 rounded-full border border-zinc-700/50"
                data-testid={`text-timestamp-${messageDisplayId}`}
              >
                <Clock className="w-3 h-3" aria-hidden="true" />
                <span>{formatTimestamp(timestamp)}</span>
              </motion.div>
            )}
          </motion.div>

          {!isLoading && !isUser && (
            <motion.div
              initial={
                prefersReducedMotion
                  ? { opacity: 1, y: 0 }
                  : { opacity: 0, y: 10 }
              }
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: prefersReducedMotion ? 0 : 0.3 }}
              className="flex items-center justify-between mt-4 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-all duration-300"
            >
              <div className="flex items-center space-x-2">
                <motion.button
                  onClick={handleThumbsUp}
                  whileHover={prefersReducedMotion ? {} : { scale: 1.1 }}
                  whileTap={prefersReducedMotion ? {} : { scale: 0.95 }}
                  aria-label={
                    isThumbsUpSelected
                      ? "Remove like from this response"
                      : "Like this response"
                  }
                  className={`${
                    isThumbsUpSelected
                      ? "text-[#FF5A48] bg-black/30"
                      : "text-zinc-400 hover:text-zinc-300 hover:bg-black"
                  } px-3 rounded-md transition-all duration-300 mb-4`}
                  data-testid={`button-reaction-up-${messageDisplayId}`}
                >
                  <ThumbsUp className="w-4 h-4" aria-hidden="true" />
                </motion.button>

                <motion.button
                  onClick={handleThumbsDown}
                  whileHover={prefersReducedMotion ? {} : { scale: 1.1 }}
                  whileTap={prefersReducedMotion ? {} : { scale: 0.95 }}
                  aria-label={
                    isThumbsDownSelected
                      ? "Remove dislike from this response"
                      : "Dislike this response"
                  }
                  className={`${
                    isThumbsDownSelected
                      ? "text-blue-400 bg-black/30"
                      : "text-zinc-400 hover:text-zinc-300 hover:bg-black"
                  } px-3 rounded-md transition-all duration-300 mb-4`}
                  data-testid={`button-reaction-down-${messageDisplayId}`}
                >
                  <ThumbsDown className="w-4 h-4" aria-hidden="true" />
                </motion.button>
              </div>

              <div className="flex items-center space-x-2">
                <motion.div
                  whileHover={prefersReducedMotion ? {} : { scale: 1.05 }}
                  whileTap={prefersReducedMotion ? {} : { scale: 0.95 }}
                >
                  <Button
                    onClick={handleCopy}
                    variant="ghost"
                    size="sm"
                    aria-label={
                      copied
                        ? "Message copied to clipboard"
                        : "Copy message to clipboard"
                    }
                    className="text-zinc-400 hover:text-zinc-300 hover:bg-black px-3 transition-all duration-300 mb-4"
                    data-testid={`button-copy-${messageDisplayId}`}
                  >
                    {copied ? (
                      <>
                        <Check
                          className="w-3 h-3 mr-2 text-green-400"
                          aria-hidden="true"
                        />
                        <span className="text-green-400">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3 mr-2" aria-hidden="true" />
                        Copy
                      </>
                    )}
                  </Button>
                </motion.div>

                {onRegenerate && (
                  <motion.div
                    whileHover={prefersReducedMotion ? {} : { scale: 1.05 }}
                    whileTap={prefersReducedMotion ? {} : { scale: 0.95 }}
                  >
                    <Button
                      onClick={onRegenerate}
                      variant="ghost"
                      size="sm"
                      aria-label="Regenerate AI response"
                      className="text-zinc-400 hover:text-zinc-300 hover:bg-black px-3 transition-all duration-300 mb-4"
                      data-testid={`button-regenerate-${messageDisplayId}`}
                    >
                      <RotateCcw className="w-3 h-3 mr-2" aria-hidden="true" />
                      Regenerate
                    </Button>
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
