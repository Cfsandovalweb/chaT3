import { useEffect, useMemo, useRef, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { BotConfig, ChatMessage, ConversationStore } from '@/store/bots';
import { answerFromDocs } from '@/utils/retrieval';
import BotAvatar from './BotAvatar';

interface ChatWidgetProps {
  bot: BotConfig;
  mode?: 'widget' | 'modal' | 'fullscreen';
}

export const ChatWidget = ({ bot, mode = 'widget' }: ChatWidgetProps) => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [rating, setRating] = useState<number | null>(null);
  const convIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!convIdRef.current) {
      const params = new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '');
      const userId = params.get('user_id') || undefined;
      const courseId = params.get('course_id') || undefined;
      convIdRef.current = ConversationStore.start(bot.id, { userId, courseId }).id;
    }
    return () => {
      if (convIdRef.current) ConversationStore.end(convIdRef.current);
    };
  }, [bot.id]);

  const containerClass = useMemo(() => {
    const themeClass = `theme-${bot.theme}`;
    if (mode === 'fullscreen') return `${themeClass} min-h-screen p-4`;
    return `${themeClass}`;
  }, [bot.theme, mode]);

  const onSend = async () => {
    const text = input.trim();
    if (!text) return;
    const userMsg: ChatMessage = { id: crypto.randomUUID?.() || Math.random().toString(), role: 'user', content: text, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    if (convIdRef.current) ConversationStore.append(convIdRef.current, userMsg);
    setInput('');

    // Retrieval over PDFs (demo LLM)
    const { answer, sources } = answerFromDocs(text, bot.documents);
    const answerText = answer + (sources.length ? `\n\nFuentes:\n` + sources.map((s,i) => `(${i+1}) ${s.name}: ${s.pageStartText}`).join('\n') : '');
    const aiMsg: ChatMessage = { id: crypto.randomUUID?.() || Math.random().toString(), role: 'assistant', content: answerText, timestamp: Date.now() };
    setMessages(prev => [...prev, aiMsg]);
    if (convIdRef.current) ConversationStore.append(convIdRef.current, aiMsg);
  };

  return (
    <div className={containerClass}>
      <Card className="glass-card max-w-2xl mx-auto w-full overflow-hidden">
        <div className="flex items-center gap-3 p-4 border-b">
          <BotAvatar name={bot.name} avatar={bot.avatar} />
          <div className="flex-1">
            <h1 className="text-lg font-semibold">{bot.name}</h1>
            <p className="text-sm text-muted-foreground">Chatbot basado en PDFs</p>
          </div>
        </div>
        <ScrollArea className="h-[50vh] p-4">
          <div className="space-y-4">
            {messages.length === 0 && (
              <div className="text-sm text-muted-foreground">
                {bot.welcomeMessage || 'Empieza a chatear. Las respuestas se basan en tus documentos.'}
              </div>
            )}
            {messages.map(m => (
              <div key={m.id} className="text-sm">
                <div className="font-medium mb-1">{m.role === 'user' ? 'Tú' : bot.name}</div>
                <div className="prose prose-sm dark:prose-invert whitespace-pre-wrap">{m.content}</div>
                <Separator className="my-3" />
              </div>
            ))}
          </div>
        </ScrollArea>
        {messages.length > 0 && (
          <div className="px-4 pb-2">
            <div className="text-xs text-muted-foreground mb-2">Evalúa la calidad de la conversación</div>
            <div className="flex items-center gap-2">
              {[1,2,3,4,5].map((n) => (
                <Button
                  key={n}
                  size="sm"
                  variant={rating && rating >= n ? 'default' : 'outline'}
                  onClick={() => {
                    setRating(n);
                    if (convIdRef.current) ConversationStore.setRating(convIdRef.current, n);
                  }}
                  aria-label={`Calificación ${n}`}
                >
                  {n}
                </Button>
              ))}
              {rating && <span className="text-xs text-muted-foreground">¡Gracias por tu valoración!</span>}
            </div>
          </div>
        )}
        <div className="p-4 flex gap-2 border-t">
          <Input
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Escribe tu pregunta…"
            onKeyDown={e => { if (e.key === 'Enter') onSend(); }}
          />
          <Button onClick={onSend}>Enviar</Button>
        </div>
      </Card>
    </div>
  );
};

export default ChatWidget;
