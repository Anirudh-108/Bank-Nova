/**
 * Session Expired Modal Component
 * Displays when user session expires and handles re-authentication
 */
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, RefreshCw, LogOut } from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { authService } from '../../services/auth.service';

interface SessionExpiredModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRetry?: () => void;
}

export default function SessionExpiredModal({ 
  isOpen, 
  onClose, 
  onRetry 
}: SessionExpiredModalProps) {
  const [isRetrying, setIsRetrying] = useState(false);

  const handleRetry = async () => {
    setIsRetrying(true);
    try {
      // Try to validate current session
      const sessionData = await authService.validateSession();
      if (sessionData) {
        onClose();
        onRetry?.();
      } else {
        // Session is truly expired, redirect to login
        handleSignOut();
      }
    } catch (error) {
      console.error('Session retry failed:', error);
      handleSignOut();
    } finally {
      setIsRetrying(false);
    }
  };

  const handleSignOut = () => {
    authService.clearSession();
    window.location.href = '/login';
  };

  // Auto-close after 30 seconds
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        handleSignOut();
      }, 30000);

      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
          >
            <Card className="w-full max-w-md bg-zinc-900 border-zinc-800">
              <CardHeader className="text-center">
                <div className="flex justify-center mb-4">
                  <div className="p-3 rounded-full bg-red-500/20">
                    <AlertTriangle className="h-8 w-8 text-red-500" />
                  </div>
                </div>
                <CardTitle className="text-xl text-white">
                  Session Expired
                </CardTitle>
                <p className="text-zinc-400 mt-2">
                  Your session has expired for security reasons. Please sign in again to continue.
                </p>
              </CardHeader>
              
              <CardContent className="space-y-4">
                <div className="flex space-x-3">
                  <Button
                    onClick={handleRetry}
                    disabled={isRetrying}
                    className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-white border border-zinc-700"
                  >
                    {isRetrying ? (
                      <>
                        <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                        Retrying...
                      </>
                    ) : (
                      <>
                        <RefreshCw className="h-4 w-4 mr-2" />
                        Retry
                      </>
                    )}
                  </Button>
                  
                  <Button
                    onClick={handleSignOut}
                    variant="outline"
                    className="flex-1 border-red-500/50 text-red-400 hover:bg-red-500/10 hover:text-red-300"
                  >
                    <LogOut className="h-4 w-4 mr-2" />
                    Sign Out
                  </Button>
                </div>
                
                <p className="text-xs text-zinc-500 text-center">
                  This dialog will automatically redirect to login in 30 seconds
                </p>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
