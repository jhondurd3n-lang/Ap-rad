
import React from 'react';
import { X, ShoppingCart, Mail, Terminal, Heart } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { CONTACT_EMAIL, STORE_URL, CREATOR_NAME, APP_VERSION } from '../constants';

interface DonationPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const DonationPanel: React.FC<DonationPanelProps> = ({ isOpen, onClose }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/95 backdrop-blur-md p-4 sm:p-6"
          onClick={onClose}
        >
          <motion.div 
            initial={{ scale: 0.95, opacity: 0, y: 30 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 30 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            className="w-full max-w-sm bg-[#080808] rounded-[2.5rem] border border-white/10 shadow-[0_0_100px_rgba(0,0,0,0.9)] overflow-hidden relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="absolute inset-0 bg-tech-grid opacity-10 pointer-events-none"></div>
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-mume-orange/40 to-transparent"></div>

            <div className="p-6 sm:p-8 relative z-10 max-h-[90vh] overflow-y-auto custom-scrollbar">
                <div className="flex justify-between items-start mb-6">
                    <div className="w-14 h-14 bg-mume-orange/10 rounded-2xl flex items-center justify-center border border-mume-orange/20 shadow-inner">
                        <Heart size={28} className="text-mume-orange animate-pulse" />
                    </div>
                    <button 
                        onClick={onClose} 
                        className="w-10 h-10 flex items-center justify-center bg-white/5 rounded-full text-zinc-500 hover:text-white hover:bg-white/10 transition-all border border-white/10"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="mb-8">
                    <h2 className="text-2xl font-tech font-bold text-white mb-2 uppercase tracking-[0.1em]">Support Protocol</h2>
                    <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-widest font-bold">Empowering Architectural Sovereignty</p>
                </div>
                
                <div className="space-y-6 mb-8">
                    <div className="p-5 bg-mume-orange/5 border border-mume-orange/10 rounded-2xl">
                        <p className="text-[11px] text-zinc-300 font-sans leading-relaxed text-justify mb-4">
                            The development of <span className="text-mume-orange font-bold">{APP_VERSION}</span> is an independent effort to restore signal integrity. Your contributions directly fund the high-performance logic and metadata decoupling research.
                        </p>
                        
                        <div className="space-y-4 py-2">
                             <p className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest text-center italic">
                                Support the Architect via the direct store or specialized intel channels.
                             </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3">
                        <a 
                            href={STORE_URL} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="p-5 bg-white text-black font-tech font-bold uppercase tracking-widest rounded-2xl flex items-center justify-center gap-4 text-[11px] hover:bg-zinc-200 transition-colors shadow-lg active:scale-95"
                        >
                            <ShoppingCart size={18} />
                            <span>Digital Store Access</span>
                        </a>
                        <button 
                            onClick={() => window.open(`mailto:${CONTACT_EMAIL}`)}
                            className="p-5 bg-zinc-900 border border-white/10 text-white font-tech font-bold uppercase tracking-widest rounded-2xl flex items-center justify-center gap-4 text-[11px] hover:border-mume-orange hover:text-mume-orange transition-all active:scale-95"
                        >
                            <Mail size={18} />
                            <span>Architect Contact</span>
                        </button>
                    </div>
                </div>

                <div className="pt-6 border-t border-white/5 text-center">
                    <div className="flex items-center justify-center gap-2 mb-3">
                        <Terminal size={12} className="text-zinc-700" />
                        <span className="text-[8px] text-zinc-600 font-mono uppercase tracking-[0.3em]">Architect: <span className="text-zinc-400">{CREATOR_NAME}</span></span>
                    </div>
                    <div 
                        onClick={() => {
                            try {
                                navigator.clipboard.writeText(CONTACT_EMAIL);
                            } catch (e) {}
                        }}
                        className="text-[9px] font-mono text-zinc-500 cursor-pointer hover:text-mume-orange transition-colors active:scale-95"
                    >
                        {CONTACT_EMAIL}
                    </div>
                </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default DonationPanel;
