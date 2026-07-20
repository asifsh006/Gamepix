import { Gamepad2, ShieldCheck, Mail, HelpCircle, Heart } from 'lucide-react';

interface FooterProps {
  onNavigate: (view: 'home' | 'catalog' | 'blog' | 'faq' | 'dashboard' | 'contact' | 'legal') => void;
}

export default function Footer({ onNavigate }: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer id="app-footer" className="bg-[#050505] border-t border-zinc-800 pt-12 pb-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-8 border-b border-zinc-800">
          
          {/* Column 1: Brand & Desc */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => onNavigate('home')}>
              <div className="w-6 h-6 bg-purple-600 rounded-sm flex items-center justify-center italic text-white font-black text-xs shadow-[0_0_10px_rgba(147,51,234,0.4)]">
                N
              </div>
              <span className="font-sans font-black tracking-tighter text-lg text-white">
                ARCADE NEXUS<span className="text-purple-500">.</span>
              </span>
            </div>
            <p className="text-xs font-sans text-zinc-500 leading-relaxed max-w-xs">
              Your next-gen gaming arcade. Experience premium instant-play HTML5 games, track achievements, and unlock storytelling adventures powered live by Gemini AI.
            </p>
          </div>

          {/* Column 2: Platform Links */}
          <div>
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-400 mb-3">Games & Arcade</h4>
            <ul className="space-y-2 text-xs font-sans">
              <li>
                <button onClick={() => onNavigate('catalog')} className="text-zinc-500 hover:text-purple-400 transition-colors cursor-pointer">
                  All Free Games
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('catalog')} className="text-zinc-500 hover:text-purple-400 transition-colors cursor-pointer">
                  Play Classic Retro
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('catalog')} className="text-zinc-500 hover:text-purple-400 transition-colors cursor-pointer">
                  Dynamic AI RPG
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Help & Support */}
          <div>
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-400 mb-3">Support & Feedback</h4>
            <ul className="space-y-2 text-xs font-sans">
              <li>
                <button onClick={() => onNavigate('faq')} className="flex items-center gap-1.5 text-zinc-500 hover:text-purple-400 transition-colors cursor-pointer text-left">
                  <HelpCircle className="h-3.5 w-3.5 shrink-0" /> Frequently Asked Questions
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('contact')} className="flex items-center gap-1.5 text-zinc-500 hover:text-purple-400 transition-colors cursor-pointer text-left">
                  <Mail className="h-3.5 w-3.5 shrink-0" /> Send Portal Feedback
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: Legals */}
          <div>
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-400 mb-3">Legal Guidelines</h4>
            <ul className="space-y-2 text-xs font-sans">
              <li>
                <button onClick={() => onNavigate('legal')} className="flex items-center gap-1.5 text-zinc-500 hover:text-purple-400 transition-colors cursor-pointer text-left">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0" /> Privacy & Terms of Service
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('legal')} className="text-zinc-500 hover:text-purple-400 transition-colors cursor-pointer">
                  Cookie & Tracker Policy
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('legal')} className="text-zinc-500 hover:text-purple-400 transition-colors cursor-pointer">
                  DMCA Take Down requests
                </button>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom copyright line */}
        <div className="flex flex-col md:flex-row items-center justify-between pt-6 text-[11px] font-mono text-zinc-600">
          <p>© {currentYear} Arcade Nexus. All rights reserved.</p>
          <p className="flex items-center gap-1 mt-2 md:mt-0">
            Rendered with high-performance WebGL & React <Heart className="h-3 w-3 text-purple-500 fill-purple-500" />
          </p>
        </div>
      </div>
    </footer>
  );
}
