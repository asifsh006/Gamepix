export interface Game {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  category: 'action' | 'puzzle' | 'retro' | 'arcade' | 'ai-adventure';
  rating: number;
  plays: number;
  tags: string[];
  controls: string[];
  playable: boolean;
}

export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  image: string;
  date: string;
  author: string;
  category: string;
  readTime: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  xp: number;
  badgeColor: string;
}

export interface User {
  username: string;
  email: string;
  avatar: string;
  xp: number;
  level: number;
  favorites: string[];
  recentlyPlayed: string[];
  achievements: string[];
  highScores: Record<string, number>;
}

export interface CompanionMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

export interface RpgGameState {
  story: string;
  choices: string[];
  hp: number;
  xp: number;
  gold: number;
  inventory: string[];
  location: string;
  status: 'playing' | 'gameover' | 'victory';
}
