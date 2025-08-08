import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import SEO from '@/components/seo/SEO';
import { BotStore } from '@/store/bots';
import { ChatWidget } from '@/components/chat/ChatWidget';

const EmbedPreview = () => {
  const { id } = useParams();
  const bot = id ? BotStore.get(id) : undefined;
  const themeClass = useMemo(() => bot ? `theme-${bot.theme}` : '', [bot]);
  const mode = new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '').get('mode') || 'fullscreen';

  if (!bot) {
    return <main className="min-h-screen flex items-center justify-center"><p>No encontrado.</p></main>;
  }

  return (
    <main className={`${themeClass} min-h-screen bg-background`}>
      <SEO title={`${bot.name} – Chatbot`} description={`Chatbot basado en PDFs: ${bot.name}`} />
      <ChatWidget bot={bot} mode={mode as any} />
    </main>
  );
};

export default EmbedPreview;
