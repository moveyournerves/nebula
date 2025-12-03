import React, { useState } from 'react';
import { ParticleConfig, LoadingState } from '../types';
import { Sliders, Sparkles, Wand2, Maximize2, Minimize2, Loader2, Play } from 'lucide-react';

interface OverlayProps {
  config: ParticleConfig;
  onConfigChange: (config: ParticleConfig) => void;
  onAiGenerate: (prompt: string) => void;
  loadingState: LoadingState;
}

export const Overlay: React.FC<OverlayProps> = ({ config, onConfigChange, onAiGenerate, loadingState }) => {
  const [isOpen, setIsOpen] = useState(true);
  const [prompt, setPrompt] = useState("");

  const handleInputChange = (key: keyof ParticleConfig, value: any) => {
    onConfigChange({ ...config, [key]: value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (prompt.trim()) {
      onAiGenerate(prompt);
    }
  };

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-6">
      
      {/* Header */}
      <div className="pointer-events-auto flex justify-between items-start">
        <div className="bg-black/40 backdrop-blur-md p-4 rounded-xl border border-white/10 shadow-2xl">
           <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-purple-500 flex items-center gap-2">
             <Sparkles className="w-6 h-6 text-cyan-400" />
             Nebula AI
           </h1>
           <p className="text-xs text-gray-400 mt-1 uppercase tracking-widest">Interactive Particle System</p>
        </div>
      </div>

      {/* Main Controls Container */}
      <div className={`pointer-events-auto absolute right-6 top-6 bottom-6 w-80 flex flex-col transition-all duration-500 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-[calc(100%+24px)]'}`}>
        
        {/* Toggle Button */}
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className="absolute -left-12 top-0 bg-black/60 backdrop-blur text-white p-3 rounded-l-xl border-y border-l border-white/10 hover:bg-white/10 transition-colors"
        >
          {isOpen ? <Minimize2 size={20} /> : <Sliders size={20} />}
        </button>

        <div className="flex-1 bg-black/60 backdrop-blur-xl rounded-xl border border-white/10 shadow-2xl flex flex-col overflow-hidden">
          
          {/* Panel Header */}
          <div className="p-5 border-b border-white/10">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Sliders size={18} /> Configuration
            </h2>
            <div className="text-xs text-gray-400 mt-1 truncate">
              Current: <span className="text-white">{config.description}</span>
            </div>
          </div>

          {/* Scrollable Content */}
          <div className="flex-1 overflow-y-auto p-5 space-y-6">
            
            {/* Colors */}
            <div className="space-y-3">
              <label className="text-xs uppercase tracking-wider text-gray-500 font-bold">Theme Colors</label>
              <div className="flex gap-3">
                <div className="flex-1">
                   <input 
                     type="color" 
                     value={config.color1}
                     onChange={(e) => handleInputChange('color1', e.target.value)}
                     className="w-full h-10 rounded cursor-pointer bg-transparent border-none p-0"
                   />
                </div>
                <div className="flex-1">
                   <input 
                     type="color" 
                     value={config.color2}
                     onChange={(e) => handleInputChange('color2', e.target.value)}
                     className="w-full h-10 rounded cursor-pointer bg-transparent border-none p-0"
                   />
                </div>
              </div>
            </div>

            {/* Sliders */}
            <div className="space-y-5">
              <ControlSlider 
                label="Particle Count" 
                value={config.particleCount} 
                min={1000} max={30000} step={100}
                onChange={(v) => handleInputChange('particleCount', v)}
              />
               <ControlSlider 
                label="Movement Speed" 
                value={config.speed} 
                min={0} max={5} step={0.1}
                onChange={(v) => handleInputChange('speed', v)}
              />
               <ControlSlider 
                label="Noise Strength" 
                value={config.noiseStrength} 
                min={0} max={5} step={0.1}
                onChange={(v) => handleInputChange('noiseStrength', v)}
              />
               <ControlSlider 
                label="Dispersion" 
                value={config.dispersion} 
                min={1} max={15} step={0.5}
                onChange={(v) => handleInputChange('dispersion', v)}
              />
               <ControlSlider 
                label="Point Size" 
                value={config.pointSize} 
                min={0.1} max={5} step={0.1}
                onChange={(v) => handleInputChange('pointSize', v)}
              />
            </div>
          </div>

          {/* AI Generator Footer */}
          <div className="p-5 bg-white/5 border-t border-white/10">
             <label className="text-xs uppercase tracking-wider text-purple-400 font-bold mb-2 block flex items-center gap-2">
               <Wand2 size={12} />
               AI Generator
             </label>
             <form onSubmit={handleSubmit} className="relative">
               <input 
                 type="text" 
                 placeholder="e.g. 'Golden fireflies in a dark forest'"
                 value={prompt}
                 onChange={(e) => setPrompt(e.target.value)}
                 className="w-full bg-black/40 border border-white/20 rounded-lg py-3 px-4 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all"
                 disabled={loadingState === LoadingState.GENERATING}
               />
               <button 
                  type="submit"
                  disabled={loadingState === LoadingState.GENERATING || !prompt.trim()}
                  className="absolute right-2 top-2 p-1.5 bg-purple-600 hover:bg-purple-500 text-white rounded-md disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
               >
                 {loadingState === LoadingState.GENERATING ? <Loader2 size={16} className="animate-spin" /> : <Play size={16} className="ml-0.5" />}
               </button>
             </form>
             {loadingState === LoadingState.ERROR && (
               <p className="text-red-400 text-xs mt-2">Failed to generate. Try again.</p>
             )}
          </div>

        </div>
      </div>
      
      {/* Footer Instructions */}
      <div className="pointer-events-auto absolute bottom-6 left-6 text-gray-500 text-xs bg-black/20 backdrop-blur px-3 py-2 rounded-lg border border-white/5">
        <p>Interactive Canvas • Drag to rotate • Scroll to zoom</p>
      </div>

    </div>
  );
};

const ControlSlider: React.FC<{ label: string; value: number; min: number; max: number; step: number; onChange: (val: number) => void }> = ({ label, value, min, max, step, onChange }) => (
  <div>
    <div className="flex justify-between mb-1">
      <label className="text-xs text-gray-300 font-medium">{label}</label>
      <span className="text-xs text-gray-500 font-mono">{value}</span>
    </div>
    <input 
      type="range" 
      min={min} max={max} step={step} 
      value={value} 
      onChange={(e) => onChange(parseFloat(e.target.value))}
      className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-cyan-500 hover:accent-cyan-400"
    />
  </div>
);
