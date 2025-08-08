import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

import QRCode from 'qrcode';

interface Props {
  botId: string;
}

export const EmbedCodePanel = ({ botId }: Props) => {
  const [iframeCode, setIframeCode] = useState('');
  const [widgetCode, setWidgetCode] = useState('');
  const [moodleIframeCode, setMoodleIframeCode] = useState('');
  const [moodleWidgetCode, setMoodleWidgetCode] = useState('');
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const embedUrl = `${origin}/embed/${botId}`;

  const generate = async () => {
    const iframe = `<iframe src="${embedUrl}" style="border:0;width:100%;height:600px" title="Chatbot" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>`;
    const widget = `<!-- PDF Chatbot Widget -->\n<script>(function(){var i=document.createElement('iframe');i.src='${embedUrl}?mode=widget';i.style='position:fixed;bottom:20px;right:20px;width:380px;height:560px;border:0;border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.2);z-index:2147483647';i.setAttribute('title','Chatbot');document.body.appendChild(i);}())<\/script>`;

    // Ejemplos para Moodle con identificación del alumno y curso
    const moodleUrl = `${embedUrl}?user_id={{USER_ID}}&course_id={{COURSE_ID}}`;
    const moodleIframe = `<iframe src="${moodleUrl}" style="border:0;width:100%;height:600px" title="Chatbot (Moodle)" loading="lazy"></iframe>`;
    const moodleWidget = `<!-- PDF Chatbot Widget (Moodle) -->\n<script>(function(){var i=document.createElement('iframe');i.src='${moodleUrl}&mode=widget';i.style='position:fixed;bottom:20px;right:20px;width:380px;height:560px;border:0;border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.2);z-index:2147483647';i.setAttribute('title','Chatbot');document.body.appendChild(i);}())<\/script>`;

    setIframeCode(iframe);
    setWidgetCode(widget);
    setMoodleIframeCode(moodleIframe);
    setMoodleWidgetCode(moodleWidget);

    const dataUrl = await QRCode.toDataURL(embedUrl, { width: 256, margin: 1 });
    setQrDataUrl(dataUrl);
  };

  return (
    <Card className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold">Compartir e incrustar</h3>
        <Button variant="secondary" onClick={generate}>Generar códigos</Button>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <Label>Código iframe</Label>
          <Input value={iframeCode} readOnly onFocus={e=>e.currentTarget.select()} />
        </div>
        <div>
          <Label>Código widget flotante</Label>
          <Input value={widgetCode} readOnly onFocus={e=>e.currentTarget.select()} />
        </div>
      </div>
      {qrDataUrl && (
        <div className="flex items-center gap-4">
          <img src={qrDataUrl} alt="QR del chatbot" loading="lazy" className="border rounded" />
          <div className="text-sm text-muted-foreground">Escanea o comparte el enlace directo: <a className="underline" href={embedUrl} target="_blank" rel="noreferrer">{embedUrl}</a></div>
        </div>
      )}
      <div className="space-y-2">
        <h4 className="text-sm font-medium">Moodle: identificación de alumno y curso</h4>
        <p className="text-sm text-muted-foreground">Sustituye {'{{USER_ID}}'} y {'{{COURSE_ID}}'} por las variables de tu instalación Moodle. Estos valores viajarán al chatbot y quedarán asociados a la conversación.</p>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <Label>Iframe (Moodle)</Label>
            <Input value={moodleIframeCode} readOnly onFocus={e=>e.currentTarget.select()} />
          </div>
          <div>
            <Label>Widget flotante (Moodle)</Label>
            <Input value={moodleWidgetCode} readOnly onFocus={e=>e.currentTarget.select()} />
          </div>
        </div>
      </div>
    </Card>
  );
};

export default EmbedCodePanel;
