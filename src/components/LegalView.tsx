import { useState } from 'react';
import { ShieldCheck, FileText, Lock, Globe } from 'lucide-react';

export default function LegalView() {
  const [activeTab, setActiveTab] = useState<'privacy' | 'terms' | 'cookie' | 'dmca'>('privacy');

  const tabs = [
    { id: 'privacy', label: 'Privacy Policy', icon: Lock },
    { id: 'terms', label: 'Terms of Service', icon: FileText },
    { id: 'cookie', label: 'Cookie Policy', icon: Globe },
    { id: 'dmca', label: 'DMCA Takedown', icon: ShieldCheck }
  ];

  return (
    <div id="legal-view-root" className="max-w-4xl mx-auto space-y-6 animate-fadeIn text-xs font-sans">
      
      {/* Tab Selectors */}
      <div className="flex flex-wrap gap-2 pb-2 border-b border-zinc-800">
        {tabs.map((tab) => {
          const TabIcon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg font-sans font-bold text-xs transition-all cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-purple-600/10 text-purple-400 border border-purple-500/30'
                  : 'bg-[#09090b] border border-zinc-800 text-zinc-500 hover:text-zinc-300'
              }`}
            >
              <TabIcon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Content Readers */}
      <div className="bg-[#09090b] border border-zinc-800 p-6 md:p-8 rounded-2xl leading-relaxed text-zinc-300 space-y-4">
        
        {activeTab === 'privacy' && (
          <div className="space-y-4">
            <h3 className="text-lg font-sans font-black text-zinc-100 uppercase tracking-tight">PRIVACY POLICY STATEMENT</h3>
            <p className="text-[11px] text-zinc-500 font-mono">Last updated: July 20, 2026</p>
            <p>
              At Arcade Nexus, we respect your privacy. This statement explains how data is cached, retrieved, and stored.
            </p>
            <h4 className="font-bold text-sm text-zinc-200">1. Data Collected Locally</h4>
            <p>
              Your high scores, achievements unlocked, recently played games, and user settings are stored locally on your device via standard client-side browser Cache and LocalStorage. None of this data is collected on third-party remote advertising nodes.
            </p>
            <h4 className="font-bold text-sm text-zinc-200">2. Full-Stack API Telemetry</h4>
            <p>
              When playing games that leverage artificial intelligence (such as our AI Chronicles RPG or the AI Game Companion), transmission text prompt sequences are safely dispatched to our secure Express backend proxy. This proxy communicates directly with Google Gemini LLMs. Your personal credentials (email, exact username) are never dispatched to outside LLM model logs.
            </p>
            <h4 className="font-bold text-sm text-zinc-200">3. Contact Telemetry</h4>
            <p>
              When submitting inquiries via our Gateway terminal, submitted data is routed securely. We do not Sell, Rent, or trade any player contact files.
            </p>
          </div>
        )}

        {activeTab === 'terms' && (
          <div className="space-y-4">
            <h3 className="text-lg font-sans font-black text-zinc-100 uppercase tracking-tight">TERMS OF SERVICE AGREEMENT</h3>
            <p className="text-[11px] text-zinc-500 font-mono">Last updated: July 20, 2026</p>
            <p>
              Welcome to Arcade Nexus. By exploring, booting, or interacting with our arcade catalog and AI companion models, you agree to comply with these terms.
            </p>
            <h4 className="font-bold text-sm text-zinc-200">1. Proper Terminal Conduct</h4>
            <p>
              You agree not to spam, injection-hack, cross-script, or overwhelm the backend API proxy. Typing offensive prompt combinations into our AI generator terminals will result in immediate session suspension.
            </p>
            <h4 className="font-bold text-sm text-zinc-200">2. Free Entertainment Deck</h4>
            <p>
              All micro-games on this platform are completely free and for recreation purposes only. High-score achievements do not represent exchangeable real-world monetary tokens, cryptocurrencies, or physical gift cards.
            </p>
            <h4 className="font-bold text-sm text-zinc-200">3. Absolute Disclaimer</h4>
            <p>
              These games are provided "AS-IS" without warranties of any kind. We are not liable for any game latency, canvas crashing, or score progress loss resulting from browser Cache clear-outs.
            </p>
          </div>
        )}

        {activeTab === 'cookie' && (
          <div className="space-y-4">
            <h3 className="text-lg font-sans font-black text-zinc-100 uppercase tracking-tight">COOKIE & LOCAL STORAGE POLICY</h3>
            <p className="text-[11px] text-zinc-500 font-mono">Last updated: July 20, 2026</p>
            <p>
              Arcade Nexus operates with strict minimalist data structures. We do not use intrusive third-party cross-site advertising cookies.
            </p>
            <h4 className="font-bold text-sm text-zinc-200">What do we store?</h4>
            <ul className="list-disc pl-5 space-y-1 text-zinc-400">
              <li><strong>Local Storage Profile:</strong> Caches your custom gamer ID, XP count, Level progress, favorited games list, and score milestones.</li>
              <li><strong>Session Cookies:</strong> Temporarily saves login tokens to keep your arcade deck synced across navigation tabs during your session.</li>
            </ul>
          </div>
        )}

        {activeTab === 'dmca' && (
          <div className="space-y-4">
            <h3 className="text-lg font-sans font-black text-zinc-100 uppercase tracking-tight">DMCA COPYRIGHT TAKEDOWN GUIDELINES</h3>
            <p className="text-[11px] text-zinc-500 font-mono">Last updated: July 20, 2026</p>
            <p>
              Arcade Nexus complies with intellectual property laws. All games in our portal are custom-developed in-house or utilize open-source materials.
            </p>
            <h4 className="font-bold text-sm text-zinc-200">Takedown Notices</h4>
            <p>
              If you identify copyrighted assets, images, or game sounds rendered without your authorization, please dispatch a formal DMCA take-down notice containing your digital signature, the exact URLs, and copyright proofs to our support line at: <span className="text-purple-400 font-mono">dmca@arcadenexus.com</span>. We will review and purge appropriate elements within 48 hours.
            </p>
          </div>
        )}

      </div>
    </div>
  );
}
