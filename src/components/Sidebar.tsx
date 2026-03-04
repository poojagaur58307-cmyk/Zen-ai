import React, { useState } from 'react';
import { 
  MessageSquare, 
  Image as ImageIcon, 
  Video, 
  Mic, 
  Eye, 
  Settings, 
  Cpu,
  Menu,
  X,
  ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/src/lib/utils';

type ViewType = 'chat' | 'vision' | 'image';

interface SidebarProps {
  activeView: ViewType;
  onViewChange: (view: ViewType) => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

const menuItems = [
  { id: 'chat', label: 'Conversational AI', icon: MessageSquare, description: 'Gemini 3.1 Pro' },
  { id: 'vision', label: 'Vision Analysis', icon: Eye, description: 'Multimodal Intelligence' },
  { id: 'image', label: 'Image Studio', icon: ImageIcon, description: 'Neural Art Engine' },
] as const;

export default function Sidebar({ activeView, onViewChange, isOpen, setIsOpen }: SidebarProps) {
  const [isMobile, setIsMobile] = React.useState(false);

  React.useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  return (
    <>
      {/* Mobile Toggle */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden fixed top-6 right-6 z-50 w-12 h-12 glass rounded-2xl flex items-center justify-center shadow-xl border border-white/20 active:scale-90 transition-transform"
      >
        {isOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      <motion.aside
        initial={false}
        animate={{ 
          width: isOpen ? (isMobile ? '100%' : 280) : 0,
          x: isOpen ? 0 : -320,
          opacity: isOpen ? 1 : 0
        }}
        className={cn(
          "fixed z-40 glass-dark flex flex-col transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] shadow-2xl shadow-black/50 overflow-hidden",
          "top-4 bottom-4 left-4 rounded-[2rem] border border-white/10",
          "max-lg:left-0 max-lg:top-0 max-lg:bottom-0 max-lg:rounded-none max-lg:border-none max-lg:w-full",
          !isOpen && "pointer-events-none"
        )}
      >
        {/* Header */}
        <div className="p-8 flex items-center gap-4">
          <motion.div 
            whileHover={{ rotate: 180 }}
            transition={{ duration: 0.6, ease: "easeInOut" }}
            className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-500/20 shrink-0"
          >
            <Cpu className="text-black" size={24} />
          </motion.div>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex flex-col"
            >
              <span className="font-serif italic text-2xl tracking-tight leading-none">Zen Ai</span>
              <span className="text-[9px] uppercase tracking-[0.2em] text-emerald-500/80 font-bold mt-1">Neural Core v3.1</span>
            </motion.div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-3 overflow-y-auto custom-scrollbar">
          {menuItems.map((item) => {
            const isActive = activeView === item.id;
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                onClick={() => onViewChange(item.id as ViewType)}
                className={cn(
                  "w-full flex items-center gap-4 px-4 py-4 rounded-2xl transition-all duration-300 group relative overflow-hidden",
                  isActive 
                    ? "bg-white/10 text-white shadow-inner border border-white/10" 
                    : "text-white/40 hover:bg-white/5 hover:text-white/80"
                )}
              >
                {isActive && (
                  <motion.div 
                    layoutId="nav-glow"
                    className="absolute inset-0 bg-gradient-to-r from-emerald-500/10 to-transparent pointer-events-none"
                  />
                )}
                <Icon size={20} className={cn("shrink-0 transition-transform duration-300 group-hover:scale-110", isActive && "text-emerald-400")} />
                {isOpen && (
                  <div className="flex flex-col items-start overflow-hidden">
                    <span className="font-medium text-sm tracking-wide">{item.label}</span>
                    <span className="text-[10px] text-white/20 font-mono mt-0.5">{item.description}</span>
                  </div>
                )}
                {isActive && isOpen && (
                  <motion.div 
                    layoutId="active-dot"
                    className="absolute right-4 w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-6 mt-auto">
          <AnimatePresence>
            {isOpen ? (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                className="p-5 rounded-[1.5rem] bg-gradient-to-b from-white/[0.03] to-transparent border border-white/5 flex flex-col gap-4"
              >
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-emerald-500 to-blue-500 p-[1px]">
                      <div className="w-full h-full rounded-full bg-[#050505] flex items-center justify-center overflow-hidden">
                        <div className="w-full h-full bg-emerald-500/20 animate-pulse" />
                      </div>
                    </div>
                    <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-[#050505]" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-bold tracking-wide">Govind Sharma</span>
                    <span className="text-[9px] text-white/30 uppercase tracking-widest font-mono">Lead Architect</span>
                  </div>
                </div>
                <button className="w-full py-2.5 bg-emerald-500 text-black text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-emerald-400 transition-all duration-300 shadow-lg shadow-emerald-500/10 active:scale-95">
                  System Status
                </button>
              </motion.div>
            ) : (
              <motion.div 
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="w-12 h-12 rounded-full bg-gradient-to-tr from-emerald-500 to-blue-500 p-[1px] mx-auto"
              >
                <div className="w-full h-full rounded-full bg-[#050505] flex items-center justify-center overflow-hidden">
                   <div className="w-full h-full bg-emerald-500/20 animate-pulse" />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          
          {/* Toggle Button Integrated */}
          <button 
            onClick={() => setIsOpen(!isOpen)}
            className="mt-6 w-full flex items-center justify-center text-white/20 hover:text-white/60 transition-colors py-2"
          >
            {isOpen ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </motion.aside>
    </>
  );
}
