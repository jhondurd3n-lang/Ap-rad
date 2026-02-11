
import React, { useEffect, useState, useRef, memo } from 'react';
import { SYSTEM_LOGS, APP_VERSION, CREATOR_NAME } from '../constants';
import { Activity } from 'lucide-react';

const LOG_STORAGE_KEY = 'apd_terminal_logs';
const MAX_LOGS = 60; 

const TerminalOutput: React.FC = () => {
  const [logs, setLogs] = useState<string[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
        const savedLogs = localStorage.getItem(LOG_STORAGE_KEY);
        if (savedLogs) {
            setLogs(JSON.parse(savedLogs).slice(-MAX_LOGS));
        } else {
            const initialLogs = [`> SYSTEM_ARCHITECT: ${CREATOR_NAME}`, `> VERSION: ${APP_VERSION}`, `> CORE_STABLE.`];
            setLogs(initialLogs);
            localStorage.setItem(LOG_STORAGE_KEY, JSON.stringify(initialLogs));
        }
    } catch (e) { setLogs([`> ERROR::LOCAL_STORAGE_ACCESS_DENIED`]); }
  }, []);

  useEffect(() => {
      const handleSystemLog = (e: Event) => {
          const customEvent = e as CustomEvent<string>;
          if (customEvent.detail) {
              const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false });
              const newEntry = `[${timestamp}] ${customEvent.detail.toUpperCase()}`;
              setLogs(prev => {
                  const updatedLogs = [...prev, newEntry].slice(-MAX_LOGS);
                  try { localStorage.setItem(LOG_STORAGE_KEY, JSON.stringify(updatedLogs)); } catch (err) {}
                  return updatedLogs;
              });
          }
      };
      window.addEventListener('apd-system-log', handleSystemLog);
      return () => window.removeEventListener('apd-system-log', handleSystemLog);
  }, []);

  useEffect(() => {
      if (containerRef.current) containerRef.current.scrollTop = containerRef.current.scrollHeight;
  }, [logs]);

  return (
    <div className="h-full w-full flex flex-col font-mono text-[11px] bg-[#030303] relative overflow-hidden crt-screen rounded-2xl border border-mume-orange/30 shadow-[inset_0_0_20px_rgba(0,0,0,0.8)]">
       <div className="flex items-center justify-between px-4 py-2.5 bg-mume-orange/15 border-b border-mume-orange/40 z-10 shrink-0">
           <div className="flex items-center gap-3"><Activity size={12} className="text-mume-orange animate-pulse" /><span className="tracking-widest uppercase font-bold text-mume-orange text-glow">{CREATOR_NAME}::SYSTEM</span></div>
           <div className="flex gap-1.5">
             <div className="w-2 h-2 rounded-full bg-red-600/40" />
             <div className="w-2 h-2 rounded-full bg-mume-orange/40" />
             <div className="w-2 h-2 rounded-full bg-green-600/40" />
           </div>
       </div>
       <div ref={containerRef} className="flex-1 space-y-1.5 z-10 overflow-y-auto custom-scrollbar p-3 pt-4 overscroll-contain">
         {logs.map((log, i) => (
             <div key={i} className="flex gap-3 leading-tight transition-all duration-300">
               <span className="text-mume-orange/40 shrink-0 font-bold">{i.toString().padStart(2, '0')}</span>
               <span className={`break-words font-bold tracking-wide ${log.includes('ERROR') ? 'text-red-500' : 'text-zinc-200'}`}>{log}</span>
             </div>
         ))}
       </div>
       <div className="absolute bottom-0 left-0 w-full h-8 bg-gradient-to-t from-black to-transparent pointer-events-none z-20"></div>
    </div>
  );
};

export default memo(TerminalOutput);
