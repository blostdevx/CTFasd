import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronUp, ChevronDown, Wifi, Users, Clock } from "lucide-react";
import { useCTF } from "../lib/stores/useCTF";

const HintsPanel = () => {
  const [isExpanded, setIsExpanded] = useState(true);
  const { hints, hackedSectors, totalSectors, connectedUsers, timeRemaining } = useCTF();

  const progressPercentage = (hackedSectors.length / totalSectors) * 100;

  return (
    <motion.div
      initial={{ x: -400 }}
      animate={{ x: 0 }}
      className="absolute left-4 top-4 bottom-4 w-80 z-10"
    >
      <div className="bg-black/90 border border-cyan-500/50 h-full flex flex-col backdrop-blur-sm">
        {/* Header */}
        <div className="p-4 border-b border-cyan-500/30">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-cyan-400 font-mono font-bold tracking-wider">
              NEXUS INTEL
            </h2>
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="text-cyan-400 hover:text-cyan-300 transition-colors"
            >
              {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
            </button>
          </div>
          
          {/* Status indicators */}
          <div className="grid grid-cols-3 gap-2 text-xs">
            <div className="flex items-center space-x-1 text-green-400">
              <Wifi size={12} />
              <span>ONLINE</span>
            </div>
            <div className="flex items-center space-x-1 text-cyan-400">
              <Users size={12} />
              <span>{connectedUsers}</span>
            </div>
            <div className="flex items-center space-x-1 text-yellow-400">
              <Clock size={12} />
              <span>{timeRemaining}</span>
            </div>
          </div>

          {/* Progress bar */}
          <div className="mt-3">
            <div className="flex justify-between text-xs text-cyan-400 mb-1">
              <span>SECTORS HACKED</span>
              <span>{hackedSectors.length}/{totalSectors}</span>
            </div>
            <div className="w-full h-2 bg-gray-800 border border-cyan-500/30">
              <motion.div
                className="h-full bg-gradient-to-r from-green-500 to-cyan-500"
                initial={{ width: 0 }}
                animate={{ width: `${progressPercentage}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>
        </div>

        {/* Content */}
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="flex-1 overflow-hidden"
            >
              <div className="p-4 space-y-4 h-full overflow-y-auto custom-scrollbar">
                {/* Current objective */}
                <div className="space-y-2">
                  <h3 className="text-cyan-400 font-mono text-sm font-bold">
                    CURRENT OBJECTIVE:
                  </h3>
                  <p className="text-cyan-300 text-xs leading-relaxed">
                    Navigate the 3D city grid and hack all sectors by submitting the correct flags.
                    Hover over buildings to select sectors, then submit flags to capture them.
                  </p>
                </div>

                {/* Controls */}
                <div className="space-y-2">
                  <h3 className="text-cyan-400 font-mono text-sm font-bold">
                    CONTROLS:
                  </h3>
                  <div className="text-cyan-300 text-xs space-y-1">
                    <div className="flex justify-between">
                      <span>Movement:</span>
                      <span className="text-cyan-500">WASD / Arrow Keys</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Interact:</span>
                      <span className="text-cyan-500">Click Building</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Cancel:</span>
                      <span className="text-cyan-500">ESC</span>
                    </div>
                  </div>
                </div>

                {/* Live hints */}
                <div className="space-y-2">
                  <h3 className="text-cyan-400 font-mono text-sm font-bold">
                    LIVE INTEL:
                  </h3>
                  <div className="space-y-2 max-h-60 overflow-y-auto custom-scrollbar">
                    <AnimatePresence>
                      {hints.length === 0 ? (
                        <div className="text-cyan-600 text-xs italic">
                          Waiting for intel updates...
                        </div>
                      ) : (
                        hints.map((hint, index) => (
                          <motion.div
                            key={hint.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            className="bg-cyan-900/20 border border-cyan-500/30 p-3 space-y-1"
                          >
                            <div className="flex justify-between items-start">
                              <span className="text-cyan-400 font-mono text-xs">
                                HINT #{String(index + 1).padStart(2, '0')}
                              </span>
                              <span className="text-cyan-600 text-xs">
                                {new Date(hint.timestamp).toLocaleTimeString()}
                              </span>
                            </div>
                            <p className="text-cyan-300 text-xs leading-relaxed">
                              {hint.message}
                            </p>
                            {hint.sector && (
                              <div className="text-cyan-500 text-xs">
                                Target: {hint.sector}
                              </div>
                            )}
                          </motion.div>
                        ))
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                {/* Hacked sectors list */}
                {hackedSectors.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-green-400 font-mono text-sm font-bold">
                      CAPTURED SECTORS:
                    </h3>
                    <div className="grid grid-cols-4 gap-1">
                      {hackedSectors.map(sector => (
                        <div
                          key={sector}
                          className="bg-green-900/30 border border-green-500/30 text-green-400 text-xs 
                                   text-center py-1 font-mono"
                        >
                          {sector}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default HintsPanel;
