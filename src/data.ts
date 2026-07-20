import { Game, BlogPost, Achievement } from './types';

export const GAMES: Game[] = [
  {
    id: 'neon-bounce',
    title: 'Neon Bounce',
    description: 'A classic retro brick-breaker styled with vibrant neon colors, dynamic physical ball reflections, responsive sound effects, and escalating difficulty speeds. Smash all neon blocks and top the leaderboard!',
    thumbnail: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=400&h=250&q=80',
    category: 'arcade',
    rating: 4.8,
    plays: 14205,
    tags: ['Classic', 'Retro', 'Physics', 'Instant Play'],
    controls: ['Mouse / Touch: Drag paddle left/right', 'Spacebar: Launch ball'],
    playable: true
  },
  {
    id: 'cosmic-dodger',
    title: 'Cosmic Dodger',
    description: 'Man the controls of a starship escaping an expanding asteroid field! Dodge cosmic hazards, collect rare plasma fuel cells, and score points before the field overwhelms your shields.',
    thumbnail: 'https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?auto=format&fit=crop&w=400&h=250&q=80',
    category: 'action',
    rating: 4.7,
    plays: 9812,
    tags: ['Endless', 'Sci-Fi', 'Quick Reflexes', 'Starship'],
    controls: ['Left/Right Arrows or Mouse: Steer starship', 'Double Tap: Shield burst'],
    playable: true
  },
  {
    id: 'grid-quest',
    title: 'Grid Quest',
    description: 'A brilliant tactical memory grid challenge. Memorize the glowing safe path across the circuit, and repeat it perfectly. One wrong node, and the circuit resets. How deep can you dive into the grid?',
    thumbnail: 'https://images.unsplash.com/photo-1508739773434-c26b3d09e071?auto=format&fit=crop&w=400&h=250&q=80',
    category: 'puzzle',
    rating: 4.6,
    plays: 6540,
    tags: ['Puzzle', 'Logic', 'Memory', 'Mind Gym'],
    controls: ['Click/Touch: Select nodes in order', 'R: Quick Reset level'],
    playable: true
  },
  {
    id: 'ai-rpg-adventure',
    title: 'AI Chronicles: Infinite RPG',
    description: 'A breakthrough interactive text role-playing game powered live by Gemini AI! Choose your hero type, embark on dynamically drafted quests, collect artifacts, fight monsters, and shape your own narrative destiny.',
    thumbnail: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=400&h=250&q=80',
    category: 'ai-adventure',
    rating: 4.9,
    plays: 24900,
    tags: ['AI Powered', 'RPG', 'Interactive', 'Infinite Story'],
    controls: ['Buttons: Choose your path', 'Text Input: Enter custom action (Gemini generates output!)'],
    playable: true
  },
  // Curated Mock Catalog Entries
  {
    id: 'cyberpunk-drift',
    title: 'Cyberpunk Drift 2099',
    description: 'High-octane neon drifting through futuristic city highways. Weave between hover-vehicles, dodge high-speed barricades, and customize your engine with cybernetic modules.',
    thumbnail: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=400&h=250&q=80',
    category: 'action',
    rating: 4.5,
    plays: 42100,
    tags: ['Racing', 'Cyberpunk', 'Simulation'],
    controls: ['A/D / Arrows: Steer vehicle', 'Shift: Nitrous Oxide', 'Space: Handbrake'],
    playable: false
  },
  {
    id: 'pixel-dungeon',
    title: 'Pixel Dungeon crawler',
    description: 'Delve deep into procedural subterranean chambers. Slay skeletal guardians, discover magic spellbooks, and secure legendary treasures to return to the surface.',
    thumbnail: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=400&h=250&q=80',
    category: 'retro',
    rating: 4.4,
    plays: 18900,
    tags: ['Retro', 'Rogue-like', 'RPG', 'Pixel Art'],
    controls: ['W/A/S/D: Move adventurer', 'E: Interact', '1-5: Spell inventory'],
    playable: false
  },
  {
    id: 'quantum-loop',
    title: 'Quantum Loop Paradox',
    description: 'A mind-bending temporal puzzle platformer. Record your movements, reverse time, and cooperate with your past self clones to disable spatial compression grids.',
    thumbnail: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=400&h=250&q=80',
    category: 'puzzle',
    rating: 4.3,
    plays: 12500,
    tags: ['Puzzle', 'Sci-Fi', 'Time Manipulation'],
    controls: ['W/A/S/D: Move/Jump', 'Q: Record Loop', 'Space: Reverse Time'],
    playable: false
  }
];

