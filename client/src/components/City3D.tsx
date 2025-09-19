import { useRef, useMemo, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Text, useKeyboardControls } from "@react-three/drei";
import { useCTF } from "../lib/stores/useCTF";
import { useAudio } from "../lib/stores/useAudio";
import * as THREE from "three";
// Using Three.js objects directly for 3D motion instead of framer-motion-3d

interface BuildingProps {
  position: [number, number, number];
  height: number;
  width: number;
  depth: number;
  color: string;
  sectorId: string;
  isHacked: boolean;
  isSelected: boolean;
  onClick: () => void;
}

const Building = ({ position, height, width, depth, color, sectorId, isHacked, isSelected, onClick }: BuildingProps) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    if (!meshRef.current) return;
    
    // Glowing effect animation
    const time = state.clock.getElapsedTime();
    const intensity = isHacked ? 0.3 : (hovered || isSelected) ? 0.8 : 0.5;
    
    // Animate building with subtle floating effect
    meshRef.current.position.y = position[1] + (isHacked ? 0 : Math.sin(time + position[0]) * 0.1);
    
    if (meshRef.current.material instanceof THREE.MeshStandardMaterial) {
      meshRef.current.material.emissive.setHex(
        isHacked ? 0x330000 : hovered || isSelected ? 0x004466 : 0x002233
      );
      meshRef.current.material.emissiveIntensity = intensity;
    }
  });

  return (
    <group>
      <mesh
        ref={meshRef}
        position={position}
        onClick={onClick}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial 
          color={isHacked ? "#660000" : color}
          transparent
          opacity={isHacked ? 0.3 : 0.8}
          emissive={isHacked ? "#330000" : "#002233"}
          wireframe={hovered || isSelected}
        />
      </mesh>
      
      {/* Sector label */}
      <Text
        position={[position[0], position[1] + height/2 + 1, position[2]]}
        fontSize={0.8}
        color={isHacked ? "#ff4444" : "#00ffff"}
        anchorX="center"
        anchorY="middle"
      >
        {sectorId}
        {isHacked && " [HACKED]"}
      </Text>
      
      {/* Neon grid lines for hovered buildings */}
      {(hovered || isSelected) && !isHacked && (
        <>
          {/* Top grid */}
          <lineSegments position={[position[0], position[1] + height/2 + 0.1, position[2]]}>
            <edgesGeometry args={[new THREE.PlaneGeometry(width, depth)]} />
            <lineBasicMaterial color="#00ffff" />
          </lineSegments>
          
          {/* Side glow effect */}
          <mesh position={position}>
            <boxGeometry args={[width + 0.2, height + 0.2, depth + 0.2]} />
            <meshBasicMaterial 
              color="#00ffff" 
              transparent 
              opacity={0.1}
              side={THREE.BackSide}
            />
          </mesh>
        </>
      )}
    </group>
  );
};

const City3D = () => {
  const { 
    cityData, 
    hackedSectors, 
    selectedSector, 
    setSelectedSector, 
    setShowFlagSubmission,
    ipAddress 
  } = useCTF();
  
  const { playHit } = useAudio();
  const groupRef = useRef<THREE.Group>(null);
  const { camera } = useThree();
  
  // Keyboard controls
  const [subscribeKeys, getKeys] = useKeyboardControls();

  // Generate city layout
  const buildings = useMemo(() => {
    const buildingsArray = [];
    const gridSize = 8;
    const spacing = 6;
    
    for (let x = 0; x < gridSize; x++) {
      for (let z = 0; z < gridSize; z++) {
        const sectorId = `S${x.toString().padStart(2, '0')}_${z.toString().padStart(2, '0')}`;
        const height = Math.random() * 8 + 4;
        const width = Math.random() * 2 + 2;
        const depth = Math.random() * 2 + 2;
        
        buildingsArray.push({
          id: sectorId,
          position: [
            (x - gridSize/2) * spacing,
            height/2,
            (z - gridSize/2) * spacing
          ] as [number, number, number],
          height,
          width,
          depth,
          color: `hsl(${180 + Math.random() * 60}, 70%, 50%)`, // Cyan to blue range
        });
      }
    }
    
    return buildingsArray;
  }, []);

  // Camera controls
  useFrame(() => {
    const { forward, backward, leftward, rightward } = getKeys();
    
    const moveSpeed = 0.5;
    if (forward) camera.position.z -= moveSpeed;
    if (backward) camera.position.z += moveSpeed;
    if (leftward) camera.position.x -= moveSpeed;
    if (rightward) camera.position.x += moveSpeed;
    
    // Keep camera within bounds
    camera.position.x = THREE.MathUtils.clamp(camera.position.x, -30, 30);
    camera.position.z = THREE.MathUtils.clamp(camera.position.z, -30, 30);
    camera.position.y = THREE.MathUtils.clamp(camera.position.y, 5, 25);
  });

  const handleBuildingClick = (sectorId: string) => {
    if (hackedSectors.includes(sectorId)) return;
    
    playHit();
    setSelectedSector(sectorId);
    setShowFlagSubmission(true);
  };

  return (
    <group ref={groupRef}>
      {/* Ground plane with neon grid */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]} receiveShadow>
        <planeGeometry args={[100, 100]} />
        <meshStandardMaterial 
          color="#001122" 
          transparent 
          opacity={0.8}
          emissive="#002244"
          emissiveIntensity={0.2}
        />
      </mesh>
      
      {/* Grid lines */}
      <gridHelper args={[100, 20, "#004466", "#002233"]} position={[0, -0.4, 0]} />
      
      {/* Buildings */}
      {buildings.map((building) => (
        <Building
          key={building.id}
          position={building.position}
          height={building.height}
          width={building.width}
          depth={building.depth}
          color={building.color}
          sectorId={building.id}
          isHacked={hackedSectors.includes(building.id)}
          isSelected={selectedSector === building.id}
          onClick={() => handleBuildingClick(building.id)}
        />
      ))}
      
      {/* Floating IP address display */}
      <Text
        position={[0, 20, -15]}
        fontSize={2}
        color="#00ffff"
        anchorX="center"
        anchorY="middle"
      >
        TARGET IP: {ipAddress}
      </Text>
      
      {/* Atmospheric particles */}
      {[...Array(50)].map((_, i) => (
        <mesh key={i} position={[
          (Math.random() - 0.5) * 100,
          Math.random() * 30 + 5,
          (Math.random() - 0.5) * 100
        ]}>
          <sphereGeometry args={[0.1]} />
          <meshBasicMaterial 
            color="#00ffff" 
            transparent 
            opacity={Math.random() * 0.5 + 0.2}
          />
        </mesh>
      ))}
      
      {/* Ambient data streams */}
      {[...Array(10)].map((_, i) => (
        <group key={`stream-${i}`}>
          <Text
            position={[
              (Math.random() - 0.5) * 60,
              Math.random() * 15 + 10,
              (Math.random() - 0.5) * 60
            ]}
            fontSize={0.3}
            color="#006666"
            anchorX="center"
            anchorY="middle"
          >
            {Math.random().toString(16).substr(2, 8).toUpperCase()}
          </Text>
        </group>
      ))}
    </group>
  );
};

export default City3D;
