
import React, { memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAudio } from '../context/AudioContext';
import { Atom, Zap } from 'lucide-react';

const Powerboost: React.FC = () => {
  const { isPlaying, nuclearMode } = useAudio();
  const bioEase = [0.445, 0.05, 0.55, 0.95];

  return (
    <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none rounded-full overflow-hidden hardware-accelerated">
      
      {/* Dynamic Halo Glow */}
      <motion.div 
        animate={{ 
          opacity: isPlaying ? [0.1, 0.25, 0.1] : 0.05,
          scale: isPlaying ? [1, 1.25, 1] : 1,
        }}
        transition={{ duration: 5, repeat: Infinity, ease: bioEase }}
        className="absolute w-[85%] h-[85%] blur-[35px] rounded-full"
        style={{ background: nuclearMode ? 'radial-gradient(circle, rgba(239, 68, 68, 0.5) 0%, transparent 75%)' : 'radial-gradient(circle, var(--theme-accent) 0%, transparent 75%)' }}
      />

      {/* Main Signal Core - Fixed centering and rotation */}
      <motion.div
        animate={{ 
          rotate: isPlaying ? 360 : 0,
          scale: isPlaying ? [1, 1.05, 1] : 1
        }}
        transition={{ 
          rotate: { duration: 45, repeat: Infinity, ease: "linear" },
          scale: { duration: 6, repeat: Infinity, ease: bioEase }
        }}
        className="absolute w-full h-full mix-blend-overlay opacity-30 bg-center bg-no-repeat"
        style={{ 
          backgroundImage: "url('./mandala.png')", 
          backgroundSize: 'cover',
          filter: nuclearMode ? 'hue-rotate(-15deg) brightness(1.6)' : 'brightness(1.2)',
        }}
      />

      {/* Central Identity Spark */}
      <div className="relative flex items-center justify-center">
        <motion.div
          animate={{ 
            scale: isPlaying ? [1, 1.3, 1] : 1,
            opacity: isPlaying ? [0.7, 1, 0.7] : 0.4
          }}
          transition={{ duration: 3, repeat: Infinity, ease: bioEase }}
          className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center backdrop-blur-2xl shadow-2xl"
        >
            <div className={`w-2 h-2 rounded-full transition-colors ${nuclearMode ? 'bg-red-500 shadow-[0_0_12px_#ef4444]' : 'bg-mume-orange shadow-[0_0_12px_var(--theme-accent)]'}`} />
        </motion.div>
        
        {/* Orbital Activity */}
        <AnimatePresence>
          {isPlaying && (
            <motion.div
              initial={{ rotate: 0, opacity: 0 }}
              animate={{ rotate: 360, opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ rotate: { duration: 2.5, repeat: Infinity, ease: "linear" }, opacity: { duration: 0.5 } }}
              className={`absolute w-18 h-18 border border-dashed rounded-full ${nuclearMode ? 'border-red-500/30' : 'border-mume-orange/30'}`}
            />
          )}
        </AnimatePresence>
      </div>

      <div className="absolute bottom-8 flex flex-col items-center gap-1 opacity-50">
        <div className="flex items-center gap-1.5">
           <Zap size={8} className="text-mume-orange animate-pulse" />
           <span className="text-[6px] font-mono text-mume-orange tracking-[0.4em] font-bold uppercase">SIG_RESONANCE::ACTIVE</span>
        </div>
      </div>
    </div>
  );
};

export default memo(Powerboost);
