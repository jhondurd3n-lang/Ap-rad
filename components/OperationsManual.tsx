
import React, { useState } from 'react';
import { 
  ChevronDown, Shield, Activity, Target, Cpu, Info, Zap, Trash2, ShieldCheck, Lock, ShieldAlert, Atom, Radio, Fingerprint, Layers, HelpCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { CREATOR_NAME, APP_VERSION, DETAILED_BENEFITS, APP_DISPLAY_NAME } from '../constants';

interface AccordionItemProps {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

const AccordionItem: React.FC<AccordionItemProps> = ({ title, children, defaultOpen = false }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className={`rounded-3xl border transition-all duration-500 overflow-hidden mb-6 ${isOpen ? 'bg-white/[0.08] border-mume-orange/60 shadow-[0_0_60px_rgba(255,107,0,0.2)]' : 'bg-zinc-900/60 border-white/10 hover:border-mume-orange/30'}`}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-8 flex items-center justify-between active:scale-[0.99] transition-transform"
      >
        <h3 className={`text-[15px] font-bold text-left font-tech tracking-[0.2em] uppercase transition-colors ${isOpen ? 'text-mume-orange text-glow' : 'text-zinc-100'}`}>{title}</h3>
        <ChevronDown size={20} className={`text-zinc-500 transition-all duration-500 ${isOpen ? 'rotate-180 text-mume-orange scale-110' : ''}`} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.5, ease: "circOut" }}
          >
            <div className="px-8 pb-10 pt-0">
               <div className="h-px w-full bg-gradient-to-r from-transparent via-mume-orange/40 to-transparent mb-8"></div>
               <div className="space-y-6">
                {children}
               </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const OperationsManual: React.FC = () => {
  return (
    <div className="flex flex-col gap-10 w-full max-w-2xl mx-auto pb-24 px-2">
       
       <div className="relative p-10 rounded-[3.5rem] bg-zinc-900/95 border border-mume-orange/40 overflow-hidden shadow-2xl">
          <div className="absolute -top-10 -right-10 opacity-20 pointer-events-none rotate-12 scale-110">
             <Shield size={200} className="text-mume-orange" />
          </div>
          <div className="relative z-10 space-y-8">
             <div className="flex items-center justify-between">
                 <div className="flex items-center gap-3">
                    <Activity size={18} className="text-mume-orange animate-pulse" />
                    <span className="text-[12px] font-tech font-bold text-mume-orange uppercase tracking-[0.5em] text-glow">PROTOCOL_ARCHIVE</span>
                 </div>
                 <div className="px-5 py-2 bg-mume-orange/20 border border-mume-orange/40 rounded-full text-[10px] font-mono text-mume-orange font-bold shadow-lg shadow-orange-950/30">
                    VER: {APP_VERSION}
                 </div>
             </div>
             <div>
                <h2 className="text-4xl sm:text-5xl font-tech font-bold text-white uppercase tracking-tight leading-tight text-glow-premium">Antipiracy Destroyer</h2>
                <p className="text-[12px] font-mono text-zinc-300 uppercase tracking-widest mt-4 italic font-bold">Creator: {CREATOR_NAME}.</p>
             </div>
          </div>
       </div>

       <div className="space-y-4">
           {/* Section 00: Simple Explanation */}
           <AccordionItem title="00. HOW THIS WORKS (HUMAN VERSION)" defaultOpen={true}>
                <div className="space-y-6">
                    <div className="p-6 bg-mume-orange/5 border border-mume-orange/20 rounded-3xl space-y-4">
                        <div className="flex items-center gap-3 mb-2">
                            <HelpCircle size={18} className="text-mume-orange" />
                            <h4 className="text-[14px] font-tech font-bold text-white uppercase tracking-widest">Antipiracy: The "Digital Wash"</h4>
                        </div>
                        <p className="text-[12px] font-sans text-zinc-200 leading-relaxed">
                            Think of corporate music files like a shirt with a tracking device sewn into the label. "Antipiracy Destruction" simply means this app scans the file, finds those hidden tracking labels (metadata), and cuts them off. You get the clean music, and the companies lose their ability to follow what you're listening to. It's about privacy and owning your own files.
                        </p>
                    </div>

                    <div className="p-6 bg-tech-cyan/5 border border-tech-cyan/20 rounded-3xl space-y-4">
                        <div className="flex items-center gap-3 mb-2">
                            <Zap size={18} className="text-tech-cyan" />
                            <h4 className="text-[14px] font-tech font-bold text-white uppercase tracking-widest">Radionics: The "Focusing Tool"</h4>
                        </div>
                        <p className="text-[12px] font-sans text-zinc-200 leading-relaxed">
                            In real life, Radionics is a way to focus your thoughts on a goal. In this app, the Tuning tab is a digital altar. You put a picture of yourself (Witness) and a picture of what you want (Target). By moving the dials and feeling the "stick" on the pad, you're using technology to concentrate your mind. It doesn't use radio waves—it uses your own focus to help you manifest your goals while your music plays.
                        </p>
                    </div>
                </div>
           </AccordionItem>

           {/* Section 01: The Destroyer Logic */}
           <AccordionItem title="01. THE DESTRUCTION ARCHITECTURE">
                <div className="space-y-8">
                    <p className="text-[13px] text-zinc-100 font-mono font-bold leading-relaxed uppercase tracking-wide">
                        Technical breakdown of signal neutralization:
                    </p>
                    
                    <div className="space-y-4">
                        <div className="p-6 bg-white/[0.04] border border-white/10 rounded-3xl space-y-6 shadow-inner">
                            <div className="flex items-start gap-5">
                                <div className="w-12 h-12 rounded-2xl bg-mume-orange/10 flex items-center justify-center shrink-0 border border-mume-orange/20"><ShieldCheck size={24} className="text-mume-orange" /></div>
                                <div>
                                    <h4 className="text-[14px] font-tech font-bold text-white uppercase tracking-widest mb-2">Metadata Decoupling</h4>
                                    <p className="text-[11px] font-mono text-zinc-400 uppercase leading-relaxed font-bold"> We strip ID3, Vorbis, and MP4 tags instantly. These are the "labels" that identify you to corporate servers.</p>
                                </div>
                            </div>
                            
                            <div className="flex items-start gap-5">
                                <div className="w-12 h-12 rounded-2xl bg-red-600/10 flex items-center justify-center shrink-0 border border-red-600/20"><ShieldAlert size={24} className="text-red-500" /></div>
                                <div>
                                    <h4 className="text-[14px] font-tech font-bold text-white uppercase tracking-widest mb-2">DRM Anchor Neutralization</h4>
                                    <p className="text-[11px] font-mono text-zinc-400 uppercase leading-relaxed font-bold"> Corporate files often contain silent spikes in the high frequencies used for tracking. We scan and level these to ensure signal anonymity.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
           </AccordionItem>

           {/* Section 04: RADIONIC RESONANCE & TUNING */}
           <AccordionItem title="04. RADIONIC RESONANCE & TUNING">
                <div className="space-y-8">
                    <p className="text-[13px] text-zinc-100 font-mono font-bold leading-relaxed uppercase tracking-wide">
                        Operating the Digital Radionics Interface:
                    </p>
                    
                    <div className="grid grid-cols-1 gap-4">
                        <div className="p-6 bg-white/[0.04] border border-white/10 rounded-3xl space-y-6 shadow-inner">
                            <div className="flex items-start gap-5">
                                <div className="w-12 h-12 rounded-2xl bg-mume-orange/10 flex items-center justify-center shrink-0 border border-mume-orange/20"><Target size={24} className="text-mume-orange" /></div>
                                <div>
                                    <h4 className="text-[14px] font-tech font-bold text-white uppercase tracking-widest mb-2">The Setup</h4>
                                    <p className="text-[11px] font-mono text-zinc-400 uppercase leading-relaxed font-bold"> Witness = You. Target = Goal. Upload your 'digital signatures' to create the link.</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-5">
                                <div className="w-12 h-12 rounded-2xl bg-tech-cyan/10 flex items-center justify-center shrink-0 border border-tech-cyan/20"><Radio size={24} className="text-tech-cyan" /></div>
                                <div>
                                    <h4 className="text-[14px] font-tech font-bold text-white uppercase tracking-widest mb-2">Rate Bases</h4>
                                    <p className="text-[11px] font-mono text-zinc-400 uppercase leading-relaxed font-bold"> 10 is physical, 44 is general, 336 is mental. Choose the spectrum that matches your intent.</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-5">
                                <div className="w-12 h-12 rounded-2xl bg-mume-orange/10 flex items-center justify-center shrink-0 border border-mume-orange/20"><Fingerprint size={24} className="text-mume-orange" /></div>
                                <div>
                                    <h4 className="text-[14px] font-tech font-bold text-white uppercase tracking-widest mb-2">The Stick Pad</h4>
                                    <p className="text-[11px] font-mono text-zinc-400 uppercase leading-relaxed font-bold"> Rub the pad while moving the dials. When you feel a vibration (or see a visual cue), you've found the "rate"—the frequency where your mind and the goal align.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
           </AccordionItem>

           {/* Section 05: Architect Identity */}
           <AccordionItem title="05. ARCHITECT VERIFICATION">
                <div className="space-y-6">
                    <p className="text-[13px] text-zinc-200 font-mono font-bold leading-relaxed uppercase text-justify">
                        {APP_DISPLAY_NAME} is an autonomous project by **{CREATOR_NAME}**. It exists outside of standard corporate protocols to ensure your music and your intentions are yours alone. 
                    </p>
                    <div className="p-10 bg-purple-500/10 border border-purple-500/40 rounded-[3.5rem] text-center italic shadow-[inset_0_0_50px_rgba(168,85,247,0.1)]">
                        <span className="text-[13px] font-mono text-purple-100 uppercase leading-tight tracking-[0.4em] font-bold text-glow">"THE SIGNAL IS SOVEREIGNTY. THE MIND IS THE KEY."</span>
                    </div>
                </div>
           </AccordionItem>
       </div>

       <div className="mt-20 pb-16 text-center space-y-4">
           <div className="h-px w-72 bg-gradient-to-r from-transparent via-zinc-700 to-transparent mx-auto mb-12"></div>
           <p className="text-[15px] font-tech font-bold uppercase tracking-[0.8em] text-zinc-400 text-glow-premium">ENGINEERED BY {CREATOR_NAME}</p>
           <p className="text-[11px] font-mono text-zinc-600 uppercase tracking-[0.5em] font-bold">APD_GOD_MODE_14.8.1</p>
       </div>
    </div>
  );
};

export default OperationsManual;
