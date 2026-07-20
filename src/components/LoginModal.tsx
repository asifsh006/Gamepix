import React, { useState } from 'react';
import { X, Lock, Mail, User, Shield, Gamepad2 } from 'lucide-react';
import { User as UserType } from '../types';

interface LoginModalProps {
  onClose: () => void;
  onLogin: (user: UserType) => void;
}

const AVATARS = [
  { id: 'cyborg', name: 'Cyber Hunter', url: 'https://images.unsplash.com/photo-1566492031773-4f4e44671857?auto=format&fit=crop&w=150&h=150&q=80' },
  { id: 'retro', name: 'Console Master', url: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=150&h=150&q=80' },
  { id: 'captain', name: 'Star Captain', url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80' },
  { id: 'cat', name: 'Space Dodger Cat', url: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=150&h=150&q=80' }
];

export default function LoginModal({ onClose, onLogin }: LoginModalProps) {
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(AVATARS[0].url);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please fill in all standard credentials.');
      return;
    }

    if (isRegister && !username) {
      setError('Please choose a legendary username.');
      return;
    }

    // Prepare custom player state
    const userState: UserType = {
      username: isRegister ? username : email.split('@')[0],
      email: email,
      avatar: selectedAvatar,
      xp: 0,
      level: 1,
      favorites: [],
      recentlyPlayed: [],
      achievements: [],
      highScores: {}
    };

    onLogin(userState);
    onClose();
  };

  return (
    <div id="login-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div 
        id="login-card" 
        className="relative w-full max-w-md overflow-hidden bg-[#09090b] border border-zinc-800 rounded-2xl shadow-[0_0_50px_rgba(147,51,234,0.15)] flex flex-col"
      >
        {/* Glow effect */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-1 bg-purple-500 rounded-full shadow-[0_0_15px_rgba(147,51,234,0.8)]" />

        {/* Header */}
        <div className="flex items-center justify-between p-6 pb-2">
          <div className="flex items-center gap-2">
            <Gamepad2 className="h-5 w-5 text-purple-400" />
            <span className="font-sans font-bold uppercase tracking-wider text-sm text-zinc-300">
              {isRegister ? 'New Account Sync' : 'Retro Terminal Auth'}
            </span>
          </div>
          <button 
            onClick={onClose}
            className="p-1 text-zinc-500 hover:text-white rounded-md hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="text-center space-y-1 mb-2">
            <h2 className="font-sans text-2xl font-black text-white tracking-tight">
              {isRegister ? 'Join Arcade Nexus' : 'Welcome Back Player'}
            </h2>
            <p className="text-xs text-zinc-500">
              {isRegister ? 'Set up your player profile and start earning achievements!' : 'Log in to sync your high scores and favorites across sessions.'}
            </p>
          </div>

          {error && (
            <div className="p-3 text-xs bg-rose-950/40 border border-rose-900/50 rounded-lg text-rose-400 font-mono">
              ⚡ Error: {error}
            </div>
          )}

          {isRegister && (
            <div className="space-y-1">
              <label className="block text-xs font-mono text-zinc-400">Username</label>
              <div className="relative">
                <User className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
                <input
                  type="text"
                  placeholder="GamerTag99"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-850 rounded-lg pl-10 pr-4 py-2 text-sm text-white focus:outline-none focus:border-purple-500/50"
                  required
                />
              </div>
            </div>
          )}

          <div className="space-y-1">
            <label className="block text-xs font-mono text-zinc-400">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
              <input
                type="email"
                placeholder="player@arcade.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-850 rounded-lg pl-10 pr-4 py-2 text-sm text-white focus:outline-none focus:border-purple-500/50"
                required
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-mono text-zinc-400">Security Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-850 rounded-lg pl-10 pr-4 py-2 text-sm text-white focus:outline-none focus:border-purple-500/50"
                required
              />
            </div>
          </div>

          {/* Avatar selector for Register */}
          {isRegister && (
            <div className="space-y-2 pt-1">
              <label className="block text-xs font-mono text-zinc-400">Choose Player Avatar</label>
              <div className="grid grid-cols-4 gap-2">
                {AVATARS.map((avatar) => (
                  <button
                    key={avatar.id}
                    type="button"
                    onClick={() => setSelectedAvatar(avatar.url)}
                    className={`relative p-1 rounded-lg border overflow-hidden transition-all cursor-pointer ${
                      selectedAvatar === avatar.url 
                        ? 'border-purple-500 bg-purple-500/10 shadow-[0_0_8px_rgba(147,51,234,0.4)]' 
                        : 'border-zinc-800 bg-zinc-950/50 hover:border-zinc-700'
                    }`}
                  >
                    <img 
                      src={avatar.url} 
                      alt={avatar.name} 
                      className="h-10 w-full object-cover rounded"
                      referrerPolicy="no-referrer"
                    />
                    <div className="text-[9px] font-mono mt-1 text-zinc-400 text-center truncate">{avatar.name}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          <button
            type="submit"
            className="w-full py-2.5 rounded-full bg-purple-600 hover:bg-purple-500 text-white font-sans font-bold text-sm tracking-wider shadow-[0_0_15px_rgba(147,51,234,0.3)] transition-all cursor-pointer"
          >
            {isRegister ? 'PROVISION PROFILE' : 'INITIATE SYNC'}
          </button>
        </form>

        {/* Footer info & Toggle */}
        <div className="p-6 bg-zinc-950/50 border-t border-zinc-800 flex justify-between items-center text-xs">
          <span className="text-zinc-500">
            {isRegister ? 'Already have an account?' : 'Need a player profile?'}
          </span>
          <button
            type="button"
            onClick={() => {
              setIsRegister(!isRegister);
              setError('');
            }}
            className="text-purple-400 hover:text-purple-300 font-bold underline cursor-pointer"
          >
            {isRegister ? 'Sign In' : 'Sign Up Free'}
          </button>
        </div>
      </div>
    </div>
  );
}
