import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../store';
import { Canvas, useFrame } from '@react-three/fiber';
import { Sphere, MeshDistortMaterial } from '@react-three/drei';

const questions = [
  { id: 'name', q: "What's the name of your startup?" },
  { id: 'problem', q: "What problem does it solve? Describe it in 1-2 sentences." },
  { id: 'stage', q: "What stage are you at?", options: ['idea', 'mvp', 'revenue', 'scaling'] },
  { id: 'monthlyRevenue', q: "What's your monthly revenue right now? (Or type 'Pre-revenue')" },
  { id: 'teamSize', q: "How many people are on your team?" },
  { id: 'goals', q: "What are your top 3 goals for the next 6 months? (Comma separated)" },
  { id: 'challenge', q: "What's your biggest challenge right now?" }
];

const GlowingOrb = ({ isTyping }: { isTyping: boolean }) => {
  const orbRef = useRef<any>(null);

  useFrame((state) => {
    if (orbRef.current) {
      orbRef.current.rotation.y += isTyping ? 0.05 : 0.01;
      orbRef.current.rotation.z += isTyping ? 0.02 : 0.005;
    }
  });

  return (
    <Sphere ref={orbRef} args={[1, 64, 64]} scale={isTyping ? 1.1 : 1}>
      <MeshDistortMaterial
        color={isTyping ? "#7B61FF" : "#00F5D4"}
        attach="material"
        distort={isTyping ? 0.6 : 0.3}
        speed={isTyping ? 5 : 1}
        roughness={0.2}
      />
    </Sphere>
  );
};

const Onboarding = () => {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [inputVal, setInputVal] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  
  const setStartupData = useAppStore(state => state.setStartupData);
  const navigate = useNavigate();

  const currentQ = questions[step];

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;
    if (inputVal) {
      setIsTyping(true);
      timeout = setTimeout(() => setIsTyping(false), 500);
    }
    return () => clearTimeout(timeout);
  }, [inputVal]);

  const handleNext = () => {
    if (!inputVal && !currentQ.options) return;
    
    const newAnswers = { ...answers, [currentQ.id]: inputVal };
    setAnswers(newAnswers);
    setInputVal('');

    if (step < questions.length - 1) {
      setStep(step + 1);
    } else {
      finalizeOnboarding(newAnswers);
    }
  };

  const handleOption = (val: string) => {
    const newAnswers = { ...answers, [currentQ.id]: val };
    setAnswers(newAnswers);
    if (step < questions.length - 1) {
      setStep(step + 1);
    } else {
      finalizeOnboarding(newAnswers);
    }
  };

  const finalizeOnboarding = (finalAnswers: any) => {
    setStartupData({
      name: finalAnswers.name || 'Unknown Startup',
      problem: finalAnswers.problem || 'Unknown Problem',
      stage: finalAnswers.stage || 'idea',
      monthlyRevenue: finalAnswers.monthlyRevenue || '0',
      teamSize: Number(finalAnswers.teamSize) || 1,
      goals: (finalAnswers.goals || '').split(',').map((s: string) => s.trim()),
      challenge: finalAnswers.challenge || 'None'
    });
    
    // Animate to dashboard
    navigate('/dashboard');
  };

  return (
    <div className="absolute inset-0 w-full h-full flex flex-col md:flex-row bg-[#0A0F1E] font-mono z-20">
      {/* 3D Orb Section */}
      <div className="flex-1 relative flex items-center justify-center pointer-events-none">
        <div className="absolute inset-0 overflow-hidden">
          <Canvas camera={{ position: [0, 0, 4] }}>
            <ambientLight intensity={0.5} />
            <directionalLight position={[10, 10, 5]} intensity={2} />
            <GlowingOrb isTyping={isTyping} />
          </Canvas>
        </div>
      </div>

      {/* Chat / Terminal Section */}
      <div className="w-full md:w-[500px] h-full bg-black/40 backdrop-blur-xl border-l border-white/10 p-8 flex flex-col pt-20">
        <div className="flex-1 overflow-y-auto mb-8">
          <div className="mb-8">
            <h1 className="text-3xl font-heading font-bold text-accent-teal mb-2">Initialize StartupOS</h1>
            <p className="text-white/50 text-sm">Synchronizing neural link with new founder...</p>
          </div>

          <div className="space-y-6">
            <AnimatePresence>
              {questions.slice(0, step + 1).map((q, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-2"
                >
                  <p className="text-accent-teal">&gt; {q.q}</p>
                  {i < step && (
                    <p className="text-white ml-4">{answers[q.id]}</p>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        {currentQ && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            className="mt-auto"
          >
            {currentQ.options ? (
              <div className="flex flex-wrap gap-2">
                {currentQ.options.map(opt => (
                  <button 
                    key={opt}
                    onClick={() => handleOption(opt)}
                    className="px-4 py-2 border border-white/20 rounded hover:bg-white/10 hover:border-accent-purple transition-all glow-purple hover:text-white text-white/70 uppercase text-xs"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex items-center gap-2 border-b border-white/30 pb-2">
                <span className="text-accent-teal font-bold animate-pulse">&gt;</span>
                <input 
                  type="text" 
                  autoFocus
                  value={inputVal}
                  onChange={e => setInputVal(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleNext()}
                  className="bg-transparent border-none outline-none flex-1 text-white placeholder-white/30"
                  placeholder="Type your answer..."
                />
              </div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default Onboarding;
