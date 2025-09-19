import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Settings, Send, Users, Activity, ChevronRight, ChevronDown } from "lucide-react";
import { useCTF } from "../lib/stores/useCTF";

const AdminPanel = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [newHint, setNewHint] = useState("");
  const [targetSector, setTargetSector] = useState("");
  const [selectedSection, setSelectedSection] = useState<'hints' | 'users' | 'stats'>('hints');
  
  const { 
    sendHint, 
    connectedUsers, 
    totalSectors, 
    hackedSectors, 
    hints,
    adminStats 
  } = useCTF();

  const handleSendHint = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHint.trim()) return;

    try {
      await sendHint(newHint.trim(), targetSector || undefined);
      setNewHint("");
      setTargetSector("");
    } catch (error) {
      console.error("Failed to send hint:", error);
    }
  };

  const sections = [
    { id: 'hints' as const, label: 'HINTS', icon: Send },
    { id: 'users' as const, label: 'USERS', icon: Users },
    { id: 'stats' as const, label: 'STATS', icon: Activity },
  ];

  return (
    <>
      {/* Toggle button */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-4 right-4 z-50 bg-red-900/50 border border-red-500 text-red-400 p-3
                 hover:bg-red-800/50 hover:text-red-300 transition-all duration-300"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
      >
        <Settings size={20} />
      </motion.button>

      {/* Admin panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ x: 400 }}
            animate={{ x: 0 }}
            exit={{ x: 400 }}
            className="fixed right-4 top-16 bottom-4 w-96 z-40"
          >
            <div className="bg-black/95 border border-red-500/50 h-full flex flex-col backdrop-blur-sm">
              {/* Header */}
              <div className="p-4 border-b border-red-500/30">
                <h2 className="text-red-400 font-mono font-bold tracking-wider">
                  ADMIN CONTROL
                </h2>
                <div className="text-red-600 text-xs mt-1">
                  NEXUS CITY MANAGEMENT INTERFACE
                </div>
              </div>

              {/* Navigation */}
              <div className="p-4 border-b border-red-500/30">
                <div className="flex space-x-1">
                  {sections.map(section => (
                    <button
                      key={section.id}
                      onClick={() => setSelectedSection(section.id)}
                      className={`px-3 py-2 text-xs font-mono flex items-center space-x-1 transition-all duration-300 ${
                        selectedSection === section.id
                          ? 'bg-red-900/50 text-red-300 border border-red-500/50'
                          : 'text-red-500 hover:text-red-400'
                      }`}
                    >
                      <section.icon size={12} />
                      <span>{section.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-hidden">
                {selectedSection === 'hints' && (
                  <div className="p-4 space-y-4 h-full overflow-y-auto">
                    {/* Send hint form */}
                    <form onSubmit={handleSendHint} className="space-y-3">
                      <div>
                        <label className="block text-red-400 font-mono text-xs mb-1">
                          HINT MESSAGE:
                        </label>
                        <textarea
                          value={newHint}
                          onChange={(e) => setNewHint(e.target.value)}
                          placeholder="Enter hint for players..."
                          rows={3}
                          className="w-full bg-black/80 border border-red-500/50 text-red-400 p-2
                                   font-mono text-xs resize-none focus:outline-none focus:border-red-400
                                   placeholder:text-red-700"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-red-400 font-mono text-xs mb-1">
                          TARGET SECTOR (OPTIONAL):
                        </label>
                        <input
                          value={targetSector}
                          onChange={(e) => setTargetSector(e.target.value)}
                          placeholder="e.g., S01_05"
                          className="w-full bg-black/80 border border-red-500/50 text-red-400 p-2
                                   font-mono text-xs focus:outline-none focus:border-red-400
                                   placeholder:text-red-700"
                        />
                      </div>
                      
                      <button
                        type="submit"
                        disabled={!newHint.trim()}
                        className="w-full bg-red-900/50 border border-red-500 text-red-400 p-2
                                 hover:bg-red-800/50 hover:text-red-300 transition-all duration-300
                                 disabled:opacity-50 disabled:cursor-not-allowed
                                 font-mono text-xs flex items-center justify-center space-x-1"
                      >
                        <Send size={12} />
                        <span>BROADCAST HINT</span>
                      </button>
                    </form>

                    {/* Recent hints */}
                    <div className="space-y-2">
                      <h3 className="text-red-400 font-mono text-xs font-bold">
                        RECENT BROADCASTS:
                      </h3>
                      <div className="space-y-1 max-h-40 overflow-y-auto">
                        {hints.slice(-5).reverse().map(hint => (
                          <div key={hint.id} className="bg-red-900/20 border border-red-500/30 p-2">
                            <div className="text-red-400 text-xs">
                              {new Date(hint.timestamp).toLocaleTimeString()}
                              {hint.sector && ` → ${hint.sector}`}
                            </div>
                            <div className="text-red-300 text-xs mt-1">
                              {hint.message}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {selectedSection === 'users' && (
                  <div className="p-4 space-y-4">
                    <div className="text-red-400 font-mono text-sm">
                      CONNECTED: {connectedUsers} USERS
                    </div>
                    
                    <div className="space-y-2">
                      <h3 className="text-red-400 font-mono text-xs font-bold">
                        USER ACTIVITY:
                      </h3>
                      <div className="space-y-1">
                        {/* Mock user list - replace with real data */}
                        {[...Array(Math.min(connectedUsers, 8))].map((_, i) => (
                          <div key={i} className="bg-red-900/20 border border-red-500/30 p-2 text-xs">
                            <div className="text-red-300">
                              User_{String(i + 1).padStart(3, '0')}
                            </div>
                            <div className="text-red-500">
                              Sectors: {Math.floor(Math.random() * hackedSectors.length + 1)}/
                              {totalSectors}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {selectedSection === 'stats' && (
                  <div className="p-4 space-y-4">
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="bg-red-900/20 border border-red-500/30 p-2 text-center">
                        <div className="text-red-400 font-bold">{totalSectors}</div>
                        <div className="text-red-600">TOTAL SECTORS</div>
                      </div>
                      <div className="bg-red-900/20 border border-red-500/30 p-2 text-center">
                        <div className="text-red-400 font-bold">{hackedSectors.length}</div>
                        <div className="text-red-600">HACKED</div>
                      </div>
                      <div className="bg-red-900/20 border border-red-500/30 p-2 text-center">
                        <div className="text-red-400 font-bold">{hints.length}</div>
                        <div className="text-red-600">HINTS SENT</div>
                      </div>
                      <div className="bg-red-900/20 border border-red-500/30 p-2 text-center">
                        <div className="text-red-400 font-bold">
                          {Math.round((hackedSectors.length / totalSectors) * 100)}%
                        </div>
                        <div className="text-red-600">PROGRESS</div>
                      </div>
                    </div>

                    {adminStats && (
                      <div className="space-y-2">
                        <h3 className="text-red-400 font-mono text-xs font-bold">
                          SYSTEM STATUS:
                        </h3>
                        <div className="space-y-1 text-xs">
                          <div className="flex justify-between">
                            <span className="text-red-500">Uptime:</span>
                            <span className="text-red-400">{adminStats.uptime}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-red-500">Memory:</span>
                            <span className="text-red-400">{adminStats.memoryUsage}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-red-500">Connections:</span>
                            <span className="text-red-400">{adminStats.activeConnections}</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default AdminPanel;
