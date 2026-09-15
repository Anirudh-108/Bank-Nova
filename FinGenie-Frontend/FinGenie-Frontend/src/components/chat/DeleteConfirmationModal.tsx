/**
 * Futuristic Delete Confirmation Modal
 * Theme-aligned confirmation popup with glassmorphism and neon accents
 */
import React from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, X, AlertTriangle } from 'lucide-react';
import { Button } from '../ui/button';

interface DeleteConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  conversationTitle?: string;
  isDeleting?: boolean;
}

export default function DeleteConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  conversationTitle = "this conversation",
  isDeleting = false
}: DeleteConfirmationModalProps) {
  const handleConfirm = () => {
    onConfirm();
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const modalContent = (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100]"
            onClick={handleBackdropClick}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            transition={{ 
              type: "spring", 
              damping: 25, 
              stiffness: 200,
              duration: 0.3 
            }}
            className="fixed inset-0 z-[101] flex items-center justify-center p-4"
          >
            <div className="relative w-full max-w-md">
              {/* Glowing Border Effect */}
              {/* <div className="absolute inset-0 bg-gradient-to-r from-[#FF5A48]/20 via-[#FF5A48]/10 to-[#FF5A48]/20 rounded-2xl blur-sm"></div> */}
              
              {/* Main Modal */}
              <div className="relative bg-zinc-950/95 backdrop-blur-xl border  rounded-2xl shadow-2xl overflow-hidden">
                {/* Glassmorphism Header */}
                <div className="bg-gradient-to-r from-zinc-900/50 to-zinc-800/30 border-b p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-red-500/20 rounded-full border border-red-500/30">
                        <AlertTriangle className="h-6 w-6 text-red-400" />
                      </div>
                      <div>
                        <h2 className="text-xl font-outlet font-normal text-white">
                          Delete Conversation
                        </h2>
                        <p className="text-sm text-zinc-400">
                          This action cannot be undone
                        </p>
                      </div>
                    </div>
                    <Button
                      onClick={onClose}
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0 text-zinc-400 hover:text-white hover:bg-inherit rounded-full transition-all duration-200"
                      disabled={isDeleting}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6">
                  <div className="text-center mb-6">
                    <div className="mb-4">
                      <div className="inline-flex items-center justify-center w-16 h-16 bg-red-500/10 rounded-full border border-red-500/20 mb-3">
                        <Trash2 className="h-8 w-8 text-red-400" />
                      </div>
                    </div>
                    
                    <h3 className="text-lg font-medium text-white mb-2">
                      Are you sure you want to delete this conversation?
                    </h3>
                    
                    <p className="text-zinc-400 text-sm leading-relaxed">
                      This will permanently remove <span className="text-white font-medium">"{conversationTitle}"</span> and all its messages. 
                      This action cannot be undone.
                    </p>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex space-x-3">
                    <Button
                      onClick={onClose}
                      variant="ghost"
                      className="flex-1 bg-zinc-800/50 hover:bg-zinc-700/50 border border-zinc-700/50 text-zinc-300 hover:text-white transition-all duration-300"
                      disabled={isDeleting}
                    >
                      <X className="h-4 w-4 mr-2" />
                      Cancel
                    </Button>
                    
                    <Button
                      onClick={handleConfirm}
                      disabled={isDeleting}
                      className="flex-1 bg-zinc-800/50 text-red-500 border border-red-500/50 hover:text-white hover:bg-red-600 transition-all duration-300"
                    >
                      {isDeleting ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                          Deleting...
                        </>
                      ) : (
                        <>
                          <Trash2 className="h-4 w-4 mr-2" />
                          Confirm Delete
                        </>
                      )}
                    </Button>
                  </div>
                </div>

                {/* Bottom Glow Effect */}
                {/* <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#FF5A48]/50 to-transparent"></div> */}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );

  // Render the modal using a portal to ensure it appears at the root level
  return typeof document !== 'undefined' 
    ? createPortal(modalContent, document.body)
    : null;
}
