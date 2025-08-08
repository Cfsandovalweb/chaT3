import SEO from "@/components/seo/SEO";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const Index = () => {
  return (
    <main className="min-h-screen flex items-center justify-center bg-background">
      <SEO title="Chatbots PDF – Construye y embebe" description="Crea chatbots basados en PDFs y embebe el widget en tu web." />
      <div className="text-center max-w-3xl px-6">
        <div className="hero-gradient rounded-2xl p-1 mb-8" style={{ boxShadow: 'var(--shadow-glow)' as any }}>
          <div className="rounded-2xl bg-background/70 glass-card p-10">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Construye chatbots con tus PDFs</h1>
            <p className="text-lg text-muted-foreground mb-6">Sube documentos, personaliza el estilo y obtén el código para incrustarlo como iframe, widget flotante o pantalla completa.</p>
            <Button asChild size="lg"><Link to="/dashboard">Ir al dashboard</Link></Button>
          </div>
        </div>
        <p className="text-sm text-muted-foreground">Sin backend aún. Conecta Supabase para guardar datos y usar LLMs reales.</p>
      </div>
    </main>
  );
};

export default Index;
