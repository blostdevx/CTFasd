import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useCTF } from "../lib/stores/useCTF";

const LoadingScreen = () => {
  const [progress, setProgress] = useState(0);
  const [currentMessage, setCurrentMessage] = useState(0);
  const { setPhase } = useCTF();

  const loadingMessages = [
    "INITIALIZING QUANTUM PROTOCOLS...",
    "MAPPING NEURAL PATHWAYS...",
    "DECRYPTING CITY GRID...", 
    "ESTABLISHING SECURE CONNECTION...",
    "BYPASSING FIREWALLS...",
    "ACCESSING NEXUS CORE...",
    "SYNCHRONIZING DATA STREAMS...",
    "LOADING COMPLETE"
  ];

  useEffect(() => {
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          setTimeout(() => setPhase('intro_video'), 1000);
          return 100;
        }
        return prev + 2;
      });
    }, 100);

    const messageInterval = setInterval(() => {
      setCurrentMessage(prev => {
        if (prev < loadingMessages.length - 1) {
          return prev + 1;
        }
        return prev;
      });
    }, 1200);

    return () => {
      clearInterval(progressInterval);
      clearInterval(messageInterval);
    };
  }, [setPhase, loadingMessages.length]);

  return (
    <div className="w-full h-full bg-black flex flex-col items-center justify-center relative overflow-hidden">
      {/* Animated background */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900/20 via-purple-900/20 to-cyan-900/20" />
        <div className="absolute inset-0 opacity-20">
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 bg-cyan-400 rounded-full"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
              }}
              animate={{
                opacity: [0, 1, 0],
                scale: [0, 1, 0],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                delay: Math.random() * 2,
              }}
            />
          ))}
        </div>
      </div>

      <div className="relative z-10 text-center space-y-8">
        {/* Logo/Title */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <h1 className="text-4xl font-bold text-cyan-400 mb-2 tracking-wider">
            NEXUS CITY
          </h1>
          <p className="text-cyan-600 text-lg font-mono">
            NEURAL INTERFACE PROTOCOL
          </p>
        </motion.div>

        {/* Loading bar */}
        <div className="w-96 space-y-4">
          <div className="w-full h-2 bg-gray-800 border border-cyan-500/30">
            <motion.div
              className="h-full bg-gradient-to-r from-cyan-500 to-blue-500"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.1 }}
            />
          </div>
          
          <div className="flex justify-between text-cyan-400 text-sm font-mono">
            <span>PROGRESS</span>
            <span>{progress}%</span>
          </div>
        </div>

        {/* Loading messages */}
        <div className="h-16 flex items-center justify-center">
          <motion.p
            key={currentMessage}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="text-green-400 font-mono text-sm"
          >
            {loadingMessages[currentMessage]}
            <motion.span
              animate={{ opacity: [1, 0] }}
              transition={{ duration: 0.8, repeat: Infinity }}
              className="ml-1"
            >
              █
            </motion.span>
          </motion.p>
        </div>

        {/* Hexagon spinner */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="w-16 h-16 mx-auto"
        >
          <svg viewBox="0 0 100 100" className="w-full h-full">
            <polygon
              points="50,5 90,25 90,75 50,95 10,75 10,25"
              fill="none"
              stroke="#00ffff"
              strokeWidth="2"
              className="opacity-70"
            />
            <polygon
              points="50,15 80,30 80,70 50,85 20,70 20,30"
              fill="none"
              stroke="#0080ff"
              strokeWidth="1"
              className="opacity-50"
            />
          </svg>
        </motion.div>

        <div className="text-cyan-600 text-xs font-mono">
          [ QUANTUM NEURAL INTERFACE LOADING... ]
        </div>
      </div>
    </div>
  );
};

export default LoadingScreen;
