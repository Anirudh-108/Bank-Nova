/**
 * Chat Sidebar Component
 * Combines ChatHistory and ChatHeader information in a collapsible right panel
 */
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  History,
  Brain,
  FileClock,
  MessageCirclePlus,
  Eraser,
  FlaskConical,
  Compass,
  Search,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import ChatHistory from "./ChatHistory";
import Typewriter from "typewriter-effect";
import AskFinLogo from "../../assets/AskFin-Bot-Logo.png";
import {
  Tooltip,
  TooltipTrigger,
  FuturisticTooltipContent,
  TooltipProvider,
} from "../ui/futuristic-tooltip";
import { useState } from "react";
interface Conversation {
  id: string;
  title: string;
  createdAt: string;
  lastMessageAt?: string;
  totalMessages: number;
  isPinned: boolean;
  isActive: boolean;
}

interface ChatSidebarProps {
  isOpen: boolean;
  onToggle: () => void;
  onSelectConversation: (conversationId: string) => void;
  onCreateNewChat: () => void;
  onDiscover: () => void;
  onLabs: () => void;
  onClearChat: () => void;
  currentConversationId?: string;
  newConversation?: Conversation | null;
  isLoading?: boolean;
  hasActiveSession?: boolean;
  conversationTitle?: string;
  conversationMetadata?: {
    createdAt?: string;
    lastMessageAt?: string;
    totalMessages?: number;
  };
}

