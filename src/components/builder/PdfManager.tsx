import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { BotConfig, BotDocument, BotStore } from '@/store/bots';
import { extractPdfText } from '@/utils/pdf';

interface Props {
  bot: BotConfig;
  onChange: (updated: BotConfig) => void;
}

export const PdfManager = ({ bot, onChange }: Props) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setIsLoading(true);
    const docs: BotDocument[] = [];
    for (const file of Array.from(files)) {
      try {
        const { pages, text } = await extractPdfText(file);
        docs.push({ id: Math.random().toString(36).slice(2), name: file.name, size: file.size, pages, text });
      } catch (e) {
        console.error('Error leyendo PDF', e);
      }
    }
    const updated: BotConfig = { ...bot, documents: [...bot.documents, ...docs] };
    BotStore.update(updated);
    onChange(updated);
    setIsLoading(false);
  };

  const removeDoc = (id: string) => {
    const updated: BotConfig = { ...bot, documents: bot.documents.filter(d => d.id !== id) };
    BotStore.update(updated);
    onChange(updated);
  };

  return (
    <Card className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold">Documentos PDF</h3>
          <p className="text-sm text-muted-foreground">Sube uno o varios PDFs como base de conocimiento.</p>
        </div>
        <div className="flex items-center gap-2">
          <Input ref={inputRef} type="file" accept="application/pdf" multiple onChange={e=>handleFiles(e.target.files)} />
          <Button onClick={()=>inputRef.current?.click()} disabled={isLoading}>{isLoading ? 'Procesando…' : 'Subir PDFs'}</Button>
        </div>
      </div>
      <Separator />
      <ScrollArea className="h-48">
        <div className="space-y-3">
          {bot.documents.length === 0 && (
            <div className="text-sm text-muted-foreground">Aún no hay documentos.</div>
          )}
          {bot.documents.map(doc => (
            <div key={doc.id} className="flex items-center justify-between">
              <div>
                <div className="font-medium">{doc.name}</div>
                <div className="text-xs text-muted-foreground">{doc.pages} páginas • {(doc.size/1024/1024).toFixed(2)} MB</div>
              </div>
              <Button variant="destructive" size="sm" onClick={()=>removeDoc(doc.id)}>Eliminar</Button>
            </div>
          ))}
        </div>
      </ScrollArea>
    </Card>
  );
};

export default PdfManager;
