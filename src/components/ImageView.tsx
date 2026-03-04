import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, Image as ImageIcon, Sparkles, Download, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { generateImage, MODELS } from '@/src/lib/gemini';
import { cn } from '@/src/lib/utils';

export default function ImageView() {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImages, setGeneratedImages] = useState<{ url: string; prompt: string; timestamp: number }[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [generatedImages, isGenerating]);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    const currentPrompt = prompt;
    setPrompt('');
    setIsGenerating(true);

    try {
      const imageUrl = await generateImage(currentPrompt);
      setGeneratedImages(prev => [...prev, {
        url: imageUrl,
        prompt: currentPrompt,
        timestamp: Date.now()
      }]);
    } catch (error) {
      console.error(error);
      // Handle error (maybe a toast)
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadImage = (url: string, filename: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col h-full max-w-5xl mx-auto">
      {/* Header */}
      <div className="p-6 border-b border-white/5 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-serif italic tracking-tight">Image Studio</h2>
          <p className="text-[10px] text-white/40 uppercase tracking-widest font-mono mt-1">
            Engine: {MODELS.IMAGE} • Neural Art Synthesis
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-bold text-emerald-400 uppercase tracking-wider">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Ready
          </div>
        </div>
      </div>

      {/* Gallery */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-6 space-y-8 scroll-smooth"
      >
        {generatedImages.length === 0 && !isGenerating && (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-6 opacity-50">
            <div className="w-16 h-16 rounded-3xl bg-white/5 flex items-center justify-center">
              <ImageIcon size={32} />
            </div>
            <div>
              <h3 className="text-2xl font-serif italic tracking-tight">Neural Art Engine</h3>
              <p className="text-sm max-w-xs mx-auto mt-3 text-white/40 leading-relaxed">
                Describe your vision and Zen will manifest it into a high-fidelity visual masterpiece.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-3 max-w-md w-full">
              {['Cyberpunk city in rain', 'Ethereal forest at dawn', 'Minimalist space station', 'Ancient ruins in desert'].map(t => (
                <button 
                  key={t}
                  onClick={() => setPrompt(t)}
                  className="px-4 py-2 rounded-xl border border-white/10 hover:bg-white/5 text-xs transition-colors"
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {generatedImages.map((img, i) => (
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              key={i}
              className="group relative glass rounded-3xl overflow-hidden border border-white/10"
            >
              <img 
                src={img.url} 
                alt={img.prompt} 
                className="w-full aspect-square object-cover transition-transform duration-700 group-hover:scale-105"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-6">
                <p className="text-xs text-white/80 line-clamp-2 mb-4 italic font-serif">"{img.prompt}"</p>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => downloadImage(img.url, `zen-art-${img.timestamp}.png`)}
                    className="flex-1 py-2 bg-white text-black text-[10px] font-bold uppercase tracking-widest rounded-xl hover:bg-emerald-400 transition-colors flex items-center justify-center gap-2"
                  >
                    <Download size={14} />
                    Download
                  </button>
                  <button 
                    onClick={() => setGeneratedImages(prev => prev.filter((_, idx) => idx !== i))}
                    className="p-2 glass rounded-xl text-white/40 hover:text-red-400 transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
          
          {isGenerating && (
            <div className="glass rounded-3xl aspect-square flex flex-col items-center justify-center space-y-4 border border-emerald-500/20 bg-emerald-500/5">
              <div className="flex gap-2">
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    animate={{
                      y: [0, -10, 0],
                      backgroundColor: ["#10b981", "#3b82f6", "#10b981"],
                    }}
                    transition={{
                      duration: 0.8,
                      repeat: Infinity,
                      delay: i * 0.15,
                    }}
                    className="w-3 h-3 rounded-full"
                  />
                ))}
              </div>
              <span className="text-xs text-emerald-400 font-bold uppercase tracking-[0.2em] animate-pulse">Manifesting...</span>
            </div>
          )}
        </div>
      </div>

      {/* Input */}
      <div className="p-6">
        <div className="relative glass rounded-2xl border border-white/10 p-2 focus-within:border-emerald-500/50 transition-all">
          <div className="flex items-center gap-2 px-2">
            <div className="p-2 text-emerald-500">
              <Sparkles size={20} />
            </div>
            <input 
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
              placeholder="Describe your vision..."
              className="flex-1 bg-transparent border-none focus:ring-0 text-sm py-3"
            />
            <button 
              onClick={handleGenerate}
              disabled={isGenerating || !prompt.trim()}
              className="px-6 py-3 bg-emerald-500 text-black rounded-xl hover:bg-emerald-400 disabled:opacity-50 disabled:hover:bg-emerald-500 transition-all shadow-lg shadow-emerald-500/20 font-bold text-xs uppercase tracking-widest"
            >
              Generate
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
