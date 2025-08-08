import { Link, useNavigate } from 'react-router-dom';
import SEO from '@/components/seo/SEO';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { BotStore } from '@/store/bots';
import { useState } from 'react';

const Dashboard = () => {
  const [name, setName] = useState('Nuevo Chatbot');
  const bots = BotStore.all();
  const navigate = useNavigate();

  const create = () => {
    const bot = BotStore.create(name || 'Chatbot');
    navigate(`/bots/${bot.id}`);
  };

  return (
    <main className="container py-10">
      <SEO title="Dashboard – Chatbots PDF" description="Crea y administra múltiples chatbots basados en PDFs." />
      <header className="mb-8">
        <h1 className="text-3xl font-bold">Tus chatbots</h1>
        <p className="text-muted-foreground">Crea, configura y comparte chatbots basados en tus PDFs.</p>
      </header>

      <div className="flex gap-2 mb-6">
        <Input value={name} onChange={e=>setName(e.target.value)} placeholder="Nombre del chatbot" />
        <Button onClick={create}>Crear chatbot</Button>
      </div>

      <section className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {bots.map(bot => (
          <Card key={bot.id} className={`p-4 theme-${bot.theme}`}>
            <div className="text-sm text-muted-foreground">Actualizado {new Date(bot.updatedAt).toLocaleString()}</div>
            <h3 className="text-lg font-semibold mb-2">{bot.name}</h3>
            <div className="flex gap-2">
              <Button asChild size="sm"><Link to={`/bots/${bot.id}`}>Editar</Link></Button>
              <Button variant="secondary" asChild size="sm"><a href={`/embed/${bot.id}`} target="_blank" rel="noreferrer">Vista Embed</a></Button>
              <Button variant="destructive" size="sm" onClick={()=>{ BotStore.remove(bot.id); window.location.reload(); }}>Eliminar</Button>
            </div>
          </Card>
        ))}
        {bots.length === 0 && (
          <Card className="p-6 text-center text-muted-foreground">Aún no tienes chatbots. Crea el primero arriba.</Card>
        )}
      </section>
    </main>
  );
};

export default Dashboard;
