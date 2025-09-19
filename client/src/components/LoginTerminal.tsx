import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useCTF } from "../lib/stores/useCTF";
import TerminalInput from "./ui/terminal-input";

const LoginTerminal = () => {
  const [currentLine, setCurrentLine] = useState(0);
  const [showLogin, setShowLogin] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [adminCode, setAdminCode] = useState("");
  const [loginAttempts, setLoginAttempts] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  const { login, loginError } = useCTF();

  const bootSequence = [
    "INITIALIZING NEURAL NETWORK...",
    "CONNECTING TO MAINFRAME...",
    "BYPASS PROTOCOLS ACTIVATED...",
    "QUANTUM ENCRYPTION LOADED...", 
    "SYSTEM READY",
    "",
    "WELCOME TO NEXUS CITY GRID",
    "UNAUTHORIZED ACCESS DETECTED",
    "AUTHENTICATION REQUIRED"
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      if (currentLine < bootSequence.length - 1) {
        setCurrentLine(prev => prev + 1);
      } else {
        setShowLogin(true);
        clearInterval(timer);
      }
    }, 800);

    return () => clearInterval(timer);
  }, [currentLine, bootSequence.length]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) return;

    setIsLoading(true);
    setLoginAttempts(prev => prev + 1);

    try {
      await login(username, password, adminCode);
    } catch (error) {
      console.error("Login failed:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full h-full bg-black overflow-hidden relative">
      {/* Matrix-style background effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-900/20 to-purple-900/20" />
      
      {/* Scanlines effect */}
      <div className="absolute inset-0 opacity-10 bg-gradient-to-b from-transparent via-cyan-500 to-transparent animate-pulse" 
           style={{ backgroundSize: '100% 4px' }} />
      
      <div className="relative z-10 p-8 h-full flex flex-col">
        {/* Terminal header */}
        <div className="mb-8">
          <div className="flex items-center space-x-2 mb-4">
            <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
            <div className="w-3 h-3 bg-yellow-500 rounded-full animate-pulse" style={{ animationDelay: '0.5s' }}></div>
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" style={{ animationDelay: '1s' }}></div>
            <span className="ml-4 text-cyan-400 text-sm">NEXUS TERMINAL v2.1.7</span>
          </div>
        </div>

        {/* Boot sequence */}
        <div className="flex-1 space-y-2">
          <AnimatePresence>
            {bootSequence.slice(0, currentLine + 1).map((line, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3 }}
                className="text-green-400 text-sm font-mono"
              >
                <span className="text-cyan-500">root@nexus:~$</span> {line}
                {index === currentLine && (
                  <motion.span
                    animate={{ opacity: [1, 0] }}
                    transition={{ duration: 0.8, repeat: Infinity }}
                    className="ml-1 text-cyan-400"
                  >
                    █
                  </motion.span>
                )}
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Login form */}
          <AnimatePresence>
            {showLogin && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="mt-8 space-y-6"
              >
                <div className="border border-cyan-500/30 p-6 bg-black/50 backdrop-blur-sm">
                  <h2 className="text-cyan-400 text-lg mb-4 font-bold">
                    [ SECURE LOGIN REQUIRED ]
                  </h2>
                  
                  <form onSubmit={handleLogin} className="space-y-4">
                    <TerminalInput
                      label="USERNAME"
                      value={username}
                      onChange={setUsername}
                      placeholder="Enter username..."
                      disabled={isLoading}
                    />
                    
                    <TerminalInput
                      label="PASSWORD"
                      type="password"
                      value={password}
                      onChange={setPassword}
                      placeholder="Enter password..."
                      disabled={isLoading}
                    />
                    
                    <TerminalInput
                      label="ADMIN CODE (OPTIONAL)"
                      value={adminCode}
                      onChange={setAdminCode}
                      placeholder="Admin access code..."
                      disabled={isLoading}
                    />
                    
                    <div className="flex items-center justify-between pt-4">
                      <button
                        type="submit"
                        disabled={isLoading || !username || !password}
                        className="px-6 py-2 bg-cyan-900/50 border border-cyan-500 text-cyan-400 
                                 hover:bg-cyan-800/50 hover:text-cyan-300 transition-all duration-300
                                 disabled:opacity-50 disabled:cursor-not-allowed
                                 font-mono text-sm tracking-wider"
                      >
                        {isLoading ? "AUTHENTICATING..." : "[ CONNECT ]"}
                      </button>
                      
                      <div className="text-cyan-600 text-xs">
                        ATTEMPTS: {loginAttempts}/3
                      </div>
                    </div>
                  </form>
                  
                  {loginError && (
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="mt-4 text-red-400 text-sm border border-red-500/30 p-3 bg-red-900/20"
                    >
                      <span className="font-bold">ERROR:</span> {loginError}
                    </motion.div>
                  )}
                </div>

                <div className="text-cyan-600 text-xs space-y-1">
                  <p>» Authorized personnel only</p>
                  <p>» All access attempts are logged</p>
                  <p>» Use admin code for elevated privileges</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default LoginTerminal;
