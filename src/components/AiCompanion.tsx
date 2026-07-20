import { useState, useRef, useEffect } from 'react';
import { Sparkles, Send, X, Bot, RotateCcw, HelpCircle, Gamepad2 } from 'lucide-react';
import { CompanionMessage } from '../types';

interface AiCompanionProps {
  onPlayGame: (gameId: string) => void;
}

export default function AiCompanion({ onPlayGame }: AiCompanionProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<CompanionMessage[]>([
    {
      id: 'welcome',
      sender: 'ai',
      text: "👾 Greetings Player! I am **Nexus AI**, your retro gaming helper. Ask me for game tips, cheat codes, suggestions based on your mood, or let's chat about gaming history!",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const suggestionChips = [
    { text: 'Suggest a game', prompt: 'Which of your arcade games should I play if I want some fast physical reflex action?' },
    { text: 'Retro cheat codes', prompt: 'Write me some cool retro mock cheat codes with Konami code style!' },
    { text: 'Game Trivia', prompt: 'Tell me an interesting piece of trivia about Pac-Man or Space Invaders!' }
  ];

  // Auto scroll to latest message
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    // Add user message
    const userMsg: CompanionMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    try {
      const response = await fetch('/api/gemini/companion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          history: messages.slice(-10) // Send last 10 messages for context
        })
      });

      if (!response.ok) {
        throw new Error('Companion endpoint failed.');
      }

      const data = await response.json();
      
      const aiMsg: CompanionMessage = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: data.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (error) {
      console.error(error);
      const errMsg: CompanionMessage = {
        id: `err-${Date.now()}`,
        sender: 'ai',
        text: "👾 *System static interference...* I encountered a network buffer overflow. Please make sure the backend server is running and your Gemini API key is configured in 'Settings > Secrets'!",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const resetChat = () => {
    setMessages([
      {
        id: 'welcome',
        sender: 'ai',
        text: "👾 Memory registers purged! I am **Nexus AI**, your retro companion. What gaming challenge shall we tackle next?",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  // Quick link trigger for specific games if mentioned
  const parseMessageAndSuggest = (text: string) => {
    if (text.toLowerCase().includes('neon bounce')) {
      return (
        <button 
          onClick={() => onPlayGame('neon-bounce')}
          className="mt-2 flex items-center gap-1 text-xs font-mono px-2 py-1 rounded bg-purple-500/10 border border-purple-500/30 text-purple-400 hover:bg-purple-500/20 transition-all cursor-pointer"
        >
          <Gamepad2 className="h-3 w-3" /> Play Neon Bounce Now
        </button>
      );
    }
    if (text.toLowerCase().includes('cosmic dodger')) {
      return (
        <button 
          onClick={() => onPlayGame('cosmic-dodger')}
          className="mt-2 flex items-center gap-1 text-xs font-mono px-2 py-1 rounded bg-fuchsia-500/10 border border-fuchsia-500/30 text-fuchsia-400 hover:bg-fuchsia-500/20 transition-all cursor-pointer"
        >
          <Gamepad2 className="h-3 w-3" /> Play Cosmic Dodger Now
        </button>
      );
    }
    if (text.toLowerCase().includes('grid quest')) {
      return (
        <button 
          onClick={() => onPlayGame('grid-quest')}
          className="mt-2 flex items-center gap-1 text-xs font-mono px-2 py-1 rounded bg-purple-500/10 border border-purple-500/30 text-purple-400 hover:bg-purple-500/20 transition-all cursor-pointer"
        >
          <Gamepad2 className="h-3 w-3" /> Play Grid Quest Now
        </button>
      );
    }
    if (text.toLowerCase().includes('rpg') || text.toLowerCase().includes('chronicles')) {
      return (
        <button 
          onClick={() => onPlayGame('ai-rpg-adventure')}
          className="mt-2 flex items-center gap-1 text-xs font-mono px-2 py-1 rounded bg-fuchsia-500/10 border border-fuchsia-500/30 text-fuchsia-400 hover:bg-fuchsia-500/20 transition-all cursor-pointer"
        >
          <Gamepad2 className="h-3 w-3" /> Launch AI RPG Adventure
        </button>
      );
    }
    return null;
  };

  return (
    <>
      {/* Floating Action Button */}
      <button
        id="ai-companion-fab"
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-40 flex items-center gap-2 px-4 py-3 rounded-full bg-purple-600 text-white font-sans font-black text-sm tracking-wider shadow-[0_4px_25px_rgba(147,51,234,0.4)] hover:shadow-[0_4px_30px_rgba(147,51,234,0.6)] hover:scale-105 transition-all duration-300 cursor-pointer"
      >
        <Sparkles className="h-4.5 w-4.5 animate-pulse" />
        AI COMPANION
      </button>

      {/* Sidebar Panel */}
      {isOpen && (
        <div 
          id="ai-companion-sidebar" 
          className="fixed inset-y-0 right-0 z-50 w-full max-w-sm bg-[#050505] border-l border-zinc-800 shadow-[0_0_50px_rgba(0,0,0,0.9)] flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-zinc-800 bg-zinc-950">
            <div className="flex items-center gap-2">
              <Bot className="h-5 w-5 text-purple-400" />
              <div>
                <h3 className="font-sans font-bold text-sm text-zinc-200">Nexus AI Companion</h3>
                <span className="text-[10px] font-mono text-purple-400">Gemini 3.5-Flash Active</span>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button 
                onClick={resetChat} 
                className="p-1.5 text-zinc-500 hover:text-zinc-300 rounded hover:bg-zinc-900 transition-colors cursor-pointer"
                title="Reset Chat History"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <button 
                onClick={() => setIsOpen(false)} 
                className="p-1.5 text-zinc-500 hover:text-zinc-300 rounded hover:bg-zinc-900 transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 font-sans text-xs">
            {messages.map((msg) => (
              <div 
                key={msg.id} 
                className={`flex flex-col max-w-[85%] ${
                  msg.sender === 'user' ? 'ml-auto items-end' : 'mr-auto items-start'
                }`}
              >
                <div 
                  className={`p-3 rounded-xl leading-relaxed whitespace-pre-wrap ${
                    msg.sender === 'user'
                      ? 'bg-purple-600 text-white rounded-br-none shadow-md'
                      : 'bg-[#09090b] border border-zinc-800 text-zinc-300 rounded-bl-none'
                  }`}
                >
                  {/* Simplistic formatting helper for bold markdown in text */}
                  {msg.text.split('**').map((part, index) => 
                    index % 2 === 1 ? <strong key={index} className="text-purple-400 font-bold">{part}</strong> : part
                  )}
                  
                  {/* Inline game suggestion action buttons */}
                  {msg.sender === 'ai' && parseMessageAndSuggest(msg.text)}
                </div>
                <span className="text-[9px] font-mono text-zinc-600 mt-1">{msg.timestamp}</span>
              </div>
            ))}

            {isTyping && (
              <div className="flex items-center gap-1.5 p-3 bg-[#09090b] border border-zinc-800 rounded-xl rounded-bl-none max-w-[60%] mr-auto text-zinc-400 font-mono text-[10px]">
                <div className="w-1.5 h-1.5 bg-purple-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                <div className="w-1.5 h-1.5 bg-purple-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                <div className="w-1.5 h-1.5 bg-purple-500 rounded-full animate-bounce"></div>
                <span>Syncing logic...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick suggestions */}
          <div className="px-4 py-2 border-t border-zinc-800 bg-[#050505]">
            <p className="text-[10px] font-mono text-zinc-500 mb-1.5">Quick Actions:</p>
            <div className="flex flex-wrap gap-1.5">
              {suggestionChips.map((chip, i) => (
                <button
                  key={i}
                  onClick={() => handleSendMessage(chip.prompt)}
                  className="px-2.5 py-1 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-purple-500/30 text-[10px] font-sans text-zinc-300 rounded-full transition-all cursor-pointer"
                >
                  {chip.text}
                </button>
              ))}
            </div>
          </div>

          {/* Input field */}
          <div className="p-4 border-t border-zinc-800 bg-[#09090b]">
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Ask your companion..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage(inputValue)}
                className="flex-1 bg-zinc-950 border border-zinc-850 focus:border-purple-500/50 rounded-full px-3.5 py-2 text-xs text-white focus:outline-none"
              />
              <button
                onClick={() => handleSendMessage(inputValue)}
                className="p-2.5 rounded-full bg-purple-600 text-white hover:bg-purple-500 transition-all cursor-pointer shadow-md"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
