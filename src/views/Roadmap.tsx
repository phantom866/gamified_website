import React, { useRef, useState, useMemo, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Html, Line, Sphere, Sparkles } from '@react-three/drei';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '../store';
import { CheckCircle2, Circle, Bot } from 'lucide-react';
import * as THREE from 'three';

// Procedurally generate positions for nodes in a zig-zag ascending pattern
const generateNodePositions = (count: number) => {
  const positions: [number, number, number][] = [];
  for (let i = 0; i < count; i++) {
    positions.push([
      (i % 2 === 0 ? -1 : 1) * 2,
      i * 2 - (count),
      (Math.random() - 0.5) * 2
    ]);
  }
  return positions;
};

const MilestoneNode = ({ 
  position, 
  data, 
  isActive,
  onClick 
}: { 
  position: [number, number, number], 
  data: any,
  isActive: boolean,
  onClick: () => void 
}) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  
  const isCompleted = data.completed;
  
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.01;
    }
    if (ringRef.current && isActive) {
      ringRef.current.rotation.x += 0.02;
      ringRef.current.rotation.y += 0.02;
      const s = 1 + Math.sin(state.clock.elapsedTime * 4) * 0.1;
      ringRef.current.scale.set(s, s, s);
    }
  });

  return (
    <group position={position} onClick={(e) => { e.stopPropagation(); onClick(); }}>
      {/* Core Node */}
      <Sphere ref={meshRef} args={[0.5, 32, 32]}>
        <meshStandardMaterial 
          color={isCompleted ? "#00F5D4" : isActive ? "#FFD166" : "#4A5568"} 
          emissive={isCompleted ? "#00F5D4" : isActive ? "#FFD166" : "#000000"}
          emissiveIntensity={isCompleted ? 1.5 : isActive ? 1 : 0}
          roughness={0.2}
          metalness={0.8}
        />
      </Sphere>

      {/* Active Ring */}
      {isActive && (
        <mesh ref={ringRef}>
          <torusGeometry args={[0.8, 0.02, 16, 100]} />
          <meshBasicMaterial color="#FFD166" transparent opacity={0.6} />
        </mesh>
      )}

      {/* Particles on completion */}
      {isCompleted && <Sparkles count={20} scale={2} size={2} speed={0.4} opacity={0.5} color="#00F5D4" />}
      
      {/* Label */}
      <Html position={[0, -1, 0]} center className="pointer-events-none">
        <div className={`whitespace-nowrap px-3 py-1 rounded-full text-xs font-mono font-bold backdrop-blur-md border ${
          isCompleted ? 'bg-[#00F5D4]/20 border-[#00F5D4]/50 text-[#00F5D4]' : 
          isActive ? 'bg-[#FFD166]/20 border-[#FFD166]/50 text-[#FFD166]' : 
          'bg-white/10 border-white/20 text-white/50'
        }`}>
          {data.title}
        </div>
      </Html>
    </group>
  );
};

const FALLBACK_ROADMAP = [
  { id: '1', title: 'Validate Idea', description: 'Confirm market need.', month: 1, category: 'Product', completed: true, subtasks: [{ id: '1a', title: 'User Interviews', completed: true }] },
  { id: '2', title: 'Launch MVP', description: 'Basic features live.', month: 2, category: 'Product', completed: false, subtasks: [{ id: '2a', title: 'Deploy to Prod', completed: false }] },
  { id: '3', title: 'First 100 Users', description: 'Acquire early adopters.', month: 3, category: 'Growth', completed: false, subtasks: [] },
  { id: '4', title: 'Monetization via MRR', description: 'Hit $1k MRR.', month: 4, category: 'Finance', completed: false, subtasks: [] },
];

