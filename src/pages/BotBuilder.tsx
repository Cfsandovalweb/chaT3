import { useParams, Link } from 'react-router-dom';
import SEO from '@/components/seo/SEO';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { BotConfig, BotStore } from '@/store/bots';
import PdfManager from '@/components/builder/PdfManager';
import { ChatWidget } from '@/components/chat/ChatWidget';
import { useEffect, useMemo, useState } from 'react';
import EmbedCodePanel from '@/components/builder/EmbedCodePanel';

const BotBuilder = () => {
  const { id } = useParams();
  const [bot, setBot] = useState<BotConfig | undefined>(() => (id ? BotStore.get(id) : undefined));

  useEffect(() => { if (id) setBot(BotStore.get(id)); }, [id]);

  const themeClass = useMemo(() => bot ? `theme-${bot.theme}` : '', [bot]);

  if (!bot) {
    return (
      <main className="container py-12">
        <SEO title="Bot no encontrado – Chatbots PDF" description="Gestiona tus chatbots basados en PDFs." />
        <Card className="p-8 text-center">
          <p className="mb-4">No encontramos este chatbot.</p>
          <Button asChild><Link to="/dashboard">Volver al dashboard</Link></Button>
        </Card>
      </main>
    );
  }

  const update = (patch: Partial<BotConfig>) => {
    const updated: BotConfig = { ...bot, ...patch, updatedAt: Date.now() };
    setBot(updated);
    BotStore.update(updated);
  };

  return (
    <main className={`container py-10 ${themeClass}`}>
      <SEO title={`Configurar: ${bot.name}`} description="Sube PDFs, personaliza el estilo y genera el código de inserción." />
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Configurar chatbot</h1>
          <p className="text-muted-foreground">Personaliza tu bot y su base de conocimiento.</p>
        </div>
        <Button asChild variant="secondary"><a href={`/embed/${bot.id}`} target="_blank" rel="noreferrer">Vista Embed</a></Button>
      </header>

      <section className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-4 space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label>Nombre</Label>
                <Input value={bot.name} onChange={e=>update({ name: e.target.value })} />
              </div>
              <div>
                <Label>Tema</Label>
                <Select value={bot.theme} onValueChange={(v)=>update({ theme: v as any })}>
                  <SelectTrigger><SelectValue placeholder="Tema" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="violet">Violeta</SelectItem>
                    <SelectItem value="emerald">Esmeralda</SelectItem>
                    <SelectItem value="amber">Ámbar</SelectItem>
                    <SelectItem value="sky">Cielo</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Idioma</Label>
                <Select value={bot.language} onValueChange={(v)=>update({ language: v as any })}>
                  <SelectTrigger><SelectValue placeholder="Idioma" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="es">Español</SelectItem>
                    <SelectItem value="en">Inglés</SelectItem>
                    <SelectItem value="pt">Portugués</SelectItem>
                    <SelectItem value="fr">Francés</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Tono</Label>
                <Select value={bot.tone} onValueChange={(v)=>update({ tone: v as any })}>
                  <SelectTrigger><SelectValue placeholder="Tono" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="neutral">Neutral</SelectItem>
                    <SelectItem value="formal">Formal</SelectItem>
                    <SelectItem value="amigable">Amigable</SelectItem>
                    <SelectItem value="creativo">Creativo</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Proveedor/Modelo</Label>
                <Select value={bot.model} onValueChange={(v)=>update({ model: v as any })}>
                  <SelectTrigger><SelectValue placeholder="Modelo" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="demo">Demo local (sin API)</SelectItem>
                    <SelectItem value="openai">OpenAI</SelectItem>
                    <SelectItem value="ollama">Ollama</SelectItem>
                    <SelectItem value="mistral">Mistral</SelectItem>
                    <SelectItem value="llama">LLaMA</SelectItem>
                    <SelectItem value="gemma">Gemma</SelectItem>
                    <SelectItem value="groq">Groq (Llama/Mixtral)</SelectItem>
                    <SelectItem value="openrouter">OpenRouter</SelectItem>
                    <SelectItem value="perplexity">Perplexity (web)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Avatar (emoji o URL)</Label>
                <Input value={bot.avatar || ''} onChange={e=>update({ avatar: e.target.value })} placeholder="🙂 o https://..." />
              </div>
              <div>
                <Label>Google Analytics ID (opcional)</Label>
                <Input value={bot.gaId || ''} onChange={e=>update({ gaId: e.target.value })} placeholder="G-XXXXXXXX" />
              </div>
              <div>
                <Label>Temperatura</Label>
                <Input type="number" step="0.1" min={0} max={2} value={bot.temperature ?? 0.2} onChange={e=>update({ temperature: parseFloat(e.target.value) })} />
              </div>
              <div>
                <Label>Top-K de recuperación</Label>
                <Input type="number" min={1} max={20} value={bot.retrieverTopK ?? 3} onChange={e=>update({ retrieverTopK: parseInt(e.target.value) || 1 })} />
              </div>
              <div className="md:col-span-2">
                <Label>Mensaje de bienvenida</Label>
                <Textarea value={bot.welcomeMessage || ''} onChange={e=>update({ welcomeMessage: e.target.value })} placeholder="¡Hola! Soy tu asistente..." />
              </div>
              <div className="md:col-span-2">
                <Label>Instrucciones del sistema (prompt)</Label>
                <Textarea value={bot.systemPrompt || ''} onChange={e=>update({ systemPrompt: e.target.value })} placeholder="Describe el rol, tono, límites y formato de respuesta..." />
              </div>
            </div>
          </Card>

          <PdfManager bot={bot} onChange={setBot} />
          <EmbedCodePanel botId={bot.id} />
        </div>
        <div className="space-y-6">
          <Card className="p-4">
            <h3 className="text-base font-semibold mb-2">Vista previa del chat</h3>
            <ChatWidget bot={bot} mode="widget" />
          </Card>
          <Separator />
          <div className="text-sm text-muted-foreground">
            Para respuestas reales con LLMs (OpenAI, Mistral, Ollama, etc.), conecta Supabase en Lovable y configuraremos la integración segura del backend.
          </div>
        </div>
      </section>
    </main>
  );
};

export default BotBuilder;