export const BLOG_POSTS: BlogPost[] = [
  {
    id: 'ai-role-in-gaming',
    title: 'How AI is Transforming Dynamic Storytelling in Indie Games',
    excerpt: 'Explore how large language models like Gemini are shifting game designs from branching static dialog trees to living, infinite procedural role-playing worlds.',
    content: `For decades, role-playing games have relied on pre-written dialogues, branching options, and finite paths. Game designers spent thousands of hours writing script books, yet players still ran into invisible barriers.

Today, we are witnessing a revolutionary convergence of artificial intelligence and game design. By leveraging advanced generative models, developers can design games where every NPC is an autonomous agent with distinct personalities, memories, and motivations. 

In our featured **AI Chronicles: Infinite RPG** on this portal, you can experience this shift firsthand. Instead of choosing from simple fixed dialogue branches, you can type any action or speech, and the AI backend dynamically resolves the consequences, updating your stats, inventory, and environment in real-time. This is not just a technological gimmick; it represents the birth of a new artistic medium where stories are co-authored by human imagination and machine reasoning.`,
    image: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=800&h=400&q=80',
    date: 'July 18, 2026',
    author: 'Alex Mercer',
    category: 'Industry',
    readTime: '5 min read'
  },
  {
    id: 'mastering-html5-canvas',
    title: 'Mastering High-Performance HTML5 Canvas Rendering in React',
    excerpt: 'Learn the core techniques for maintaining 60 FPS in React games, handling the component lifecycle, and implementing game loops without triggering re-renders.',
    content: `HTML5 Canvas is a powerful rendering API, but connecting it with React's state-driven lifecycle can lead to bottleneck traps. If your canvas forces a React re-render 60 times a second, your performance will tank.

To master game physics and smooth rendering inside a React component, you must separate state rendering from canvas rendering:
1. **Use React Refs**: Keep a ref for the canvas DOM node and another ref for game variables (positions, velocities, active keystrokes).
2. **Implement a Pure Game Loop**: Use 'requestAnimationFrame' in a 'useEffect' hook. Keep the loop running purely on refs, drawing frame-by-frame.
3. **Selectively Update React State**: Only call state updates for high scores, game-over statuses, or player level-ups.

In our games, Neon Bounce and Cosmic Dodger, we implement these performance standards to ensure fluid, lag-free gameplay even on low-end mobile web browsers. Check out the source code to see how refs are bound securely to provide maximum 60FPS precision.`,
    image: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&h=400&q=80',
    date: 'June 30, 2026',
    author: 'Sora Tanaka',
    category: 'Development',
    readTime: '7 min read'
  },
  {
    id: 'retro-revival-arcade',
    title: 'The Retro Arcade Revival: Why Simplicity Still Rules The Screen',
    excerpt: 'In an era of hyper-realistic 4K graphics, why are simple mechanics like Pong, Breakout, and space dodgers making a massive comeback?',
    content: `Modern AAA video games boast cinematic 4K resolutions, realistic physical rendering, and motion-captured Hollywood voice casts. Yet, millions of active players are flocking back to classic, simple retro titles.

The appeal of retro arcade games lies in their "cognitive immediacy." You don't need to sit through a 20-minute tutorial, read 50 lore entries, or manage complex skill trees. You press start, you drag a paddle, you survive.

Our gaming hub pays tribute to this core philosophy. Games like **Neon Bounce** take the timeless mechanics of retro brick-breakers and add a polished dark aesthetic, responsive physics, and crisp ambient music to create immediate, micro-dose gaming satisfaction. Next time you have five minutes, log in, beat your high score, and experience the pure, unadulterated joy of early arcade gaming.`,
    image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=800&h=400&q=80',
    date: 'May 12, 2026',
    author: 'Elena Rostova',
    category: 'Culture',
    readTime: '4 min read'
  }
];

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first-play',
    title: 'Arcade Rookie',
    description: 'Launch and play any arcade game on the portal.',
    icon: 'Play',
    xp: 100,
    badgeColor: 'from-blue-500 to-indigo-600'
  },
  {
    id: 'bounce-50',
    title: 'Block Destroyer',
    description: 'Score 50 points or more in a single session of Neon Bounce.',
    icon: 'Trophy',
    xp: 250,
    badgeColor: 'from-cyan-400 to-teal-500'
  },
  {
    id: 'dodge-100',
    title: 'Meteor Evader',
    description: 'Score 100 points or more in Cosmic Dodger.',
    icon: 'Zap',
    xp: 300,
    badgeColor: 'from-amber-400 to-orange-500'
  },
  {
    id: 'quest-level-5',
    title: 'Memory Oracle',
    description: 'Complete Stage 5 or higher in Grid Quest.',
    icon: 'Cpu',
    xp: 350,
    badgeColor: 'from-purple-500 to-pink-500'
  },
  {
    id: 'ai-chronicler',
    title: 'AI Loreweaver',
    description: 'Take 5 actions in the AI Chronicles: Infinite RPG adventure.',
    icon: 'Sparkles',
    xp: 400,
    badgeColor: 'from-violet-600 to-fuchsia-600'
  }
];

export const FAQS = [
  {
    question: 'Are all games on this portal free to play?',
    answer: 'Yes! All available arcade games and AI-powered text games on our portal are 100% free. There are no hidden subscription fees, lockouts, or paywalls.'
  },
  {
    question: 'How do I save my achievements and high scores?',
    answer: 'Your high scores, unlocked achievements, play history, and favorite games are automatically saved directly in your web browser using secure local storage. If you create a profile, this data is cached to customize your personal gaming dashboard.'
  },
  {
    question: 'How does the Gemini AI Chronicles RPG game work?',
    answer: 'The AI Chronicles RPG makes dynamic calls to a server-side Gemini AI model. The model acts as a "Game Master," keeping track of your health, inventory, and level, while drafting unique storytelling narrative responses based on your text input or choice prompts.'
  },
  {
    question: 'Can I play these games on my mobile phone?',
    answer: 'Absolutely! Every single game, navbar, and sidebar on this portal is fully mobile-responsive and supports drag and tap touch-gestures, so you can enjoy high-performance arcade fun on the go.'
  },
  {
    question: 'How does the AI Game Companion work?',
    answer: 'The AI Companion is always accessible via the chat bar on the side of your screen. It leverages Gemini to answer game trivia, suggest games in our library based on your mood, and write retro-themed cheat codes or lore discussions.'
  }
];