export default function ChatSidebar({
  isOpen,
  onToggle,
  onSelectConversation,
  onCreateNewChat,
  onClearChat,
  onDiscover,
  onLabs,
  currentConversationId,
  newConversation,
  isLoading = false,
  hasActiveSession = false,
}: ChatSidebarProps) {
  const [searchQuery, setSearchQuery] = useState("");
  return (
    <TooltipProvider>
      {/* Enhanced Toggle Section - Only visible when sidebar is completely closed */}
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-y-0 left-0 z-[100] flex flex-col items-center justify-between space-y-2 sm:space-y-4 bg-zinc-950 rounded-lg p-3 pb-8 border border-zinc-800/50"
          >
            {/* Top Content */}
            <div className="flex flex-col items-center space-y-2 sm:space-y-4 pt-4">
              {/* FinGenie Logo */}
              <motion.div
                initial={{ y: -10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.1, duration: 0.3 }}
                className="flex flex-col items-center space-y-2"
              >
                <img
                  src={AskFinLogo}
                  alt="FinGenie Logo"
                  className="w-10 h-10 object-contain"
                />
              </motion.div>

              {/* Toggle Button */}
              <motion.div
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2, duration: 0.3 }}
              ></motion.div>

              {/* Action Buttons */}
              <motion.div
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.25, duration: 0.3 }}
                className="flex flex-col space-y-2"
              >
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      onClick={onToggle}
                      className="bg-zinc-950  text-zinc-300 hover:text-white hover:scale-105 hover:bg-inherit transition-all duration-300 shadow-lg hover:shadow-xl"
                      size="sm"
                      variant="ghost"
                    >
                      <PanelLeftOpen className="!h-5 !w-5" />
                    </Button>
                  </TooltipTrigger>
                  <FuturisticTooltipContent
                    side="right"
                    glowColor="#FF5A48"
                    showIcon={true}
                    icon={<ChevronRight className="h-4 w-4" />}
                  >
                    Open Chat Sidebar
                  </FuturisticTooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      onClick={onCreateNewChat}
                      className="bg-zinc-950  text-zinc-300 hover:text-white hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl"
                      size="sm"
                    >
                      <MessageCirclePlus className="!h-5 !w-5" />
                    </Button>
                  </TooltipTrigger>
                  <FuturisticTooltipContent
                    side="right"
                    glowColor="#FF5A48"
                    showIcon={true}
                    icon={<MessageCirclePlus className="h-4 w-4" />}
                  >
                    Start a new chat conversation
                  </FuturisticTooltipContent>
                </Tooltip>
                {hasActiveSession && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        onClick={onClearChat}
                        disabled={isLoading}
                        className="bg-zinc-950  text-zinc-300 hover:text-white hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl"
                      >
                        <Eraser className="!h-5 !w-5" />
                      </Button>
                    </TooltipTrigger>
                    <FuturisticTooltipContent
                      side="right"
                      glowColor="#ef4444"
                      showIcon={true}
                      icon={<Eraser className="h-4 w-4" />}
                    >
                      Clear current chat history
                    </FuturisticTooltipContent>
                  </Tooltip>
                )}
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      onClick={onToggle}
                      className="bg-zinc-950  text-zinc-300 hover:text-white hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl "
                    >
                      <FileClock className="!h-5 !w-5" />
                    </Button>
                  </TooltipTrigger>
                  <FuturisticTooltipContent
                    side="right"
                    glowColor="#3b82f6"
                    showIcon={true}
                    icon={<FileClock className="h-4 w-4" />}
                  >
                    Chat History
                  </FuturisticTooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      onClick={onDiscover}
                      className="bg-zinc-950 text-zinc-300 hover:text-white hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl"
                      size="sm"
                    >
                      <Compass className="!h-5 !w-5" />
                    </Button>
                  </TooltipTrigger>
                  <FuturisticTooltipContent
                    side="right"
                    glowColor="#10b981"
                    showIcon={true}
                    icon={<Compass className="h-4 w-4" />}
                  >
                    Discover
                  </FuturisticTooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      onClick={onLabs}
                      className="bg-zinc-950 text-zinc-300 hover:text-white hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl"
                      size="sm"
                    >
                      <FlaskConical className="!h-5 !w-5" />
                    </Button>
                  </TooltipTrigger>
                  <FuturisticTooltipContent
                    side="right"
                    glowColor="#8b5cf6"
                    showIcon={true}
                    icon={<FlaskConical className="h-4 w-4" />}
                  >
                    Labs
                  </FuturisticTooltipContent>
                </Tooltip>
              </motion.div>

              {/* Info Buttons */}
              {/* <motion.div
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.35, duration: 0.3 }}
                className="flex flex-col space-y-1 sm:space-y-2"
              >
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 bg-zinc-800/50 hover:bg-zinc-700/50 border border-zinc-700/30 hover:border-[#FF5A48]/30 text-zinc-400 hover:text-white transition-all duration-300"
                  title="About AskFin"
                >
                  <Info className="h-3 w-3" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 bg-zinc-800/50 hover:bg-zinc-700/50 border border-zinc-700/30 hover:border-[#FF5A48]/30 text-zinc-400 hover:text-white transition-all duration-300"
                  title="How it works"
                >
                  <HelpCircle className="h-3 w-3" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 bg-zinc-800/50 hover:bg-zinc-700/50 border border-zinc-700/30 hover:border-[#FF5A48]/30 text-zinc-400 hover:text-white transition-all duration-300"
                  title="Privacy Policy"
                >
                  <Shield className="h-3 w-3" />
            </Button>
              </motion.div> */}
            </div>

            {/* Powered by Info at Bottom */}
            <motion.div
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.45, duration: 0.3 }}
              className="flex flex-col items-center space-y-1 text-zinc-500 mb-4"
            >
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-[#FF5A48] rounded-full animate-pulse"></div>
                <span className="text-xs">AskFin</span>
              </div>
              <div className="text-xs">Ready to </div>
              <span className="text-xs">Assist</span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed left-0 top-0 h-full w-80 bg-zinc-950 border-r border-zinc-800/50 z-40 flex flex-col"
          >
            {/* Header Section */}
            <div className="p-4 border-b border-zinc-800/50">
              <div className="mb-5">
                <div className="flex items-center space-x-1 flex-wrap">
                  <Brain className="h-4 w-4 text-[#FF5A48] mr-1" />
                  <h1 className="text-xl font-outlet text-[#FF5A48]">AskFin</h1>
                </div>
                <div className="text-white text-xl flex items-center">
                  <span className="text-white text-xl">Your&nbsp;</span>
                  <Typewriter
                    options={{
                      strings: [
                        "Digital Wealth Advisor",
                        "Wealth Companion",
                        "Financial Insight Partner",
                        "Smart Financial Advisor",
                      ],
                      autoStart: true,
                      loop: true,
                      deleteSpeed: 20,
                      delay: 100,
                      cursor: " >",
                    }}
                  />
                </div>
                <p className="text-sm text-zinc-400">
                  Powered by GPT-5 • Real-time insights
                </p>
              </div>

              <div className="mb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <History className="w-4 h-4 mr-1 text-white/90" />
                    <h2 className="text-md font-outlet text-white/90">
                      Chat History
                    </h2>
                  </div>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        onClick={onToggle}
                        variant="ghost"
                        className="bg-zinc-950  text-zinc-300 hover:text-white hover:bg-inherit transition-all duration-300 shadow-lg hover:shadow-xl p-2"
                        aria-label="Close sidebar"
                      >
                        <PanelLeftClose className="h-6 w-6" style={{ width: '20px', height: '20px' }} />
                      </Button>
                    </TooltipTrigger>
                    <FuturisticTooltipContent
                      side="bottom"
                      glowColor="#ef4444"
                      showIcon={true}
                      icon={<ChevronLeft className="h-4 w-4" />}
                    >
                      Close Chat Sidebar
                    </FuturisticTooltipContent>
                  </Tooltip>
                </div>
              </div>
              {/* Search Input */}
              <div className="mb-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-zinc-400" />
                  <Input
                    type="text"
                    placeholder="Search conversations..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 bg-zinc-900/50 border-zinc-700/50 text-zinc-200 placeholder:text-zinc-500"
                  />
                </div>
              </div>

              {/* Current Conversation Info */}
              <div className="space-y-3">
                {/* <div className="bg-zinc-900/50 rounded-lg p-3 border border-zinc-800/50">
                  <div className="flex items-center space-x-2 mb-2">
                    <MessageSquare className="h-4 w-4 text-[#FF5A48]" />
                    <h3 className="font-medium text-white truncate">
                      {conversationTitle}
                    </h3>
                  </div>

                  {conversationMetadata && (
                    <div className="space-y-1 text-xs text-zinc-400">
                      {conversationMetadata.createdAt && (
                        <div className="flex items-center space-x-2">
                          <Clock className="h-3 w-3" />
                          <span>
                            Created:{" "}
                            {formatDate(conversationMetadata.createdAt)}
                          </span>
                        </div>
                      )}
                      {conversationMetadata.lastMessageAt && (
                        <div className="flex items-center space-x-2">
                          <Clock className="h-3 w-3" />
                          <span>
                            Last message:{" "}
                            {formatDate(conversationMetadata.lastMessageAt)}
                          </span>
                        </div>
                      )}
                      {conversationMetadata.totalMessages !== undefined && (
                        <div className="flex items-center space-x-2">
                          <MessageSquare className="h-3 w-3" />
                          <span>
                            {conversationMetadata.totalMessages} messages
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div> */}

                {/* Action Buttons */}
                <div className="flex space-x-2">
                  <Button
                    onClick={onCreateNewChat}
                    className="flex-1 bg-zinc-950 hover:text-white hover:bg-zinc-800/50 border border-zinc-700/50 hover:border-[#FF5A48]/50 transition-all duration-300"
                    size="sm"
                  >
                    New Chat
                  </Button>
                  {hasActiveSession && (
                    <Button
                      onClick={onClearChat}
                      disabled={isLoading}
                      variant="ghost"
                      size="sm"
                      className="hover:text-white hover:bg-zinc-800/50 border border-zinc-700/50 hover:border-[#FF5A48]/50 transition-all duration-300"
                    >
                      Clear
                    </Button>
                  )}
                </div>
              </div>
            </div>

            {/* Chat History Section */}
            <div className="flex-1 overflow-hidden">
              <ChatHistory
                isOpen={true}
                onClose={() => {}} // Don't close the entire sidebar
                onSelectConversation={onSelectConversation}
                onCreateNewChat={onCreateNewChat}
                currentConversationId={currentConversationId}
                newConversation={newConversation}
                isEmbedded={true} // New prop to indicate it's embedded in sidebar
                searchQuery={searchQuery} // Pass search query for filtering
              />
            </div>

            {/* Bottom Info Section - Only visible when sidebar is open */}
            <div className="p-4 border-t border-zinc-800/50 bg-zinc-900/20">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-zinc-400">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-[#FF5A48] rounded-full animate-pulse"></div>
                    <span>Built for clarity and trust</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <div className="w-1 h-1 bg-green-500 rounded-full"></div>
                    <span>Online</span>
                  </div>
                </div>
                <div className="text-xs text-zinc-500">
                  <div className="flex items-center justify-between">
                    <span>Last updated: Today</span>
                    <span>Secure & Private</span>
                  </div>
                </div>
                <div className="text-xs text-zinc-600 text-center">
                  FinGenie AI • Real-time insights
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </TooltipProvider>
  );
}
