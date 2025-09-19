import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Send, AlertTriangle } from "lucide-react";
import { useCTF } from "../lib/stores/useCTF";
import { useAudio } from "../lib/stores/useAudio";

const FlagSubmission = () => {
  const [flag, setFlag] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  
  const { 
    selectedSector, 
    setShowFlagSubmission, 
    setSelectedSector, 
    submitFlag 
  } = useCTF();
  
  const { playSuccess, playHit } = useAudio();

  // Clear error when flag changes
  useEffect(() => {
    if (error) setError("");
  }, [flag, error]);

  // Handle ESC key to close
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, []);

  const handleClose = () => {
    setShowFlagSubmission(false);
    setSelectedSector(null);
    setFlag("");
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!flag.trim() || !selectedSector) return;

    setIsSubmitting(true);
    setError("");

    try {
      const result = await submitFlag(selectedSector, flag.trim());
      
      if (result.success) {
        playSuccess();
        handleClose();
        
        // Trigger blackout animation for this sector
        // This will be handled by the City3D component
      } else {
        setError(result.message || "Invalid flag. Try again.");
        playHit();
      }
    } catch (error) {
      console.error("Flag submission error:", error);
      setError("Network error. Please try again.");
      playHit();
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!selectedSector) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center"
        onClick={handleClose}
      >
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.8, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-black/95 border border-cyan-500 p-6 w-full max-w-md mx-4 relative"
        >
          {/* Close button */}
          <button
            onClick={handleClose}
            className="absolute top-4 right-4 text-cyan-400 hover:text-cyan-300 transition-colors"
          >
            <X size={20} />
          </button>

          {/* Header */}
          <div className="mb-6">
            <h2 className="text-cyan-400 font-mono font-bold text-lg mb-2">
              SECTOR ACCESS
            </h2>
            <div className="text-cyan-300 text-sm">
              Target: <span className="text-cyan-500 font-mono">{selectedSector}</span>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-cyan-400 font-mono text-sm mb-2">
                AUTHENTICATION FLAG:
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={flag}
                  onChange={(e) => setFlag(e.target.value)}
                  placeholder="Enter flag (e.g., flag{...})"
                  disabled={isSubmitting}
                  autoFocus
                  className="w-full bg-black/80 border border-cyan-500/50 text-cyan-400 p-3 
                           font-mono text-sm focus:outline-none focus:border-cyan-400
                           placeholder:text-cyan-700 disabled:opacity-50
                           transition-all duration-300"
                />
                <motion.div
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-cyan-400"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: flag ? 1 : 0 }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            </div>

            {/* Error message */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="bg-red-900/30 border border-red-500/50 text-red-400 p-3 text-sm
                           flex items-center space-x-2"
                >
                  <AlertTriangle size={16} />
                  <span>{error}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Buttons */}
            <div className="flex space-x-3 pt-4">
              <button
                type="submit"
                disabled={!flag.trim() || isSubmitting}
                className="flex-1 bg-cyan-900/50 border border-cyan-500 text-cyan-400 p-3
                         hover:bg-cyan-800/50 hover:text-cyan-300 transition-all duration-300
                         disabled:opacity-50 disabled:cursor-not-allowed
                         font-mono text-sm tracking-wider flex items-center justify-center space-x-2"
              >
                <Send size={16} />
                <span>
                  {isSubmitting ? "AUTHENTICATING..." : "SUBMIT FLAG"}
                </span>
              </button>
              
              <button
                type="button"
                onClick={handleClose}
                className="px-6 py-3 bg-gray-900/50 border border-gray-500 text-gray-400
                         hover:bg-gray-800/50 hover:text-gray-300 transition-all duration-300
                         font-mono text-sm tracking-wider"
              >
                CANCEL
              </button>
            </div>
          </form>

          {/* Help text */}
          <div className="mt-6 text-cyan-600 text-xs space-y-1">
            <p>» Flags typically follow the format: flag{"{...}"}</p>
            <p>» Use intel from the hints panel to find the correct flag</p>
            <p>» Successful submission will trigger sector blackout</p>
          </div>

          {/* Glitch effect animation */}
          <motion.div
            animate={{
              opacity: [0, 0.1, 0],
              x: [0, 2, -2, 0],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              repeatType: "loop"
            }}
            className="absolute inset-0 bg-cyan-500/5 pointer-events-none"
          />
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default FlagSubmission;
