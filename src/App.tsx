import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Sidebar from './components/Sidebar';
import ChatView from './components/ChatView';
import ImageView from './components/ImageView';
import { Cpu, Loader2, Sparkles, Menu } from 'lucide-react';
import { cn } from '@/src/lib/utils';

type ViewType = 'chat' | 'vision' | 'image';

export default function App() {
  const [activeView, setActiveView] = useState<ViewType>('chat');
  const [isInitializing, setIsInitializing] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    // Simulate initialization
    const timer = setTimeout(() => setIsInitializing(false), 1500);
    return () => clearTimeout(timer);
  }, []);

  if (isInitializing) {
    return (
      <div className="fixed inset-0 bg-[#050505] flex flex-col items-center justify-center space-y-8 z-50">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="relative"
        >
          <div className="w-24 h-24 rounded-3xl bg-emerald-500 flex items-center justify-center neon-glow">
            <Cpu className="text-black" size={48} />
          </div>
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
            className="absolute -inset-4 border-2 border-dashed border-emerald-500/20 rounded-full"
          />
        </motion.div>
        
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-bold tracking-tighter uppercase">Zen Ai Core</h1>
          <div className="flex items-center justify-center gap-3 text-emerald-500/60 font-mono text-xs uppercase tracking-widest">
            <Loader2 size={14} className="animate-spin" />
            Synchronizing Neural Pathways
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-[#050505] overflow-hidden text-white font-sans selection:bg-emerald-500/30">
      <Sidebar 
        activeView={activeView} 
        onViewChange={setActiveView} 
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
      />
      
      <main 
        className={cn(
          "flex-1 relative transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]",
          isSidebarOpen ? "lg:ml-[300px]" : "lg:ml-0",
          "max-lg:ml-0"
        )}
      >
        {/* Sidebar Toggle Trigger (Visible when sidebar is closed) */}
        <AnimatePresence>
          {!isSidebarOpen && (
            <motion.button
              initial={{ opacity: 0, scale: 0.8, x: -20 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.8, x: -20 }}
              onClick={() => setIsSidebarOpen(true)}
              className="fixed top-6 left-6 z-50 w-12 h-12 glass rounded-2xl flex items-center justify-center shadow-xl border border-white/20 hover:bg-white/10 transition-all active:scale-90 group"
            >
              <Menu size={20} className="text-emerald-500 group-hover:scale-110 transition-transform" />
            </motion.button>
          )}
        </AnimatePresence>
        {/* Background Atmosphere */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-500/10 blur-[120px] rounded-full" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/10 blur-[120px] rounded-full" />
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeView}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="h-full relative z-10"
          >
            {activeView === 'chat' && <ChatView />}
            {activeView === 'vision' && <ChatView mode="vision" />}
            {activeView === 'image' && <ImageView />}
          </motion.div>
        </AnimatePresence>

        {/* Global Status Bar */}
        <div className="fixed bottom-4 right-4 z-50 flex items-center gap-4 px-4 py-2 glass rounded-full border border-white/10 text-[10px] uppercase tracking-widest font-bold text-white/40">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Gemini 3.1 Pro
          </div>
          <div className="w-px h-3 bg-white/10" />
          <div className="flex items-center gap-2">
            <Sparkles size={12} className="text-emerald-500" />
            Neural Sync: 99.9%
          </div>
        </div>
      </main>
    </div>
  );
}
