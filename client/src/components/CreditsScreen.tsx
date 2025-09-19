import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useCTF } from "../lib/stores/useCTF";

const CreditsScreen = () => {
  const [currentSection, setCurrentSection] = useState(0);
  const [showFinalMessage, setShowFinalMessage] = useState(false);
  const { hackedSectors, totalSectors, finalStats } = useCTF();

  const creditsSections = [
    {
      title: "MISSION COMPLETE",
      content: [
        "NEXUS CITY GRID SECURED",
        `SECTORS CAPTURED: ${hackedSectors.length}/${totalSectors}`,
        `SUCCESS RATE: ${Math.round((hackedSectors.length / totalSectors) * 100)}%`,
        "",
        "NEURAL PATHWAYS ESTABLISHED",
        "QUANTUM ENCRYPTION BYPASSED",
        "CITY SYSTEMS UNDER CONTROL"
      ]
    },
    {
      title: "STATISTICS",
      content: finalStats ? [
        `TIME ELAPSED: ${finalStats.timeElapsed}`,
        `TOTAL ATTEMPTS: ${finalStats.totalAttempts}`,
        `HINTS RECEIVED: ${finalStats.hintsReceived}`,
        `DIFFICULTY: ${finalStats.difficulty}`,
        "",
        "PERFORMANCE METRICS:",
        `» Speed Bonus: ${finalStats.speedBonus ? 'AWARDED' : 'NOT AWARDED'}`,
        `» Perfect Score: ${finalStats.perfectScore ? 'YES' : 'NO'}`,
        `» Final Rating: ${finalStats.rating}/5 STARS`
      ] : [
        "CALCULATING PERFORMANCE...",
        "ANALYZING NEURAL PATTERNS...",
        "GENERATING REPORT..."
      ]
    },
    {
      title: "CTF ORGANIZERS",
      content: [
        "NEURAL NETWORK ARCHITECTS:",
        "",
        "» SYSTEM ADMIN: [CLASSIFIED]",
        "» SECURITY LEAD: [CLASSIFIED]", 
        "» CHALLENGE DESIGNER: [CLASSIFIED]",
        "» INFRASTRUCTURE: [CLASSIFIED]",
        "",
        "SPECIAL THANKS TO ALL PARTICIPANTS",
        "FOR TESTING THE NEXUS GRID DEFENSES"
      ]
    },
    {
      title: "ACKNOWLEDGMENTS",
      content: [
        "POWERED BY:",
        "",
        "» QUANTUM NEURAL NETWORKS",
        "» CYBERPUNK AESTHETICS ENGINE",
        "» WATCH DOGS INSPIRATION",
        "» REACT THREE FIBER",
        "» FRAMER MOTION",
        "",
        "AUDIO SYNTHESIS:",
        "» CYBERPUNK SOUNDSCAPES",
        "» NEURAL FEEDBACK LOOPS"
      ]
    },
    {
      title: "FINAL MESSAGE",
      content: [
        "THE NEXUS GRID HAS BEEN SECURED",
        "",
        "YOUR NEURAL PATTERNS HAVE BEEN",
        "PERMANENTLY INTEGRATED INTO THE",
        "CITY'S QUANTUM INFRASTRUCTURE",
        "",
        "YOU ARE NOW PART OF THE SYSTEM",
        "",
        "THANK YOU FOR PARTICIPATING",
        "IN PROJECT: NEURAL NEXUS"
      ]
    }
  ];

  useEffect(() => {
    const sectionTimer = setInterval(() => {
      setCurrentSection(prev => {
        if (prev >= creditsSections.length - 1) {
          setShowFinalMessage(true);
          clearInterval(sectionTimer);
          return prev;
        }
        return prev + 1;
      });
    }, 4000);

    return () => clearInterval(sectionTimer);
  }, [creditsSections.length]);

  return (
    <div className="w-full h-full bg-black relative overflow-hidden flex flex-col items-center justify-center">
      {/* Background effects */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900/20 via-purple-900/20 to-cyan-900/20" />
        
        {/* Moving particles */}
        {[...Array(30)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-cyan-400 rounded-full"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -window.innerHeight],
              opacity: [0, 1, 0],
            }}
            transition={{
              duration: Math.random() * 3 + 2,
              repeat: Infinity,
              delay: Math.random() * 3,
            }}
          />
        ))}
      </div>

      {/* Credits content */}
      <div className="relative z-10 text-center max-w-4xl px-8">
        <AnimatePresence mode="wait">
          {!showFinalMessage ? (
            <motion.div
              key={currentSection}
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -50 }}
              transition={{ duration: 0.8 }}
              className="space-y-8"
            >
              <motion.h1
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                className="text-4xl md:text-6xl font-bold text-cyan-400 mb-8 tracking-wider font-mono"
              >
                {creditsSections[currentSection]?.title}
              </motion.h1>
              
              <div className="space-y-4">
                {creditsSections[currentSection]?.content.map((line, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.2 }}
                    className={`font-mono ${
                      line.startsWith('»') 
                        ? 'text-cyan-300 text-lg' 
                        : line.includes(':') || line.includes('COMPLETE') || line.includes('STATISTICS')
                        ? 'text-cyan-400 text-xl font-bold'
                        : line === ''
                        ? 'h-4'
                        : 'text-cyan-300 text-lg'
                    }`}
                  >
                    {line}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-8"
            >
              <motion.div
                animate={{ 
                  textShadow: [
                    "0 0 5px #00ffff",
                    "0 0 20px #00ffff",
                    "0 0 5px #00ffff"
                  ]
                }}
                transition={{ duration: 2, repeat: Infinity }}
                className="text-6xl font-bold text-cyan-400 font-mono tracking-wider"
              >
                NEXUS SECURED
              </motion.div>
              
              <motion.div
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="text-2xl text-cyan-300 font-mono"
              >
                NEURAL LINK ESTABLISHED
              </motion.div>
              
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: [0, 1.2, 1] }}
                transition={{ delay: 2, duration: 0.8 }}
                className="mt-12"
              >
                <div className="w-24 h-24 mx-auto border-4 border-cyan-400 rounded-full flex items-center justify-center">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                    className="w-16 h-16 border-2 border-cyan-400 border-t-transparent rounded-full"
                  />
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Progress indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex space-x-2"
        >
          {creditsSections.map((_, index) => (
            <div
              key={index}
              className={`w-2 h-2 rounded-full transition-all duration-300 ${
                index <= currentSection ? 'bg-cyan-400' : 'bg-cyan-800'
              }`}
            />
          ))}
        </motion.div>
      </div>

      {/* Glitch effects */}
      <motion.div
        animate={{
          opacity: [0, 0.1, 0],
          x: [0, 5, -5, 0],
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          repeatType: "loop"
        }}
        className="absolute inset-0 bg-red-500/5 pointer-events-none"
      />
    </div>
  );
};

export default CreditsScreen;
