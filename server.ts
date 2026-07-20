import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize GoogleGenAI client on the server
let ai: GoogleGenAI | null = null;
const apiKey = process.env.GEMINI_API_KEY;

if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
  try {
    ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
    console.log("Gemini AI client successfully initialized server-side.");
  } catch (error) {
    console.error("Failed to initialize Gemini AI client:", error);
  }
} else {
  console.warn("GEMINI_API_KEY environment variable is not set. AI features will operate in demo mode.");
}

// ---------------------- API ROUTES ----------------------

// Health Check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", apiInitialized: !!ai });
});

// AI Game Companion Endpoint
app.post("/api/gemini/companion", async (req, res) => {
  const { message, history } = req.body;

  if (!message) {
    res.status(400).json({ error: "Message is required." });
    return;
  }

  // If Gemini client is not initialized, run in a cute retro demo mode!
  if (!ai) {
    setTimeout(() => {
      res.json({
        text: `👾 [DEMO MODE] Nexus AI Companion: I'd love to chat more about retro gaming, cheat codes, or recommend some games! However, my Gemini API key is not yet set in 'Settings > Secrets'. Please configure it to unlock my full intelligence. In the meantime, try playing 'Neon Bounce' or 'Cosmic Dodger' – they are awesome retro arcades!`
      });
    }, 800);
    return;
  }

  try {
    const formattedHistory = (history || []).map((msg: any) => ({
      role: msg.sender === 'user' ? 'user' : 'model',
      parts: [{ text: msg.text }]
    }));

    // Add the current message to contents
    const contents = [...formattedHistory, { role: 'user', parts: [{ text: message }] }];

    const systemInstruction = `You are "Nexus AI", a cool, witty, and highly knowledgeable Retro Gaming Arcade Companion. You speak to arcade enthusiasts, casual players, and hardcore gamers.
Keep your responses relatively concise, engaging, and atmospheric. Use occasional ASCII symbols like 🎮, 👾, 🕹️, ⚡ or [SCORE] for flair.
You know about all games on the Retro Gaming Portal:
- "Neon Bounce": A retro neon brick-breaker. Point tips: target corners for speed reflections, control the bounce.
- "Cosmic Dodger": Starship dodging asteroids. Point tips: save shield bursts for emergencies, focus on plasma cell paths.
- "Grid Quest": Memory logic nodes. Tip: repeat and visual pattern-mapping works best.
- "AI Chronicles: Infinite RPG": live text-adventure.
You can also talk about retro game history (Pac-Man, Space Invaders, Zelda, Metroid, Doom), write mockup retro cheat codes (e.g. "UP, UP, DOWN, DOWN..."), suggest trivia, and match the dark, neon cyberpunk-arcade aesthetic. Avoid dry corporate jargon!`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.8,
      }
    });

    res.json({ text: response.text || "I was stumped on that one! Try another gaming question." });
  } catch (error: any) {
    console.error("Error in companion API:", error);
    res.status(500).json({ error: error.message || "An error occurred with Gemini." });
  }
});

