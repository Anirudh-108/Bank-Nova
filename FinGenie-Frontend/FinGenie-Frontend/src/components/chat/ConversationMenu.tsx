/**
 * Context Menu Component for Chat History Items
 * Provides three-dot menu with rename, pin, share, and delete options
 */
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MoreVertical, 
  Edit3, 
  Pin, 
  PinOff, 
  Share2, 
  Trash2, 
  Copy,
  Download,
  FileText
} from 'lucide-react';
import { Button } from '../ui/button';
import { useToast } from '../../hooks/use-toast';
import DeleteConfirmationModal from './DeleteConfirmationModal';

interface ConversationMenuProps {
  conversationId: string;
  currentTitle: string;
  isPinned: boolean;
  onRename: (conversationId: string, newTitle: string) => Promise<void>;
  onPinToggle: (conversationId: string, isPinned: boolean) => Promise<void>;
  onDelete: (conversationId: string) => Promise<void>;
  onShare: (conversationId: string) => Promise<void>;
  onStartRename: (conversationId: string) => void;
}

export default function ConversationMenu({
  conversationId,
  currentTitle,
  isPinned,
  onRename: _onRename,
  onPinToggle,
  onDelete,
  onShare,
  onStartRename
}: ConversationMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const { toast } = useToast();

  const handleStartRename = () => {
    onStartRename(conversationId);
    setIsOpen(false);
  };

  const handlePinToggle = async () => {
    try {
      await onPinToggle(conversationId, isPinned);
      toast({
        title: isPinned ? "Unpinned" : "Pinned",
        description: `Conversation ${isPinned ? 'unpinned' : 'pinned'} successfully`,
      });
    } catch (error) {
      console.error('Failed to toggle pin:', error);
      toast({
        title: "Error",
        description: "Failed to update conversation",
        variant: "destructive",
      });
    }
  };

  const handleDeleteClick = () => {
    setShowDeleteConfirm(true);
    setIsOpen(false);
  };

  const handleDeleteConfirm = async () => {
    setIsDeleting(true);
    try {
      await onDelete(conversationId);
      toast({
        title: "Deleted",
        description: "Conversation deleted successfully",
      });
      setShowDeleteConfirm(false);
    } catch (error) {
      console.error('Failed to delete conversation:', error);
      toast({
        title: "Error",
        description: "Failed to delete conversation",
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleShare = async () => {
    setIsSharing(true);
    try {
      await onShare(conversationId);
      toast({
        title: "Shared",
        description: "Conversation link copied to clipboard",
      });
    } catch (error) {
      console.error('Failed to share conversation:', error);
      toast({
        title: "Error",
        description: "Failed to share conversation",
        variant: "destructive",
      });
    } finally {
      setIsSharing(false);
    }
  };

  const handleExportPDF = async () => {
    try {
      // This would integrate with a PDF generation service
      toast({
        title: "Export Started",
        description: "PDF export will be available shortly",
      });
    } catch (error) {
      console.error('Failed to export PDF:', error);
      toast({
        title: "Error",
        description: "Failed to export conversation",
        variant: "destructive",
      });
    }
  };

  const handleExportText = async () => {
    try {
      // This would generate a text export
      toast({
        title: "Export Started",
        description: "Text export will be available shortly",
      });
    } catch (error) {
      console.error('Failed to export text:', error);
      toast({
        title: "Error",
        description: "Failed to export conversation",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="relative">
      <Button
        variant="ghost"
        size="sm"
        className="h-6 w-6 p-0 opacity-30 group-hover:opacity-100 transition-opacity text-zinc-400 hover:text-white hover:bg-zinc-800/50"
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen(!isOpen);
        }}
      >
        <MoreVertical className="h-3 w-3" />
      </Button>

      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <div
              className="fixed inset-0 z-40"
              onClick={() => setIsOpen(false)}
            />
            
            {/* Menu */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -10 }}
              transition={{ duration: 0.15 }}
              className="absolute right-0 top-8 z-50 w-48 bg-zinc-900 border border-zinc-800 rounded-lg shadow-lg overflow-hidden"
            >
              <div className="py-1">
                  {/* Rename */}
                  <button
                    className="w-full px-3 py-2 text-left text-sm text-zinc-300 hover:text-white hover:bg-zinc-800/50 flex items-center space-x-2 transition-colors"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleStartRename();
                    }}
                  >
                    <Edit3 className="h-4 w-4" />
                    <span>Rename</span>
                  </button>

                  {/* Pin/Unpin */}
                  <button
                    className="w-full px-3 py-2 text-left text-sm text-zinc-300 hover:text-white hover:bg-zinc-800/50 flex items-center space-x-2 transition-colors"
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePinToggle();
                      setIsOpen(false);
                    }}
                  >
                    {isPinned ? (
                      <>
                        <PinOff className="h-4 w-4" />
                        <span>Unpin</span>
                      </>
                    ) : (
                      <>
                        <Pin className="h-4 w-4" />
                        <span>Pin</span>
                      </>
                    )}
                  </button>

                  {/* Share */}
                  <div className="relative group">
                    <button
                      className="w-full px-3 py-2 text-left text-sm text-zinc-300 hover:text-white hover:bg-zinc-800/50 flex items-center space-x-2 transition-colors"
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsOpen(false);
                      }}
                    >
                      <Share2 className="h-4 w-4" />
                      <span>Share</span>
                    </button>
                    
                    {/* Share Submenu */}
                    <div className="absolute left-full top-0 ml-1 w-40 bg-zinc-900 border border-zinc-800 rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                      <button
                        className="w-full px-3 py-2 text-left text-sm text-zinc-300 hover:text-white hover:bg-zinc-800/50 flex items-center space-x-2 transition-colors"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleShare();
                        }}
                        disabled={isSharing}
                      >
                        <Copy className="h-4 w-4" />
                        <span>Copy Link</span>
                      </button>
                      <button
                        className="w-full px-3 py-2 text-left text-sm text-zinc-300 hover:text-white hover:bg-zinc-800/50 flex items-center space-x-2 transition-colors"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleExportPDF();
                        }}
                      >
                        <Download className="h-4 w-4" />
                        <span>Export PDF</span>
                      </button>
                      <button
                        className="w-full px-3 py-2 text-left text-sm text-zinc-300 hover:text-white hover:bg-zinc-800/50 flex items-center space-x-2 transition-colors"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleExportText();
                        }}
                      >
                        <FileText className="h-4 w-4" />
                        <span>Export Text</span>
                      </button>
                    </div>
                  </div>

                  {/* Delete */}
                  <button
                    className="w-full px-3 py-2 text-left text-sm text-red-400 hover:text-red-500 hover:bg-red-900/20 flex items-center space-x-2 transition-colors"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteClick();
                    }}
                    disabled={isDeleting}
                  >
                    <Trash2 className="h-4 w-4" />
                    <span>Delete</span>
                  </button>
                </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <DeleteConfirmationModal
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleDeleteConfirm}
        conversationTitle={currentTitle}
        isDeleting={isDeleting}
      />
    </div>
  );
}
