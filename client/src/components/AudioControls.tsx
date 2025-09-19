import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Volume2, VolumeX } from "lucide-react";
import { useAudio } from "../lib/stores/useAudio";

const AudioControls = () => {
  const { isMuted, toggleMute } = useAudio();
  const [showControls, setShowControls] = useState(true);

  // Hide controls after 5 seconds, show on mouse move
  useEffect(() => {
    let timer: NodeJS.Timeout;
    
    const handleMouseMove = () => {
      setShowControls(true);
      clearTimeout(timer);
      timer = setTimeout(() => setShowControls(false), 5000);
    };

    window.addEventListener('mousemove', handleMouseMove);
    
    // Initial timer
    timer = setTimeout(() => setShowControls(false), 5000);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      clearTimeout(timer);
    };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: showControls ? 1 : 0.3 }}
      transition={{ duration: 0.3 }}
      className="fixed bottom-4 left-4 z-50"
    >
      <motion.button
        onClick={toggleMute}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        className={`p-3 rounded-full border-2 transition-all duration-300 backdrop-blur-sm
          ${isMuted 
            ? 'bg-red-900/50 border-red-500 text-red-400 hover:bg-red-800/50' 
            : 'bg-cyan-900/50 border-cyan-500 text-cyan-400 hover:bg-cyan-800/50'
          }`}
        title={isMuted ? "Unmute Sound" : "Mute Sound"}
      >
        {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
      </motion.button>
    </motion.div>
  );
};

export default AudioControls;