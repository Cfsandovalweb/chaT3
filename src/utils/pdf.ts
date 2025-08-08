import * as pdfjsLib from 'pdfjs-dist';
// Configurar worker ESM de pdf.js para Vite
const workerUrl = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString();

(pdfjsLib as any).GlobalWorkerOptions.workerSrc = workerUrl as string;

export async function extractPdfText(file: File): Promise<{ pages: number; text: string }> {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await (pdfjsLib as any).getDocument({ data: arrayBuffer }).promise;
  const max = pdf.numPages;
  let text = '';
  for (let i = 1; i <= max; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const strings = content.items.map((item: any) => ('str' in item ? item.str : '')).join(' ');
    text += `\n\n[Página ${i}]\n` + strings;
  }
  return { pages: max, text };
}
