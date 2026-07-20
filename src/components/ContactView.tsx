import React, { useState, useEffect } from 'react';
import { Mail, Send, Terminal, ShieldAlert, Cpu, Sparkles, CheckCircle2 } from 'lucide-react';

export default function ContactView() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState('Feedback');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  const [subSuccess, setSubSuccess] = useState(false);

  const mockTerminalLogs = [
    'Establishing secure sockets handshake with Arcade Nexus core...',
    'Locating local region cluster ingress nodes...',
    'Preparing JSON transmission packets...',
    'Encrypting gamer profile signature...',
    'Sending feedback stream to queue index [NEX-4421]...',
    'Awaiting confirmation packet...',
    'Packet transmitted successfully! Status: 200 OK.'
  ];

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) return;

    setIsSubmitting(true);
    setLogs([]);
    setSubSuccess(false);

    // Stream logs line-by-line
    let logIdx = 0;
    const interval = setInterval(() => {
      if (logIdx < mockTerminalLogs.length) {
        setLogs(prev => [...prev, `[system] > ${mockTerminalLogs[logIdx]}`]);
        logIdx++;
      } else {
        clearInterval(interval);
        setIsSubmitting(false);
        setSubSuccess(true);
        // Clear form
        setName('');
        setEmail('');
        setMessage('');
      }
    }, 450);
  };

  return (
    <div id="contact-view-root" className="max-w-4xl mx-auto space-y-8 animate-fadeIn text-xs font-sans">
      
      {/* Page Heading */}
      <div className="space-y-2 text-center md:text-left max-w-lg">
        <div className="flex items-center gap-2 justify-center md:justify-start">
          <Mail className="h-5 w-5 text-purple-400" />
          <span className="font-mono text-xs uppercase text-purple-400 font-bold tracking-wider">Gateway Terminal</span>
        </div>
        <h2 className="text-3xl font-sans font-black text-white tracking-tight uppercase leading-tight">
          SYNC FEEDBACK OR INQUIRE
        </h2>
        <p className="text-xs text-zinc-400 leading-relaxed">
          Report bugs in any of our HTML5 games, submit business inquiries, or pitch features to our server administrators. We read every transmission.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Form Column */}
        <form onSubmit={handleContactSubmit} className="space-y-4 bg-[#09090b] border border-zinc-800 p-6 rounded-2xl shadow-xl">
          <div className="text-zinc-100 font-bold text-sm uppercase tracking-wider pb-2 border-b border-zinc-850">
            Submit Contact telemetry
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-mono text-zinc-400">Player Name</label>
            <input
              type="text"
              placeholder="Sora Tanaka"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-850 focus:border-purple-500/50 rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
              required
              disabled={isSubmitting}
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-mono text-zinc-400">Email Address</label>
            <input
              type="email"
              placeholder="sora@gamer.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-850 focus:border-purple-500/50 rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
              required
              disabled={isSubmitting}
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-mono text-zinc-400">Inquiry Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-850 focus:border-purple-500/50 rounded-lg px-3 py-2 text-xs text-zinc-300 focus:outline-none"
              disabled={isSubmitting}
            >
              <option>General Feedback</option>
              <option>Arcade Bug Report</option>
              <option>Gemini API Error</option>
              <option>Commercial Inquiries</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-mono text-zinc-400">Transmission Message</label>
            <textarea
              placeholder="Type your message here..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
              className="w-full bg-zinc-950 border border-zinc-850 focus:border-purple-500/50 rounded-lg px-3 py-2 text-xs text-white focus:outline-none resize-none"
              required
              disabled={isSubmitting}
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-sans font-bold text-xs tracking-wider transition-all cursor-pointer shadow-lg disabled:opacity-50 flex items-center justify-center gap-1.5"
          >
            <Send className="h-3.5 w-3.5" /> BEAM PACKET TRANSMISSION
          </button>
        </form>

        {/* Terminal/Log Column */}
        <div className="flex flex-col bg-[#050505] border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl h-full min-h-[300px]">
          {/* Header */}
          <div className="flex items-center gap-2 p-3.5 bg-zinc-950 border-b border-zinc-850">
            <Terminal className="h-4 w-4 text-purple-400" />
            <span className="font-mono text-xs text-zinc-400">Ingress Terminal Status</span>
            <div className="ml-auto flex gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80"></span>
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80"></span>
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80"></span>
            </div>
          </div>

          {/* Body */}
          <div className="flex-1 p-4 font-mono text-[10px] text-zinc-500 space-y-2 overflow-y-auto bg-zinc-950">
            {logs.length === 0 && !subSuccess && (
              <div className="text-zinc-600 italic">
                Awaiting transmission packet... Fill out the form and click Send to stream secure data.
              </div>
            )}

            {logs.map((log, i) => (
              <div key={i} className="leading-relaxed">
                {log}
              </div>
            ))}

            {isSubmitting && (
              <div className="text-purple-400 animate-pulse">
                [system] &gt; Syncing stream parameters...
              </div>
            )}

            {subSuccess && (
              <div className="space-y-4 pt-2">
                <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                  <span>TRANSMISSION COMPLETE SECURELY!</span>
                </div>
                <p className="text-zinc-400 font-sans leading-relaxed text-xs">
                  Your feedback packet was routed successfully to the Arcade Nexus core node. Our administrators will review your coordinates and reply shortly if needed. Thank you, Player!
                </p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
