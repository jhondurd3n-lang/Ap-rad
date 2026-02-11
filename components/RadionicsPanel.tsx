
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Zap, Target, Cpu, Fingerprint, Timer, Info, 
  User, FileText, Upload, Activity, Layers
} from 'lucide-react';
import { useAudio } from '../context/AudioContext';
import { CREATOR_NAME } from '../constants';

type RateBase = '10' | '44' | '100' | '336';
type SessionType = '1M' | '6M' | 'PULSED';

interface DigitalWitness {
  name: string;
  type: 'image' | 'file';
  data: string;
}

const RadionicsPanel: React.FC = () => {
  const { isPlaying } = useAudio();
  
  const [base, setBase] = useState<RateBase>('44');
  const [energy, setEnergy] = useState(125);
  const [potency, setPotency] = useState(200);
  const [tuningDials, setTuningDials] = useState([30, 60, 45, 10, 80, 50]);
  const [isEnergized, setIsEnergized] = useState(false);
  
  const [sessionActive, setSessionActive] = useState(false);
  const [sessionMode, setSessionMode] = useState<SessionType>('1M');
  const [initialTime, setInitialTime] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isRubbing, setIsRubbing] = useState(false);
  const [stickDetected, setStickDetected] = useState<number | null>(null);

  const [witness, setWitness] = useState<DigitalWitness | null>(null);
  const [target, setTarget] = useState<DigitalWitness | null>(null);
  const [gatingPulse, setGatingPulse] = useState(false);

  const getResonancePoints = () => {
    switch(base) {
      case '10': return [1, 2, 3, 4, 5, 6];
      case '44': return [8, 16, 24, 32, 40, 44];
      case '100': return [10, 20, 30, 40, 50, 60];
      case '336': return [22, 58, 81, 15, 99, 42];
      default: return [0, 0, 0, 0, 0, 0];
    }
  };

  useEffect(() => {
    let timer: number;
    if (sessionActive && timeLeft > 0) {
      timer = window.setInterval(() => {
        setTimeLeft(prev => prev - 1);
        setGatingPulse(prev => !prev);
      }, 1000);
    } else if (timeLeft === 0 && sessionActive) {
      if (sessionMode === 'PULSED') {
        setTimeLeft(60); 
      } else {
        setSessionActive(false);
        setGatingPulse(false);
        window.dispatchEvent(new CustomEvent('apd-system-log', { detail: `BROADCAST_COMPLETE::BASE_${base}_SYNC` }));
      }
    }
    return () => clearInterval(timer);
  }, [sessionActive, timeLeft, sessionMode, base]);

  const handleStartSession = () => {
    if (sessionActive) {
      setSessionActive(false);
      return;
    }
    const duration = sessionMode === '1M' ? 60 : 360;
    setInitialTime(duration);
    setTimeLeft(duration);
    setSessionActive(true);
    window.dispatchEvent(new CustomEvent('apd-system-log', { detail: `INITIATE_TUNING::${base}_CORE_OPEN` }));
  };

  const handleFileUpload = (slot: 'witness' | 'target') => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*, .txt, .pdf, .doc, .docx';
    input.onchange = (e: any) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (re) => {
          const isImage = file.type.startsWith('image/');
          const data: DigitalWitness = { 
            name: file.name, 
            type: isImage ? 'image' : 'file', 
            data: re.target?.result as string 
          };
          if (slot === 'witness') setWitness(data);
          else setTarget(data);
          window.dispatchEvent(new CustomEvent('apd-system-log', { detail: `${slot.toUpperCase()}_UPLOAD::${file.name.toUpperCase()}` }));
        };
        reader.readAsDataURL(file);
      }
    };
    input.click();
  };

  const handleRubMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isRubbing) return;
    const points = getResonancePoints();
    const activeIdx = tuningDials.findIndex((val, i) => Math.abs(val - (points[i] * 1.5)) < 3);
    if (activeIdx !== -1) {
      setStickDetected(activeIdx);
      if ('vibrate' in navigator) navigator.vibrate(10);
    } else {
      setStickDetected(null);
    }
  };

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;
  const progress = sessionActive ? ((initialTime - timeLeft) / initialTime) * 100 : 0;

  return (
    <div className="flex flex-col gap-1.5 p-1 w-full max-w-[360px] mx-auto font-tech select-none h-full overflow-hidden">
      
      {/* 1. Header: Base & Frequency Status */}
      <div className="flex items-center justify-between px-2.5 py-1 bg-black/60 border border-white/5 rounded-lg shrink-0">
        <div className="flex items-center gap-1">
          <Layers size={8} className="text-mume-orange" />
          <div className="flex gap-0.5">
            {(['10', '44', '100', '336'] as RateBase[]).map(b => (
              <button 
                key={b} 
                onClick={() => setBase(b)}
                className={`text-[5.5px] font-bold px-1.5 py-0.5 rounded border transition-all ${base === b ? 'bg-mume-orange text-black border-mume-orange shadow-[0_0_5px_var(--theme-accent)]' : 'text-zinc-400 border-zinc-800'}`}
              >
                {b}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-1">
           <span className="text-[5.5px] font-mono text-mume-orange uppercase font-bold tracking-widest text-glow">Schumann Pulse</span>
           <div className={`w-1 h-1 rounded-full ${sessionActive && gatingPulse ? 'bg-mume-orange shadow-[0_0_5px_var(--theme-accent)]' : 'bg-zinc-800'}`} />
        </div>
      </div>

      {/* 2. Main Instrument Deck */}
      <div className="relative w-full bg-[#080808] border border-zinc-900 rounded-[1.5rem] p-2.5 shadow-2xl flex flex-col justify-between overflow-hidden shrink-0">
        <div className="absolute inset-0 bg-tech-grid opacity-5 pointer-events-none" />
        
        {/* Row 1: Plates & Central Control */}
        <div className="flex justify-between items-center gap-1.5 relative z-10">
          <div className="flex flex-col items-center gap-0.5 flex-1">
            <span className="text-[5px] uppercase tracking-widest text-mume-orange font-bold text-glow">Witness</span>
            <div onClick={() => handleFileUpload('witness')} className={`w-full aspect-[4/3] rounded-md border flex items-center justify-center relative overflow-hidden cursor-pointer ${witness ? 'border-mume-orange/50 bg-mume-orange/10' : 'bg-zinc-900/40 border-zinc-800'}`}>
               {witness ? <img src={witness.data} className="w-full h-full object-cover opacity-50" /> : <User size={10} className="opacity-20 text-white" />}
            </div>
          </div>

          <div className="flex-[2] flex justify-around items-center px-1 border-x border-white/5 mx-0.5 gap-0.5">
             <div className="flex flex-col items-center">
               <span className="text-[4px] uppercase font-bold text-mume-orange text-glow">Energy</span>
               <div className="relative w-7 h-7 bg-zinc-900 rounded-full border border-zinc-800">
                  <motion.div animate={{ rotate: (energy / 250) * 270 - 135 }} className="w-full h-full p-0.5"><div className="w-0.5 h-1.5 bg-mume-orange mx-auto rounded-full" /></motion.div>
                  <input type="range" min="0" max="250" value={energy} onChange={(e) => setEnergy(parseInt(e.target.value))} className="absolute inset-0 opacity-0 cursor-pointer" />
               </div>
               <span className="text-[6px] font-mono text-white font-bold text-glow-premium">{energy}</span>
             </div>
             <button onClick={() => setIsEnergized(!isEnergized)} className={`w-8 h-8 rounded-lg border flex flex-col items-center justify-center transition-all ${isEnergized ? 'bg-mume-orange border-mume-orange shadow-[0_0_15px_var(--theme-accent)] text-black' : 'bg-zinc-900 border-zinc-800 text-mume-orange'}`}>
                <Zap size={10} fill={isEnergized ? 'currentColor' : 'none'} />
                <span className="text-[4px] font-bold uppercase text-glow">Mag</span>
             </button>
             <div className="flex flex-col items-center">
               <span className="text-[4px] uppercase font-bold text-mume-orange text-glow">Potency</span>
               <div className="relative w-7 h-7 bg-zinc-900 rounded-full border border-zinc-800">
                  <motion.div animate={{ rotate: (potency / 999) * 270 - 135 }} className="w-full h-full p-0.5"><div className="w-0.5 h-1.5 bg-zinc-500 mx-auto rounded-full" /></motion.div>
                  <input type="range" min="0" max="999" value={potency} onChange={(e) => setPotency(parseInt(e.target.value))} className="absolute inset-0 opacity-0 cursor-pointer" />
               </div>
               <span className="text-[6px] font-mono text-white font-bold text-glow-premium">{potency}</span>
             </div>
          </div>

          <div className="flex flex-col items-center gap-0.5 flex-1">
            <span className="text-[4px] uppercase tracking-widest text-mume-orange font-bold text-glow">Target</span>
            <div onClick={() => handleFileUpload('target')} className={`w-full aspect-[4/3] rounded-md border flex items-center justify-center relative overflow-hidden cursor-pointer ${target ? 'border-mume-orange/50 bg-mume-orange/10' : 'bg-zinc-900/40 border-zinc-800'}`}>
               {target ? <img src={target.data} className="w-full h-full object-cover opacity-50" /> : <Target size={10} className="opacity-20 text-white" />}
            </div>
          </div>
        </div>

        {/* Row 2: Rubbing Plate */}
        <div className="flex justify-center my-1">
           <div 
              onMouseDown={() => setIsRubbing(true)} onMouseUp={() => { setIsRubbing(false); setStickDetected(null); }}
              onMouseMove={handleRubMove} onTouchStart={() => setIsRubbing(true)} onTouchEnd={() => { setIsRubbing(false); setStickDetected(null); }}
              onTouchMove={handleRubMove}
              className={`w-24 aspect-[4/1] rounded-lg border transition-all flex items-center justify-center relative overflow-hidden ${isRubbing ? 'bg-mume-orange/20 border-mume-orange shadow-[0_0_10px_var(--theme-accent)]' : 'bg-zinc-900 border-zinc-800'}`}
           >
              <Fingerprint size={10} className={isRubbing ? 'text-white' : 'text-mume-orange/40'} />
              <span className={`absolute bottom-0.5 text-[3.5px] font-bold tracking-[0.2em] uppercase transition-colors ${isRubbing ? 'text-white' : 'text-zinc-600'}`}>STICK PAD SENSOR</span>
           </div>
        </div>

        {/* Row 3: Tuning Dials */}
        <div className="grid grid-cols-6 gap-0.5 pt-1.5 border-t border-white/5">
           {[0, 1, 2, 3, 4, 5].map(idx => (
             <div key={idx} className="flex flex-col items-center gap-0.5">
               <div className={`relative w-8 h-8 bg-zinc-900 rounded-full flex items-center justify-center border transition-all ${stickDetected === idx ? 'border-mume-orange shadow-[0_0_10px_rgba(255,107,0,0.6)]' : 'border-zinc-800'}`}>
                  <motion.div animate={{ rotate: (tuningDials[idx] / 100) * 300 - 150 }} className="w-full h-full p-0.5"><div className="w-0.5 h-1.5 bg-mume-orange mx-auto rounded-full" /></motion.div>
                  <input type="range" min="0" max="100" value={tuningDials[idx]} onChange={(e) => { const nd = [...tuningDials]; nd[idx] = parseInt(e.target.value); setTuningDials(nd); }} className="absolute inset-0 opacity-0 cursor-pointer" />
               </div>
               <span className={`text-[5px] font-mono font-bold uppercase transition-colors ${stickDetected === idx ? 'text-mume-orange text-glow' : 'text-zinc-600'}`}>R_{idx + 1}</span>
             </div>
           ))}
        </div>
      </div>

      {/* 3. Session Control Block */}
      <div className="flex flex-col gap-1.5 shrink-0 px-0.5">
        <div className="flex gap-1.5">
           <div className="flex-1 grid grid-cols-3 gap-0.5 p-0.5 bg-black/40 border border-white/5 rounded-lg">
              {(['1M', '6M', 'PULSED'] as SessionType[]).map(m => (
                <button key={m} onClick={() => setSessionMode(m)} className={`text-[6px] font-bold py-1 rounded transition-all font-tech tracking-widest ${sessionMode === m ? 'bg-zinc-800 text-mume-orange text-glow' : 'text-zinc-500'}`}>{m}</button>
              ))}
           </div>
           <div className="flex-[0.5] bg-zinc-900/60 border border-white/5 rounded-lg p-0.5 flex flex-col items-center justify-center">
              <span className="text-[13px] font-mono font-bold text-white leading-none tracking-tight text-glow-premium">{formatTime(timeLeft)}</span>
              <span className="text-[4px] text-mume-orange font-bold uppercase tracking-widest mt-0.5 text-glow">Time</span>
           </div>
        </div>

        <button 
          onClick={handleStartSession}
          className={`w-full py-3 rounded-xl font-tech font-bold uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-2 text-[10px] shadow-lg ${sessionActive ? 'bg-red-600 text-white border border-red-400 shadow-[0_0_20px_rgba(239,68,68,0.4)]' : 'bg-mume-orange text-black border border-white/20'}`}
        >
          <Zap size={12} fill="currentColor" className={sessionActive ? "animate-pulse" : ""} />
          <span className={sessionActive ? "text-glow" : ""}>{sessionActive ? 'INTERRUPT BROADCAST' : 'INITIATE MANIFESTATION'}</span>
        </button>
      </div>

      {/* 4. Progress Bar */}
      <div className="px-1 shrink-0 h-4 flex items-center">
         <div className="w-full h-2 bg-zinc-900/80 rounded-full border border-white/5 relative overflow-hidden shadow-inner">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              className="absolute inset-y-0 left-0 bg-gradient-to-r from-mume-orange/60 to-mume-orange shadow-[0_0_15px_var(--theme-accent)] rounded-full"
            />
         </div>
      </div>

      {/* 5. Mini Protocol Intel Box */}
      <div className="p-2 bg-white/[0.03] border border-mume-orange/20 rounded-xl flex items-start gap-1.5 shrink-0 shadow-lg">
        <Info size={8} className="text-mume-orange shrink-0 mt-0.5" />
        <div className="flex flex-col min-w-0">
          <span className="text-[7px] font-bold uppercase tracking-widest text-white leading-none mb-0.5">Arch Intel: <span className="text-mume-orange text-glow">{CREATOR_NAME}</span></span>
          <p className="text-[6.5px] font-mono text-zinc-300 uppercase tracking-tight line-clamp-2 leading-tight font-bold">
             {base === '10' && "PHYSICAL FOCUS. ANALYZE WITNESS ON INPUT. SET ENERGY TO 90%."}
             {base === '44' && "EMOTIONAL TUNING. RATES ASCENDING ORDER LOGIC. MANIFEST IN 20M."}
             {base === '336' && "MENTAL RESONANCE. CASCADE DIALS WITH ZERO VOID PROTECTION."}
             {base === '100' && "HIERONYMUS LEGACY. 3.6 DEGREE SHAPING. INTENSITY BALANCE MODE."}
          </p>
        </div>
      </div>

      {/* 6. Footer Signature */}
      <div className="mt-auto py-0.5 flex justify-center opacity-60 shrink-0">
         <span className="text-[6px] font-mono text-zinc-400 uppercase tracking-[0.4em] font-bold">RADIONIC_OS_HD // ARCHITECT::<span className="text-mume-orange">{CREATOR_NAME}</span></span>
      </div>
    </div>
  );
};

export default RadionicsPanel;