const Roadmap = () => {
  const roadmap = useAppStore(state => state.roadmap);
  const setRoadmap = useAppStore(state => state.setRoadmap);
  const startup = useAppStore(state => state.startup);
  const completeSubtask = useAppStore(state => state.completeSubtask);
  const addXP = useAppStore(state => state.addXP);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (roadmap.length === 0) {
      if (startup) {
        setIsLoading(true);
        fetch('/api/generate-roadmap', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ startup })
        })
          .then(r => r.json())
          .then(data => {
            if (data.roadmap) setRoadmap(data.roadmap);
            else throw new Error('No roadmap');
          })
          .catch(() => setRoadmap(FALLBACK_ROADMAP))
          .finally(() => setIsLoading(false));
      } else {
        setRoadmap(FALLBACK_ROADMAP);
      }
    }
  }, []);

  if (isLoading) return (
    <div className="w-full h-full flex items-center justify-center">
      <div className="text-accent-teal font-mono animate-pulse">Generating your roadmap with AI...</div>
    </div>
  );

  const positions = useMemo(() => generateNodePositions(roadmap.length), [roadmap.length]);

  const activeNodeIndex = roadmap.findIndex(m => !m.completed);
  const activeNodeId = activeNodeIndex >= 0 ? roadmap[activeNodeIndex].id : null;

  const selectedData = roadmap.find(m => m.id === selectedNode);

  return (
    <div className="w-full h-full relative group">
      <div className="absolute inset-0 z-0">
        <Canvas camera={{ position: [0, 0, 10], fov: 50 }}>
          <ambientLight intensity={0.5} />
          <pointLight position={[10, 10, 10]} intensity={1} />
          
          <OrbitControls 
            enablePan={false}
            minDistance={5}
            maxDistance={20}
            autoRotate
            autoRotateSpeed={0.5}
          />

          <group position={[0, roadmap.length / 2, 0]}>
            {/* Connection Lines */}
            {positions.map((pos, i) => {
              if (i === positions.length - 1) return null;
              const nextPos = positions[i + 1];
              const isPast = roadmap[i].completed;
              return (
                <Line 
                  key={`line-${i}`}
                  points={[pos, nextPos]} 
                  color={isPast ? "#00F5D4" : "#4A5568"} 
                  lineWidth={isActiveLine(roadmap, i) ? 3 : 1}
                  transparent 
                  opacity={isPast ? 0.6 : 0.2} 
                />
              );
            })}

            {/* Nodes */}
            {roadmap.map((milestone, i) => (
              <MilestoneNode 
                key={milestone.id}
                position={positions[i]}
                data={milestone}
                isActive={milestone.id === activeNodeId}
                onClick={() => setSelectedNode(milestone.id)}
              />
            ))}
          </group>
        </Canvas>
      </div>

      {/* UI Overlay for Node Details */}
      <AnimatePresence>
        {selectedNode && selectedData && (
          <motion.div 
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 50 }}
            className="absolute top-1/2 right-6 -translate-y-1/2 w-[350px] glass-panel border border-white/20 p-6 rounded-2xl z-10 bg-[#0A0F1E]/90"
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <div className="text-xs font-mono text-accent-purple mb-1">{selectedData.category.toUpperCase()} • MONTH {selectedData.month}</div>
                <h3 className="text-xl font-heading font-bold">{selectedData.title}</h3>
              </div>
              <button onClick={() => setSelectedNode(null)} className="text-white/50 hover:text-white">&times;</button>
            </div>
            
            <p className="text-sm text-white/70 mb-6">{selectedData.description}</p>
            
            <div className="space-y-3 mb-6">
              <h4 className="text-xs font-mono text-white/50">SUBTASKS</h4>
              {selectedData.subtasks.map(task => (
                <button 
                  key={task.id}
                  onClick={() => !task.completed && completeSubtask(selectedData.id, task.id)}
                  className={`w-full flex items-center gap-3 p-3 rounded-lg border text-left transition-all ${
                    task.completed 
                      ? 'bg-[#00F5D4]/10 border-[#00F5D4]/30 text-white/50 line-through' 
                      : 'bg-white/5 border-white/10 hover:border-accent-teal hover:bg-white/10'
                  }`}
                >
                  {task.completed ? <CheckCircle2 size={16} className="text-[#00F5D4]" /> : <Circle size={16} />}
                  <span className="text-sm">{task.title}</span>
                </button>
              ))}
              {selectedData.subtasks.length === 0 && (
                <div className="text-sm text-white/30 italic">No specific subtasks defined.</div>
              )}
            </div>

            <button className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-accent-purple/20 text-accent-purple hover:bg-accent-purple hover:text-white transition-all font-mono text-sm border border-accent-purple/30 glow-purple">
              <Bot size={16} /> Get AI Help with this
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="absolute top-6 left-6 pointer-events-none">
        <h2 className="text-2xl font-heading font-bold glow-teal text-white">Milestone Map</h2>
        <p className="text-sm text-white/50 font-mono mt-1">Drag to rotate • Scroll to zoom</p>
      </div>
    </div>
  );
};

// Helper
function isActiveLine(roadmap: any[], i: number): boolean {
  if (i >= roadmap.length - 1) return false;
  return roadmap[i].completed && !roadmap[i+1].completed;
}

export default Roadmap;