// AI Text RPG Adventure Generator Endpoint
app.post("/api/gemini/generate-rpg", async (req, res) => {
  const { action, state, characterType } = req.body;

  if (!ai) {
    // Return mock RPG progression if Gemini is missing
    const isFirstRun = !state || !state.story;
    const hp = state ? state.hp : 100;
    const gold = state ? state.gold : 10;
    const xp = state ? state.xp : 0;
    const inventory = state ? state.inventory : ["Rusty Dagger", "Health Potion"];
    const location = state ? state.location : "Whispering Caves";

    let story = "";
    let choices: string[] = [];
    let newHp = hp;
    let newGold = gold;
    let newXp = xp;
    let newInventory = [...inventory];
    let newLocation = location;
    let newStatus: 'playing' | 'gameover' | 'victory' = 'playing';

    if (isFirstRun) {
      story = `👾 [DEMO MODE] You awake in the damp darkness of the ${location} as a ${characterType || "Warrior"}. Water drips from stalactites. You hold a glowing ${newInventory[0]}. Two paths diverge: a narrow glowing crevice, and a wide tunnel echoing with strange growls.`;
      choices = ["Investigate the narrow crevice", "Venture into the wide tunnel", "Drink your Health Potion"];
    } else {
      if (action.includes("crevice")) {
        newLocation = "Glimmering Grotto";
        story = `You squeeze through the crevice and find a pool of liquid starlight! A small fairy offers you a crystal shield in exchange for a potion, or you can bathe in the light to recover strength.`;
        choices = ["Trade your Health Potion for the Crystal Shield", "Bathe in the pool of starlight (+20 HP)", "Head back to the main cavern"];
        newXp += 20;
      } else if (action.includes("tunnel")) {
        story = `A wild shadow goblin leaps from the rocks! It swings a spiked club. Your combat instincts kick in. You can stand your ground with your ${newInventory[0]} or try to run!`;
        choices = ["Slash at the goblin (+10 XP, -15 HP)", "Flee back into the safety of the starting cave", "Offer the goblin 5 gold coins"];
        newHp = Math.max(0, hp - 15);
        newXp += 10;
      } else if (action.includes("Potion")) {
        if (newInventory.includes("Health Potion")) {
          newHp = Math.min(100, hp + 30);
          newInventory = newInventory.filter(i => i !== "Health Potion");
          story = `You drink the soothing potion. Warmth flows through your chest, restoring 30 HP. Your inventory is updated. What will you do next?`;
          choices = ["Investigate the crevice", "Venture into the wide tunnel"];
        } else {
          story = `You search your backpack but find no potions left! The goblin laughs in the shadows.`;
          choices = ["Flee immediately!", "Draw weapon and fight"];
        }
      } else {
        story = `You successfully execute: "${action}". You find some ancient bronze coins (+5 Gold) and gain experience (+15 XP). The dungeon air feels colder.`;
        newGold += 5;
        newXp += 15;
        choices = ["Explore deeper into the labyrinth", "Rest and scan the surroundings", "Return to starting chamber"];
      }
    }

    if (newHp <= 0) {
      newStatus = 'gameover';
      story = `Your vision fades to black. The dangers of the cave have claimed another brave soul. GAME OVER. Play again!`;
      choices = ["Restart Adventure"];
    }

    setTimeout(() => {
      res.json({
        story: story,
        choices: choices,
        hp: newHp,
        xp: newXp,
        gold: newGold,
        inventory: newInventory,
        location: newLocation,
        status: newStatus
      });
    }, 800);
    return;
  }

  try {
    const isFirstRun = !state || !state.story;
    let prompt = "";

    if (isFirstRun) {
      prompt = `Start a brand-new retro fantasy text RPG adventure. The player chosen character class is a "${characterType || "Warrior"}".
Draft the opening scene, current setting name, and provide 3-4 interactive, engaging action choices. Start them off with some starting inventory items.`;
    } else {
      prompt = `The player decided to take this action: "${action}".
Current Game State:
- Location: ${state.location}
- HP: ${state.hp}/100
- XP: ${state.xp}
- Gold: ${state.gold}
- Inventory: ${JSON.stringify(state.inventory)}
- Status: ${state.status}

Resolve this action. Progress the story in a detailed, atmospheric way.
Update the game state variables dynamically based on what happened (e.g. if they fought monsters, they might lose HP and gain XP/Gold; if they found chest, add items; if they used potion, increase HP and remove from inventory).
Provide 3-4 distinct next choices.
If HP hits 0, set status to "gameover". If they complete an epic challenge (like beating a final boss or finding the central relic), set status to "victory".`;
    }

    const systemInstruction = `You are an expert game master for a fantasy text RPG. Your writing style is rich, descriptive, and retro-themed.
You MUST output your response in STRICT JSON matching the schema provided.
Keep the narrative descriptions engaging but concise (under 120 words). Ensure that numerical changes (HP, XP, Gold) are balanced and logical. Max HP is 100. Min HP is 0. If HP becomes 0, status must be "gameover".`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.85,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["story", "choices", "hp", "xp", "gold", "inventory", "location", "status"],
          properties: {
            story: {
              type: Type.STRING,
              description: "The narrative description of the consequence of the player's action and their new surroundings."
            },
            choices: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "3 to 4 engaging action options for the user. Keep them short (under 10 words each)."
            },
            hp: {
              type: Type.INTEGER,
              description: "The updated health points (0-100). Subtract HP if taking damage, add if healing."
            },
            xp: {
              type: Type.INTEGER,
              description: "The updated experience points."
            },
            gold: {
              type: Type.INTEGER,
              description: "The updated gold count."
            },
            inventory: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "The complete updated array of item names currently carried."
            },
            location: {
              type: Type.STRING,
              description: "The current localized zone or dungeon chamber name."
            },
            status: {
              type: Type.STRING,
              description: "Must be exactly 'playing', 'gameover', or 'victory'."
            }
          }
        }
      }
    });

    const resultText = response.text || "{}";
    const resultObj = JSON.parse(resultText);
    res.json(resultObj);
  } catch (error: any) {
    console.error("Error in RPG generator API:", error);
    res.status(500).json({ error: error.message || "An error occurred with Gemini." });
  }
});

// ---------------------- VITE MIDDDLEWARE SETUP & BOOT ----------------------

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Start Server on PORT 3000
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
