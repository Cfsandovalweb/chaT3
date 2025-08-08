import * as pdfjsLib from 'pdfjs-dist';
// Vite will turn this into a URL string at build time
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.js?url';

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
