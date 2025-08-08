export type BotTheme = 'violet' | 'emerald' | 'amber' | 'sky';

export type ChatRole = 'user' | 'assistant' | 'system';

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  timestamp: number;
}

export interface BotDocument {
  id: string;
  name: string;
  size: number;
  pages: number;
  text: string; // extracted plain text
}

export interface BotConfig {
  id: string;
  name: string;
  theme: BotTheme;
  language: 'es' | 'en' | 'pt' | 'fr';
  tone: 'neutral' | 'formal' | 'amigable' | 'creativo';
  model: 'demo' | 'openai' | 'ollama' | 'mistral' | 'llama' | 'gemma' | 'groq' | 'openrouter' | 'perplexity';
  allowCreative: boolean;
  allowWebSearch: boolean;
  gaId?: string;
  avatar?: string; // emoji or URL
  welcomeMessage?: string;
  systemPrompt?: string;
  temperature?: number;
  maxTokens?: number;
  retrieverTopK?: number;
  createdAt: number;
  updatedAt: number;
  documents: BotDocument[];
}

const BOTS_KEY = 'pdf_chat_bots_v1';
const CONV_KEY = 'pdf_chat_conversations_v1';

function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export const BotStore = {
  all(): BotConfig[] {
    const raw = localStorage.getItem(BOTS_KEY);
    return raw ? (JSON.parse(raw) as BotConfig[]) : [];
  },
  get(id: string): BotConfig | undefined {
    return this.all().find(b => b.id === id);
  },
  saveAll(bots: BotConfig[]) {
    localStorage.setItem(BOTS_KEY, JSON.stringify(bots));
  },
  create(name: string): BotConfig {
    const bots = this.all();
    const now = Date.now();
    const bot: BotConfig = {
      id: uid(),
      name,
      theme: 'violet',
      language: 'es',
      tone: 'neutral',
      model: 'demo',
      allowCreative: false,
      allowWebSearch: false,
      welcomeMessage: '¡Hola! Soy tu asistente. Pregúntame sobre tus documentos.',
      systemPrompt: '',
      temperature: 0.2,
      maxTokens: 512,
      retrieverTopK: 3,
      createdAt: now,
      updatedAt: now,
      documents: [],
    };
    bots.unshift(bot);
    this.saveAll(bots);
    return bot;
  },
  update(bot: BotConfig) {
    const bots = this.all().map(b => (b.id === bot.id ? { ...bot, updatedAt: Date.now() } : b));
    this.saveAll(bots);
  },
  remove(id: string) {
    const bots = this.all().filter(b => b.id !== id);
    this.saveAll(bots);
  }
};

export interface ConversationLog {
  id: string;
  botId: string;
  startedAt: number;
  endedAt?: number;
  userId?: string;
  courseId?: string;
  rating?: number;
  messages: ChatMessage[];
}

export const ConversationStore = {
  all(): ConversationLog[] {
    const raw = localStorage.getItem(CONV_KEY);
    return raw ? (JSON.parse(raw) as ConversationLog[]) : [];
  },
  byBot(botId: string): ConversationLog[] {
    return this.all().filter(c => c.botId === botId);
  },
  start(botId: string, opts?: { userId?: string; courseId?: string }): ConversationLog {
    const conv: ConversationLog = {
      id: uid(),
      botId,
      startedAt: Date.now(),
      userId: opts?.userId,
      courseId: opts?.courseId,
      messages: []
    };
    const all = this.all();
    all.push(conv);
    localStorage.setItem(CONV_KEY, JSON.stringify(all));
    return conv;
  },
  append(convId: string, message: ChatMessage) {
    const all = this.all();
    const idx = all.findIndex(c => c.id === convId);
    if (idx >= 0) {
      all[idx].messages.push(message);
      localStorage.setItem(CONV_KEY, JSON.stringify(all));
    }
  },
  end(convId: string) {
    const all = this.all();
    const idx = all.findIndex(c => c.id === convId);
    if (idx >= 0) {
      all[idx].endedAt = Date.now();
      localStorage.setItem(CONV_KEY, JSON.stringify(all));
    }
  },
  setRating(convId: string, rating: number) {
    const all = this.all();
    const idx = all.findIndex(c => c.id === convId);
    if (idx >= 0) {
      all[idx].rating = rating;
      localStorage.setItem(CONV_KEY, JSON.stringify(all));
    }
  },
  exportCSV(botId: string): string {
    const logs = this.byBot(botId);
    const rows = [
      ['conversation_id','bot_id','timestamp','role','content','user_id','course_id','rating'],
      ...logs.flatMap(log => log.messages.map(m => [
        log.id, 
        botId, 
        new Date(m.timestamp).toISOString(), 
        m.role, 
        m.content.replace(/\n/g,' '),
        log.userId ?? '',
        log.courseId ?? '',
        (log.rating ?? '').toString()
      ]))
    ];
    return rows.map(r => r.map(v => '"' + (v ?? '').toString().replace(/"/g,'""') + '"').join(',')).join('\n');
  }
};
