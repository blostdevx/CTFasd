import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useCTF } from "../lib/stores/useCTF";

interface VideoPlayerProps {
  videoType: 'intro' | 'outro';
}

const VideoPlayer = ({ videoType }: VideoPlayerProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [canSkip, setCanSkip] = useState(false);
  const [showSkip, setShowSkip] = useState(false);
  const { setPhase } = useCTF();

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Allow skipping after 3 seconds
    const skipTimer = setTimeout(() => {
      setCanSkip(true);
      setShowSkip(true);
    }, 3000);

    const handleVideoEnd = () => {
      if (videoType === 'intro') {
        setPhase('main_game');
      } else {
        setPhase('credits');
      }
    };

    const handleVideoError = () => {
      console.warn(`${videoType} video failed to load, skipping...`);
      handleVideoEnd();
    };

    video.addEventListener('ended', handleVideoEnd);
    video.addEventListener('error', handleVideoError);

    // Auto-play if available
    video.play().catch(() => {
      console.warn("Video autoplay prevented, showing manual controls");
    });

    return () => {
      clearTimeout(skipTimer);
      video.removeEventListener('ended', handleVideoEnd);
      video.removeEventListener('error', handleVideoError);
    };
  }, [videoType, setPhase]);

  const handleSkip = () => {
    if (canSkip) {
      if (videoType === 'intro') {
        setPhase('main_game');
      } else {
        setPhase('credits');
      }
    }
  };

  const handleKeyPress = (e: KeyboardEvent) => {
    if (e.key === 'Escape' || e.key === ' ') {
      handleSkip();
    }
  };

  useEffect(() => {
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [canSkip]);

  return (
    <div className="w-full h-full bg-black relative flex items-center justify-center">
      {/* Video placeholder with cyberpunk styling */}
      <div className="relative w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-900/30 to-purple-900/30">
        
        {/* Placeholder content for video */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center space-y-6 p-8"
        >
          <div className="text-6xl font-bold text-cyan-400 mb-8 tracking-wider">
            {videoType === 'intro' ? 'NEXUS BREACH' : 'MISSION COMPLETE'}
          </div>
          
          <motion.div
            animate={{ 
              opacity: [0.5, 1, 0.5],
              scale: [0.98, 1.02, 0.98] 
            }}
            transition={{ duration: 2, repeat: Infinity }}
            className="text-2xl text-cyan-300 font-mono"
          >
            {videoType === 'intro' 
              ? 'INITIATING CITY GRID ACCESS...' 
              : 'NEXUS SYSTEMS SECURED...'
            }
          </motion.div>

          <div className="text-cyan-600 text-lg">
            {videoType === 'intro' 
              ? 'The city\'s neural network has been compromised. Navigate the 3D grid to capture all sectors.'
              : 'All sectors have been secured. The city is under your control.'
            }
          </div>

          {/* Fake video player controls */}
          <div className="mt-12 flex items-center justify-center space-x-4">
            <div className="w-4 h-4 bg-red-500 rounded-full animate-pulse" />
            <div className="text-cyan-400 font-mono text-sm">
              {videoType.toUpperCase()} SEQUENCE ACTIVE
            </div>
          </div>

          {/* Progress bar simulation */}
          <div className="w-96 mx-auto mt-8">
            <div className="w-full h-1 bg-gray-800 border border-cyan-500/30">
              <motion.div
                className="h-full bg-cyan-500"
                initial={{ width: 0 }}
                animate={{ width: "100%" }}
                transition={{ duration: 8, ease: "linear" }}
              />
            </div>
          </div>
        </motion.div>

        {/* Video element (hidden for now, will be used when actual videos are provided) */}
        <video
          ref={videoRef}
          className="absolute inset-0 w-full h-full object-cover opacity-0"
          muted
          playsInline
        >
          <source src={`/videos/${videoType}.mp4`} type="video/mp4" />
        </video>
      </div>

      {/* Skip button */}
      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: showSkip ? 1 : 0 }}
        onClick={handleSkip}
        disabled={!canSkip}
        className="absolute bottom-8 right-8 px-6 py-3 bg-cyan-900/50 border border-cyan-500 
                 text-cyan-400 hover:bg-cyan-800/50 hover:text-cyan-300 
                 transition-all duration-300 font-mono text-sm tracking-wider
                 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        [ SKIP - ESC ]
      </motion.button>

      {/* Auto-advance timer */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute top-8 right-8 text-cyan-600 font-mono text-sm"
      >
        AUTO-ADVANCE: {videoType === 'intro' ? '8s' : '6s'}
      </motion.div>
    </div>
  );
};

export default VideoPlayer;
