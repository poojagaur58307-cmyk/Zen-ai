import React, { useState, useRef, useEffect } from 'react';
import { Send, User, Bot, Loader2, Search, Globe, Image as ImageIcon, X } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { motion, AnimatePresence } from 'motion/react';
import { generateChatResponse, generateImage, Message, MODELS } from '@/src/lib/gemini';
import { cn } from '@/src/lib/utils';

interface ChatViewProps {
  mode?: 'chat' | 'vision';
}

export default function ChatView({ mode = 'chat' }: ChatViewProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading, isGeneratingImage]);

  const handleSend = async () => {
    if (!input.trim() && !selectedImage) return;

    const userMessage: Message = {
      role: 'user',
      content: input,
      timestamp: Date.now(),
      mediaUrl: selectedImage || undefined
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setSelectedImage(null);
    setIsLoading(true);

    try {
      const response = await generateChatResponse([...messages, userMessage]);
      
      // Check for image generation tag
      const imageMatch = response?.match(/\[GENERATE_IMAGE:\s*(.*?)\]/);
      
      if (imageMatch) {
        const prompt = imageMatch[1];
        setIsLoading(false);
        setIsGeneratingImage(true);
        
        try {
          const imageUrl = await generateImage(prompt);
          const botMessage: Message = {
            role: 'model',
            content: `I've generated an image for you: "${prompt}"`,
            timestamp: Date.now(),
            mediaUrl: imageUrl,
            isGenerated: true
          };
          setMessages(prev => [...prev, botMessage]);
        } catch (imgError) {
          console.error(imgError);
          setMessages(prev => [...prev, {
            role: 'model',
            content: "I encountered an error while generating the image. Please try again.",
            timestamp: Date.now()
          }]);
        } finally {
          setIsGeneratingImage(false);
        }
      } else {
        const botMessage: Message = {
          role: 'model',
          content: response || "I'm sorry, I couldn't process that request.",
          timestamp: Date.now()
        };
        setMessages(prev => [...prev, botMessage]);
        setIsLoading(false);
      }
    } catch (error: any) {
      console.error(error);
      setIsLoading(false);
      let errorMessage = "Error: Failed to connect to Zen Ai core. Please check your connection.";
      
      if (error.message?.includes("Quota exceeded") || error.message?.includes("429")) {
        errorMessage = "The high-performance Pro model has reached its limit. I'm attempting to process your request using the faster Flash model... If this persists, please wait a few moments or switch your API key.";
      } else if (error.message?.includes("permission") || error.message?.includes("403")) {
        errorMessage = "Authentication error. Your selected API key may not have access to this model or project.";
      }

      setMessages(prev => [...prev, {
        role: 'model',
        content: errorMessage,
        timestamp: Date.now()
      }]);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="flex flex-col h-full max-w-5xl mx-auto">
      {/* Header */}
      <div className="p-6 border-b border-white/5 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight">
            {mode === 'chat' ? 'Conversational Core' : 'Vision Intelligence'}
          </h2>
          <p className="text-xs text-white/40 uppercase tracking-widest font-mono mt-1">
            Model: {MODELS.CHAT} • Latency: 24ms
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-bold text-emerald-400 uppercase tracking-wider">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Online
          </div>
        </div>
      </div>

      {/* Messages */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-6 space-y-8 scroll-smooth"
      >
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-6 opacity-50">
            <div className="w-16 h-16 rounded-3xl bg-white/5 flex items-center justify-center">
              <Bot size={32} />
            </div>
            <div>
              <h3 className="text-3xl font-serif italic tracking-tight">Welcome to Zen Ai</h3>
              <p className="text-sm max-w-xs mx-auto mt-3 text-white/40 leading-relaxed">
                Experience the next evolution of intelligence. How can I assist your workflow today?
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 max-w-md w-full">
              {['Explain quantum computing', 'Write a React hook', 'Analyze this image', 'Market trends 2026'].map(t => (
                <button 
                  key={t}
                  onClick={() => setInput(t)}
                  className="px-4 py-2 rounded-xl border border-white/10 hover:bg-white/5 text-xs transition-colors"
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            key={i}
            className={cn(
              "flex gap-4",
              msg.role === 'user' ? "flex-row-reverse" : "flex-row"
            )}
          >
            <div className={cn(
              "w-8 h-8 rounded-lg flex items-center justify-center shrink-0",
              msg.role === 'user' ? "bg-emerald-500 text-black" : "bg-white/10 text-white"
            )}>
              {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
            </div>
            <div className={cn(
              "max-w-[80%] space-y-2",
              msg.role === 'user' ? "items-end" : "items-start"
            )}>
              {msg.mediaUrl && (
                <motion.div
                  initial={msg.isGenerated ? { scale: 0.8, opacity: 0, filter: 'blur(10px)' } : {}}
                  animate={msg.isGenerated ? { scale: 1, opacity: 1, filter: 'blur(0px)' } : {}}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                  className="relative group"
                >
                  <img 
                    src={msg.mediaUrl} 
                    alt="Uploaded" 
                    className={cn(
                      "rounded-2xl max-h-96 border border-white/10 shadow-2xl",
                      msg.isGenerated && "shadow-emerald-500/10"
                    )}
                    referrerPolicy="no-referrer"
                  />
                  {msg.isGenerated && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.5 }}
                      className="absolute inset-0 rounded-2xl bg-gradient-to-t from-emerald-500/20 to-transparent pointer-events-none"
                    />
                  )}
                </motion.div>
              )}
              <div className={cn(
                "p-4 rounded-2xl text-sm",
                msg.role === 'user' ? "bg-emerald-500/10 border border-emerald-500/20 text-white" : "glass text-white/90"
              )}>
                <div className="markdown-body">
                  <ReactMarkdown>{msg.content}</ReactMarkdown>
                </div>
              </div>
              <span className="text-[10px] text-white/20 font-mono">
                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </motion.div>
        ))}
        {isLoading && (
          <div className="flex gap-4">
            <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
              <Bot size={16} className="animate-pulse" />
            </div>
            <div className="glass p-4 rounded-2xl flex items-center gap-4">
              <div className="flex gap-1">
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    animate={{
                      scale: [1, 1.5, 1],
                      opacity: [0.3, 1, 0.3],
                    }}
                    transition={{
                      duration: 1,
                      repeat: Infinity,
                      delay: i * 0.2,
                    }}
                    className="w-1.5 h-1.5 rounded-full bg-emerald-500"
                  />
                ))}
              </div>
              <span className="text-xs text-white/50 font-medium tracking-wide">Zen is processing...</span>
            </div>
          </div>
        )}
        {isGeneratingImage && (
          <div className="flex gap-4">
            <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
              <Bot size={16} className="animate-pulse" />
            </div>
            <div className="glass p-4 rounded-2xl flex items-center gap-4">
              <div className="flex gap-1">
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    animate={{
                      y: [0, -5, 0],
                      backgroundColor: ["#10b981", "#3b82f6", "#10b981"],
                    }}
                    transition={{
                      duration: 0.8,
                      repeat: Infinity,
                      delay: i * 0.15,
                    }}
                    className="w-2 h-2 rounded-full"
                  />
                ))}
              </div>
              <span className="text-xs text-white/50 font-medium tracking-wide">Zen is manifesting your vision...</span>
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="p-6">
        <div className="relative glass rounded-2xl border border-white/10 p-2 focus-within:border-emerald-500/50 transition-all">
          {selectedImage && (
            <div className="absolute bottom-full left-0 mb-4 p-2 glass rounded-xl border border-white/10 flex items-center gap-2">
              <img src={selectedImage} alt="Preview" className="w-12 h-12 rounded-lg object-cover" />
              <button 
                onClick={() => setSelectedImage(null)}
                className="p-1 hover:bg-white/10 rounded-full"
              >
                <X size={14} />
              </button>
            </div>
          )}
          <div className="flex items-center gap-2 px-2">
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="p-2 text-white/40 hover:text-white transition-colors"
            >
              <ImageIcon size={20} />
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*"
              onChange={handleImageUpload}
            />
            <input 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder={mode === 'chat' ? "Ask Zen anything..." : "Upload an image and ask about it..."}
              className="flex-1 bg-transparent border-none focus:ring-0 text-sm py-3"
            />
            <button 
              onClick={handleSend}
              disabled={isLoading || (!input.trim() && !selectedImage)}
              className="p-3 bg-emerald-500 text-black rounded-xl hover:bg-emerald-400 disabled:opacity-50 disabled:hover:bg-emerald-500 transition-all shadow-lg shadow-emerald-500/20"
            >
              <Send size={18} />
            </button>
          </div>
        </div>
        <p className="text-[10px] text-center text-white/20 mt-4 uppercase tracking-widest font-bold">
          Zen Ai may produce inaccurate information. Verify critical data.
        </p>
      </div>
    </div>
  );
}
