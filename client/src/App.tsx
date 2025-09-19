import { Canvas } from "@react-three/fiber";
import { Suspense, useEffect, useState } from "react";
import { KeyboardControls } from "@react-three/drei";
import { useAudio } from "./lib/stores/useAudio";
import { useCTF } from "./lib/stores/useCTF";
import { initWebSocket } from "./lib/websocket";
import "@fontsource/inter";
import "./styles/cyberpunk.css";

// Import components
import LoginTerminal from "./components/LoginTerminal";
import LoadingScreen from "./components/LoadingScreen";
import VideoPlayer from "./components/VideoPlayer";
import City3D from "./components/City3D";
import HintsPanel from "./components/HintsPanel";
import FlagSubmission from "./components/FlagSubmission";
import CreditsScreen from "./components/CreditsScreen";
import AdminPanel from "./components/AdminPanel";
import AudioControls from "./components/AudioControls";

// Control mappings for 3D navigation
const controls = [
  { name: "forward", keys: ["KeyW", "ArrowUp"] },
  { name: "backward", keys: ["KeyS", "ArrowDown"] },
  { name: "leftward", keys: ["KeyA", "ArrowLeft"] },
  { name: "rightward", keys: ["KeyD", "ArrowRight"] },
  { name: "interact", keys: ["KeyE", "Space"] },
  { name: "escape", keys: ["Escape"] },
];

function App() {
  const { 
    phase, 
    isAuthenticated, 
    isAdmin, 
    initializeAudio,
    selectedSector,
    showFlagSubmission 
  } = useCTF();
  
  const { setBackgroundMusic, setHitSound, setSuccessSound } = useAudio();

  useEffect(() => {
    // Initialize WebSocket connection
    initWebSocket();

    // Initialize audio
    initializeAudio();

    // Load audio files
    const bgMusic = new Audio('/sounds/background.mp3');
    bgMusic.loop = true;
    bgMusic.volume = 0.3;
    setBackgroundMusic(bgMusic);

    const hitSound = new Audio('/sounds/hit.mp3');
    hitSound.volume = 0.5;
    setHitSound(hitSound);

    const successSound = new Audio('/sounds/success.mp3');
    successSound.volume = 0.7;
    setSuccessSound(successSound);

  }, [setBackgroundMusic, setHitSound, setSuccessSound, initializeAudio]);

  // Render different phases of the CTF
  const renderPhase = () => {
    if (!isAuthenticated) {
      return <LoginTerminal />;
    }

    switch (phase) {
      case 'loading':
        return <LoadingScreen />;
      
      case 'intro_video':
        return <VideoPlayer videoType="intro" />;
      
      case 'main_game':
        return (
          <div className="w-full h-full relative">
            <KeyboardControls map={controls}>
              <Canvas
                shadows
                camera={{
                  position: [0, 15, 20],
                  fov: 45,
                  near: 0.1,
                  far: 1000
                }}
                gl={{
                  antialias: true,
                  powerPreference: "high-performance"
                }}
                className="bg-black"
              >
                <color attach="background" args={["#000810"]} />
                
                {/* Cyberpunk lighting */}
                <ambientLight intensity={0.2} color="#0080ff" />
                <directionalLight 
                  position={[10, 10, 5]} 
                  intensity={0.5} 
                  color="#00ffff"
                  castShadow
                />
                <pointLight position={[-10, 10, -10]} intensity={0.3} color="#ff0080" />
                
                <Suspense fallback={null}>
                  <City3D />
                </Suspense>
              </Canvas>
              
              <HintsPanel />
              
              {showFlagSubmission && selectedSector && (
                <FlagSubmission />
              )}
            </KeyboardControls>
            
            {isAdmin && <AdminPanel />}
          </div>
        );
      
      case 'outro_video':
        return <VideoPlayer videoType="outro" />;
      
      case 'credits':
        return <CreditsScreen />;
      
      default:
        return <LoginTerminal />;
    }
  };

  return (
    <div className="w-screen h-screen overflow-hidden bg-black text-cyan-400 font-mono">
      {renderPhase()}
      {isAuthenticated && <AudioControls />}
    </div>
  );
}

export default App;
