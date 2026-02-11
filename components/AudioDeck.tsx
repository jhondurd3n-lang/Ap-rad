
import React, { useRef, useEffect, memo } from 'react';
import { 
  Play, Pause, Upload, SkipBack, SkipForward, X, Activity, Flame, Disc, Database, BookOpen, Settings as SettingsIcon,
  Zap, RefreshCw, Terminal as TerminalIcon, Repeat, Repeat1, Shuffle, ArrowRight, User,
  Loader2, Lock, ShieldAlert, Palette, Heart, Radio
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import TerminalOutput from './TerminalOutput';
import OperationsManual from './OperationsManual';
import DonationPanel from './DonationPanel';
import UpgradeModal from './UpgradeModal';
import Powerboost from './Powerboost'; 
import RadionicsPanel from './RadionicsPanel';
import { useAudio } from '../context/AudioContext';
import { APP_DISPLAY_NAME, CREATOR_NAME, UPDATE_URL } from '../constants';
import { Howler } from 'howler';
import { AudioFile, AppTheme, BackgroundType } from '../types';

const formatTime = (seconds: number) => {
    if (!Number.isFinite(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
};

const TrackItem = memo(({ track, isActive, isPlaying, onPlay, onExport }: { track: AudioFile, isActive: boolean, isPlaying: boolean, onPlay: () => void, onExport: () => void }) => {
  return (
    <motion.div 
        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} 
        onClick={onPlay} 
        className={`relative group p-3.5 rounded-2xl flex items-center justify-between border transition-all duration-300 active:scale-[0.97] cursor-pointer overflow-hidden ${isActive ? 'bg-mume-orange/10 border-mume-orange/50 shadow-[0_0_25px_rgba(255,107,0,0.1)]' : 'bg-white/[0.03] border-white/[0.05] hover:border-white/20'}`}
    >
        {isActive && <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-mume-orange shadow-[0_0_10px_var(--theme-accent)]" />}
        <div className="flex items-center gap-3 min-w-0">
            <div className={`w-9 h-9 rounded-lg flex items-center justify-center border transition-all ${isActive ? 'bg-mume-orange border-mume-orange text-black shadow-[0_0_10px_rgba(255,107,0,0.4)]' : 'bg-black border-white/10 text-zinc-400'}`}>
                <Disc size={16} className={isActive && isPlaying ? 'animate-spin-slow' : ''} />
            </div>
            <div className="flex flex-col min-w-0">
                <span className={`text-[12px] font-tech font-bold uppercase truncate tracking-wider leading-tight text-glow-premium ${isActive ? 'text-white' : 'text-zinc-200 group-hover:text-white'}`}>{track.name}</span>
                <div className="flex items-center gap-2 mt-1">
                  <span className={`text-[8px] font-mono uppercase tracking-[0.1em] font-bold ${isActive ? 'text-mume-orange text-glow' : 'text-zinc-500'}`}>SIGNAL: {isActive ? 'SYNCED' : 'READY'}</span>
                  {isActive && <div className="w-1.5 h-1.5 rounded-full bg-mume-orange animate-pulse shadow-[0_0_5px_var(--theme-accent)]" />}
                </div>
            </div>
        </div>
        <div className="flex items-center gap-2">
          {isActive && (
            <button 
              onClick={(e) => { e.stopPropagation(); onExport(); }} 
              className="p-2 bg-red-600/10 rounded-lg text-red-500/60 border border-red-600/20 transition-all active:scale-90"
            >
              <Lock size={12} />
            </button>
          )}
          {isActive && isPlaying && <Activity size={12} className="text-mume-orange animate-pulse" />}
        </div>
    </motion.div>
  );
});

const NavBtn = ({ active, onClick, icon: Icon, label }: { active: boolean, onClick: () => void, icon: any, label: string }) => {
  return (
    <motion.button 
      whileTap={{ scale: 0.92 }}
      onClick={onClick} 
      className={`relative flex-1 flex flex-col items-center justify-center gap-1.5 py-2.5 rounded-xl transition-all duration-500 ${active ? 'text-mume-orange' : 'text-zinc-500 hover:text-zinc-300'}`}
    >
      {active && <motion.div layoutId="nav-bg" className="absolute inset-0 bg-white/[0.05] rounded-xl -z-10" />}
      <Icon size={16} strokeWidth={active ? 2.5 : 2} className={`will-change-transform ${active ? 'filter drop-shadow-[0_0_5px_var(--theme-accent)]' : ''}`} />
      <span className={`text-[9px] font-tech font-bold uppercase tracking-[0.2em] transition-all ${active ? 'opacity-100 scale-105 text-glow' : 'opacity-60 scale-100'}`}>
        {label}
      </span>
    </motion.button>
  );
};

const AudioDeck: React.FC = () => {
  const {
    view, setView, playlist, isPlaying, currentTime, duration, nuclearMode, toggleNuclearMode, showTerminal, setShowTerminal, showDonation, setShowDonation,
    showUpgradeModal, setShowUpgradeModal, togglePlay, playTrack, nextTrack, prevTrack, seek, processFiles, currentTrack, analyser, clearPlaylist,
    isShuffle, toggleShuffle, repeatMode, toggleRepeat, isVisible, isProcessing, exportTrack, isOnline, aiState, toasts, removeToast,
    theme, setTheme, bgType, setBgType
  } = useAudio();

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dataBufferRef = useRef<Uint8Array | null>(null); 
  const rotRef = useRef(0);

  const themes: { id: AppTheme, label: string, color: string }[] = [
    { id: 'obsidian', label: 'Obsidian', color: '#FF6B00' },
    { id: 'cobalt', label: 'Cobalt', color: '#00f0ff' },
    { id: 'emerald', label: 'Emerald', color: '#10b981' },
    { id: 'amethyst', label: 'Amethyst', color: '#a855f7' },
    { id: 'crimson', label: 'Crimson', color: '#ef4444' }
  ];

  const backgrounds: { id: BackgroundType, label: string }[] = [
    { id: 'full', label: 'Mandala' },
    { id: 'grid', label: 'Matrix' },
    { id: 'clean', label: 'Void' }
  ];

  useEffect(() => {
    if (!analyser) return;
    analyser.smoothingTimeConstant = 0.85; 
    dataBufferRef.current = new Uint8Array(analyser.frequencyBinCount);
    
    let lastTime = 0;
    const loop = (time: number) => {
      if (!isVisible || document.hidden) { rafRef.current = requestAnimationFrame(loop); return; }
      const targetDelta = 16; 
      if (time - lastTime < targetDelta) { rafRef.current = requestAnimationFrame(loop); return; }
      lastTime = time;

      if (canvasRef.current && isPlaying && dataBufferRef.current) {
        const ctx = canvasRef.current.getContext('2d', { alpha: false });
        if (ctx) {
          ctx.fillStyle = '#020202'; ctx.fillRect(0, 0, 400, 400);
          analyser.getByteFrequencyData(dataBufferRef.current);
          rotRef.current += nuclearMode ? 0.02 : 0.008;
          ctx.save(); ctx.translate(200, 200); ctx.rotate(rotRef.current);
          ctx.strokeStyle = 'var(--theme-accent)'; ctx.lineWidth = 1.2; ctx.lineJoin = 'round';
          ctx.beginPath();
          const bins = 32; 
          for (let i = 0; i < bins; i++) {
            const val = dataBufferRef.current[i * 2] || 0;
            const r = 90 + (val / 180 * (nuclearMode ? 70 : 35));
            const angle = (i / bins) * Math.PI * 2;
            const x = Math.cos(angle) * r, y = Math.sin(angle) * r;
            if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.closePath(); ctx.stroke(); 
          ctx.globalAlpha = 0.08; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 110, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
        }
      } else if (canvasRef.current && !isPlaying) {
          const ctx = canvasRef.current.getContext('2d', { alpha: false });
          if (ctx) { ctx.fillStyle = '#020202'; ctx.fillRect(0, 0, 400, 400); }
      }
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [isPlaying, nuclearMode, analyser, isVisible]);

  return (
    <>
      <div className="fixed inset-0 bg-[#020202] flex flex-col h-[100dvh] overflow-hidden select-none text-white font-sans hardware-accelerated">
        {/* Toast Layer */}
        <div className="fixed top-[max(1.2rem,env(safe-area-inset-top))] left-1/2 -translate-x-1/2 z-[3000] w-full max-w-[340px] px-6 pointer-events-none">
          <AnimatePresence>
            {toasts.map(toast => (
              <motion.div 
                key={toast.id}
                initial={{ opacity: 0, y: -20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className={`mb-2 p-3.5 rounded-2xl border backdrop-blur-xl shadow-2xl flex items-center gap-3 pointer-events-auto ${toast.type === 'error' ? 'bg-red-900/70 border-red-500/50 text-red-100' : 'bg-black/90 border-mume-orange/50 text-white'}`}
              >
                {toast.type === 'error' ? <Lock size={14} className="shrink-0" /> : <Activity size={14} className="shrink-0" />}
                <span className="text-[10px] font-tech font-bold uppercase tracking-widest text-glow-premium">{toast.message}</span>
                <button onClick={() => removeToast(toast.id)} className="ml-auto p-1 opacity-40 hover:opacity-100"><X size={14} /></button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        <header className="pt-[max(1rem,env(safe-area-inset-top))] px-5 pb-4 shrink-0 z-40 bg-black/40 backdrop-blur-md border-b border-white/[0.05] flex items-center justify-between">
            <div className="flex flex-col">
                <div className="flex items-center gap-1.5 mb-1 opacity-90">
                   <span className="text-[9px] font-mono text-mume-orange uppercase tracking-[0.2em] font-bold leading-none text-glow">OS_14.8.1</span>
                   <div className={`w-1 h-1 rounded-full ${isOnline ? 'bg-mume-orange animate-pulse shadow-[0_0_5px_var(--theme-accent)]' : 'bg-zinc-800'}`} />
                </div>
                <h1 className="text-[12px] font-tech font-bold text-white uppercase tracking-[0.15em] flex items-center gap-2 text-glow-premium">
                  <div className={`w-1.5 h-1.5 rounded-full ${isOnline ? 'bg-mume-orange shadow-[0_0_5px_var(--theme-accent)]' : 'bg-zinc-600'}`} />
                  {APP_DISPLAY_NAME}
                </h1>
            </div>
            <div className="flex gap-2 items-center">
                <motion.button 
                  whileTap={{ scale: 0.9 }} 
                  onClick={() => fileInputRef.current?.click()} 
                  className={`p-2 bg-white/[0.05] text-zinc-300 rounded-lg border border-white/[0.1] active:text-white active:bg-white/[0.1] transition-all ${isProcessing ? 'animate-pulse' : ''}`}
                  disabled={isProcessing}
                >
                  {isProcessing ? <Loader2 size={14} className="animate-spin text-mume-orange" /> : <Upload size={14} />}
                </motion.button>
                <motion.button whileTap={{ scale: 0.9 }} onClick={() => setShowTerminal(!showTerminal)} className={`p-2 rounded-lg border transition-all ${showTerminal ? 'bg-mume-orange text-black border-mume-orange shadow-[0_0_15px_rgba(255,107,0,0.3)]' : 'bg-white/[0.05] border-white/[0.1] text-mume-orange'}`}><TerminalIcon size={14} /></motion.button>
            </div>
        </header>

        <main className="flex-1 relative flex flex-col overflow-hidden bg-tech-grid bg-[size:40px_40px]">
          <AnimatePresence mode="wait">
            {view === 'library' && (
              <motion.div key="lib" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 flex flex-col pt-6">
                  <div className="flex items-center justify-between px-5 mb-6">
                      <div className="flex flex-col">
                        <span className="text-[11px] font-tech font-bold text-mume-orange uppercase tracking-[0.2em] text-glow">Signal Vault</span>
                        <span className="text-[9px] font-mono text-white uppercase tracking-widest mt-1 font-bold text-glow-premium">NODES: {playlist.length}</span>
                      </div>
                      {playlist.length > 0 && (
                        <button onClick={() => { if(confirm("VOID_ALL_CACHE?")) clearPlaylist(); }} className="px-4 py-2 bg-red-600/10 border border-red-600/30 rounded-lg text-[10px] font-tech font-bold text-red-500 uppercase tracking-widest active:scale-95 shadow-lg shadow-red-900/10 text-glow">Void Vault</button>
                      )}
                  </div>
                  <div className="flex-1 overflow-y-auto custom-scrollbar px-5 pb-24 space-y-2.5 overscroll-contain">
                      {playlist.length === 0 ? (
                          <div className="h-full flex flex-col items-center justify-center opacity-20 gap-4">
                              <Database size={40} strokeWidth={1} className="text-mume-orange" />
                              <p className="text-[11px] font-tech uppercase tracking-[0.4em] font-bold text-mume-orange text-glow">No Signal Detected</p>
                          </div>
                      ) : (
                        playlist.map((track) => (
                          <TrackItem key={track.dbId} track={track} isActive={currentTrack?.dbId === track.dbId} isPlaying={isPlaying} onPlay={() => playTrack(track)} onExport={() => exportTrack(track)} />
                        ))
                      )}
                  </div>
              </motion.div>
            )}

            {view === 'player' && (
              <motion.div key="player" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 flex flex-col items-center justify-center px-6 pb-20 pt-4">
                  <div className="relative w-full aspect-square max-w-[260px] flex items-center justify-center mb-8">
                      <canvas ref={canvasRef} width={400} height={400} className="absolute inset-0 w-full h-full opacity-30 pointer-events-none" />
                      <div className={`w-48 h-48 sm:w-52 sm:h-52 rounded-full border transition-all duration-1000 flex items-center justify-center ${nuclearMode ? 'border-red-600 shadow-[0_0_50px_rgba(239,68,68,0.2)]' : 'border-white/[0.08]'}`}>
                          <div className="w-[calc(100%-12px)] h-[calc(100%-12px)] rounded-full bg-black/80 backdrop-blur-3xl border border-white/[0.05] flex items-center justify-center relative overflow-hidden shadow-2xl">
                            <Powerboost />
                            <Disc size={30} className={`text-white opacity-5 ${isPlaying ? 'animate-spin-slow' : ''}`} />
                          </div>
                      </div>
                      <motion.button whileTap={{ scale: 0.8 }} onClick={toggleNuclearMode} className={`absolute -top-1 -right-1 w-11 h-11 rounded-xl border flex items-center justify-center transition-all shadow-2xl z-20 ${nuclearMode ? 'bg-red-600 border-red-400 text-white shadow-[0_0_20px_rgba(239,68,68,0.5)]' : 'bg-mume-card border-white/10 text-zinc-500 active:text-white active:border-mume-orange/50'}`}>
                        <Flame size={20} fill={nuclearMode ? "currentColor" : "none"} />
                      </motion.button>
                  </div>

                  <div className="w-full space-y-8 text-center max-w-sm flex flex-col items-center">
                      <div className="w-full px-2">
                        <div className="flex items-center justify-center gap-3 mb-2 opacity-60">
                          <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-mume-orange" />
                          <span className="text-[9px] font-mono text-mume-orange uppercase tracking-[0.4em] font-bold text-glow">SIGNAL_LINK</span>
                          <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-mume-orange" />
                        </div>
                        <h2 className="text-[16px] font-tech font-bold text-white uppercase tracking-[0.2em] truncate mb-2 leading-none text-glow-premium">{currentTrack?.name || 'OFFLINE'}</h2>
                        <div className="flex items-center justify-center gap-2">
                          <span className={`text-[10px] font-mono uppercase tracking-[0.2em] font-bold transition-all ${isPlaying ? 'text-green-500 text-glow' : 'text-zinc-600'}`}>{isPlaying ? 'CARRIER_ACTIVE' : 'STANDBY'}</span>
                          {isPlaying && <Activity size={10} className="text-green-500 animate-pulse shadow-[0_0_8px_green]" />}
                        </div>
                      </div>
                      
                      <div className="w-full space-y-3 px-1">
                          <div className="flex justify-between text-[10px] font-mono text-mume-orange font-bold uppercase tracking-[0.1em] text-glow">
                            <span>{formatTime(currentTime)}</span>
                            <span className="text-white opacity-40">{formatTime(duration)}</span>
                          </div>
                          <div className="relative group h-1.5 flex items-center">
                            <input type="range" min={0} max={duration || 100} step={0.1} value={currentTime} onChange={(e) => seek(parseFloat(e.target.value))} className="w-full h-1 bg-white/[0.08] rounded-full appearance-none accent-mume-orange cursor-pointer relative z-10" />
                            <div className="absolute left-0 h-1 bg-mume-orange/50 rounded-full transition-all pointer-events-none" style={{ width: `${(currentTime / (duration || 1)) * 100}%` }} />
                          </div>
                      </div>

                      <div className="flex items-center justify-between w-full px-1 pt-2">
                          <motion.button whileTap={{ scale: 0.85 }} onClick={toggleShuffle} className={`p-3 rounded-xl border transition-all ${isShuffle ? 'bg-mume-orange/20 border-mume-orange/50 text-mume-orange shadow-[0_0_15px_rgba(255,107,0,0.4)]' : 'bg-white/[0.03] border-white/[0.08] text-zinc-500 hover:text-white'}`}><Shuffle size={16} /></motion.button>
                          <div className="flex items-center gap-4">
                            <motion.button whileTap={{ scale: 0.85 }} onClick={prevTrack} className="p-1.5 text-zinc-300 active:text-white hover:text-mume-orange"><SkipBack size={22} fill="currentColor" /></motion.button>
                            <motion.button whileTap={{ scale: 0.92 }} onClick={togglePlay} className={`w-16 h-16 rounded-[1.25rem] flex items-center justify-center border transition-all shadow-xl ${nuclearMode ? 'bg-red-700 border-red-500 text-white shadow-red-900/40' : 'bg-white border-white text-black hover:bg-zinc-200'}`}>
                              {isPlaying ? <Pause size={30} fill="currentColor" /> : <Play size={30} className="ml-0.5" fill="currentColor" />}
                            </motion.button>
                            <motion.button whileTap={{ scale: 0.85 }} onClick={nextTrack} className="p-1.5 text-zinc-300 active:text-white hover:text-mume-orange"><SkipForward size={22} fill="currentColor" /></motion.button>
                          </div>
                          <motion.button whileTap={{ scale: 0.85 }} onClick={toggleRepeat} className={`p-3 rounded-xl border transition-all ${repeatMode !== 'off' ? 'bg-mume-orange/20 border-mume-orange/50 text-mume-orange shadow-[0_0_15px_rgba(255,107,0,0.4)]' : 'bg-white/[0.03] border-white/[0.08] text-zinc-500 hover:text-white'}`}>
                            {repeatMode === 'one' ? <Repeat1 size={16} /> : <Repeat size={16} />}
                          </motion.button>
                      </div>
                  </div>
              </motion.div>
            )}

            {view === 'radionics' && (
              <motion.div key="radionics" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 px-5 pt-4 pb-32 overflow-y-auto custom-scrollbar overscroll-contain">
                 <RadionicsPanel />
              </motion.div>
            )}

            {view === 'settings' && (
              <motion.div key="settings" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 px-5 py-8 overflow-y-auto custom-scrollbar overscroll-contain pb-32">
                  <div className="space-y-6 max-w-md mx-auto">
                      <div 
                        onClick={() => setShowDonation(true)}
                        className="p-6 bg-zinc-900/60 backdrop-blur-xl border border-white/5 rounded-3xl flex items-center gap-6 shadow-xl cursor-pointer hover:bg-white/[0.08] transition-all active:scale-[0.98] hover:border-mume-orange/30"
                      >
                        <div className="w-12 h-12 bg-black rounded-xl flex items-center justify-center border border-mume-orange/50 text-mume-orange shadow-[0_0_10px_rgba(255,107,0,0.3)]"><User size={24} /></div>
                        <div className="flex flex-col">
                          <span className="text-[10px] font-tech font-bold text-mume-orange uppercase tracking-[0.3em] mb-1 text-glow">Architect</span>
                          <span className="text-xl font-tech font-bold text-white uppercase tracking-[0.1em] text-glow-premium">{CREATOR_NAME}</span>
                        </div>
                      </div>

                      <motion.button
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setShowDonation(true)}
                        className="w-full p-6 bg-mume-orange/10 border border-mume-orange/40 rounded-3xl flex items-center justify-between shadow-lg active:bg-mume-orange/20 transition-all group"
                      >
                          <div className="flex items-center gap-5">
                              <div className="p-3 bg-mume-orange/20 rounded-2xl text-mume-orange group-hover:scale-110 transition-transform"><Heart size={20} fill="currentColor" /></div>
                              <div className="flex flex-col text-left">
                                  <span className="text-[13px] font-tech font-bold text-white uppercase tracking-wider text-glow-premium">Support Protocol</span>
                                  <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-tight font-bold">Fuel Research & Integrity</span>
                              </div>
                          </div>
                          <ArrowRight size={18} className="text-mume-orange opacity-60 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                      </motion.button>

                      <div className="p-6 bg-zinc-900/60 backdrop-blur-xl border border-white/5 rounded-3xl space-y-6">
                          <div className="flex items-center justify-between">
                              <span className="text-[12px] font-tech font-bold text-white uppercase tracking-widest flex items-center gap-2 text-glow-premium">
                                  <Palette size={14} className="text-mume-orange" /> Visual Interface
                              </span>
                          </div>
                          
                          <div className="space-y-4">
                              <div>
                                  <span className="text-[10px] font-tech font-bold text-mume-orange uppercase tracking-[0.2em] block mb-3 text-glow">Interface Theme</span>
                                  <div className="grid grid-cols-5 gap-2">
                                      {themes.map((t) => (
                                          <button 
                                              key={t.id}
                                              onClick={() => setTheme(t.id)}
                                              className={`aspect-square rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all ${theme === t.id ? 'bg-white/[0.08] border-mume-orange shadow-[0_0_15px_rgba(255,107,0,0.4)]' : 'bg-black/40 border-white/5 opacity-40 hover:opacity-100 hover:border-white/10'}`}
                                          >
                                              <div className="w-4 h-4 rounded-full shadow-lg" style={{ backgroundColor: t.color }} />
                                              <span className="text-[8px] font-tech font-bold uppercase tracking-tight text-white">{t.label}</span>
                                          </button>
                                      ))}
                                  </div>
                              </div>

                              <div className="pt-2">
                                  <span className="text-[10px] font-tech font-bold text-mume-orange uppercase tracking-[0.2em] block mb-3 text-glow">Background Matrix</span>
                                  <div className="grid grid-cols-3 gap-2">
                                      {backgrounds.map((bg) => (
                                          <button 
                                              key={bg.id}
                                              onClick={() => setBgType(bg.id)}
                                              className={`py-3 rounded-xl border text-[10px] font-tech font-bold uppercase tracking-widest transition-all ${bgType === bg.id ? 'bg-mume-orange/20 border-mume-orange text-mume-orange text-glow' : 'bg-black/40 border-white/5 text-zinc-500 hover:text-zinc-300'}`}
                                          >
                                              {bg.label}
                                          </button>
                                      ))}
                                  </div>
                              </div>
                          </div>
                      </div>

                      <div className="p-6 bg-zinc-900/60 backdrop-blur-xl border border-white/5 rounded-3xl space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-[12px] font-tech font-bold text-white uppercase tracking-widest flex items-center gap-2 text-glow-premium"><RefreshCw size={14} className="text-mume-orange" /> System Status</span>
                          <span className="text-[9px] font-mono text-green-400 font-bold px-3 py-1 bg-green-500/10 rounded-full border border-green-500/40 shadow-[0_0_8px_rgba(74,222,128,0.2)]">STABLE</span>
                        </div>
                        <a href={UPDATE_URL} target="_blank" rel="noopener noreferrer" className="w-full p-4 bg-white/[0.02] border border-white/[0.1] rounded-xl flex items-center justify-between active:bg-mume-orange/10 active:border-mume-orange/40 transition-all group">
                          <div className="flex flex-col"><span className="text-[12px] font-tech font-bold text-white uppercase tracking-wider group-active:text-mume-orange text-glow-premium">Updates Repository</span><span className="text-[10px] font-mono text-mume-orange uppercase font-bold text-glow">Direct Path</span></div>
                          <ArrowRight size={16} className="text-zinc-500 group-active:text-mume-orange" />
                        </a>
                      </div>
                  </div>
              </motion.div>
            )}

            {view === 'docs' && (
              <motion.div key="docs" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 px-5 py-4 overflow-y-auto custom-scrollbar pb-32 overscroll-contain">
                <OperationsManual />
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {showTerminal && (
              <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 25, stiffness: 200 }} className="absolute inset-0 z-[100] bg-black/98 backdrop-blur-3xl overflow-hidden flex flex-col">
                <div className="p-5 border-b border-white/[0.08] flex items-center justify-between shrink-0">
                  <h3 className="text-[12px] font-tech font-bold text-mume-orange uppercase tracking-[0.4em] text-glow">System Protocol Log</h3>
                  <button onClick={() => setShowTerminal(false)} className="p-2 text-mume-orange hover:text-white transition-colors"><X size={24} /></button>
                </div>
                <div className="flex-1 overflow-hidden p-3"><TerminalOutput /></div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        <footer className="shrink-0 z-50 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-2.5 bg-black/60 backdrop-blur-xl border-t border-white/[0.08] shadow-[0_-15px_40px_rgba(0,0,0,0.8)]">
          <nav className="flex items-center justify-between gap-1 max-w-md mx-auto h-16">
            <NavBtn active={view === 'library'} onClick={() => setView('library')} icon={Database} label="Vault" />
            <NavBtn active={view === 'player'} onClick={() => setView('player')} icon={Zap} label="Core" />
            <NavBtn active={view === 'radionics'} onClick={() => setView('radionics')} icon={Radio} label="Tuning" />
            <div className="w-[1px] h-8 bg-white/[0.1] mx-2 flex self-center" />
            <NavBtn active={view === 'docs'} onClick={() => setView('docs')} icon={BookOpen} label="Intel" />
            <NavBtn active={view === 'settings'} onClick={() => setView('settings')} icon={SettingsIcon} label="Settings" />
          </nav>
        </footer>

        <input type="file" ref={fileInputRef} className="hidden" multiple accept="audio/*" onChange={(e) => { if (e.target.files) processFiles(Array.from(e.target.files)); }} />
        <UpgradeModal isOpen={showUpgradeModal} onClose={() => setShowUpgradeModal(false)} />
        <DonationPanel isOpen={showDonation} onClose={() => setShowDonation(false)} />
      </div>
    </>
  );
};

export default AudioDeck;
