import React, { useState, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import { Particles } from './components/Particles';
import { Overlay } from './components/Overlay';
import { generateParticleConfig } from './services/geminiService';
import { ParticleConfig, DEFAULT_CONFIG, LoadingState } from './types';

function App() {
  const [config, setConfig] = useState<ParticleConfig>(DEFAULT_CONFIG);
  const [loadingState, setLoadingState] = useState<LoadingState>(LoadingState.IDLE);

  const handleAiGenerate = async (prompt: string) => {
    setLoadingState(LoadingState.GENERATING);
    try {
      const newConfig = await generateParticleConfig(prompt);
      setConfig(newConfig);
      setLoadingState(LoadingState.SUCCESS);
    } catch (error) {
      console.error(error);
      setLoadingState(LoadingState.ERROR);
    }
  };

  return (
    <div className="relative w-full h-screen bg-black">
      
      <Canvas
        camera={{ position: [0, 0, 12], fov: 60 }}
        dpr={[1, 2]} // Handle high-dpi screens
        gl={{ antialias: true, alpha: false }}
      >
        <color attach="background" args={['#050505']} />
        
        <Suspense fallback={null}>
          <group rotation={[0, 0, 0]}>
            <Particles config={config} />
          </group>
          
          <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
        </Suspense>

        <OrbitControls 
          enablePan={false} 
          enableZoom={true} 
          minDistance={2} 
          maxDistance={30}
          autoRotate={true}
          autoRotateSpeed={0.5}
        />
      </Canvas>

      <Overlay 
        config={config} 
        onConfigChange={setConfig} 
        onAiGenerate={handleAiGenerate}
        loadingState={loadingState}
      />
    </div>
  );
}

export default App;
