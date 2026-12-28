import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { findPreviewFont, isLocalFontPreviewEnabled, isLocalPreviewRequest, previewFonts, previewStylesheet, resolvePreviewFont } from '@/lib/preview-fonts';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const privateHeaders = {
  'Cache-Control': 'private, no-store',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'X-Content-Type-Options': 'nosniff',
  'X-Robots-Tag': 'noindex, nofollow',
};

export async function GET(request: Request, context: { params: Promise<{ slug: string[] }> }) {
  const missing = () => new Response(null, { status: 404, headers: privateHeaders });
  if (!isLocalFontPreviewEnabled(process.env) || !isLocalPreviewRequest(request)) return missing();

  const { slug } = await context.params;
  const root = path.resolve(process.cwd(), '.local-fonts');
  if (slug.length === 1 && slug[0] === 'styles.css') {
    const existing = await Promise.all(previewFonts.map(async face => await resolvePreviewFont(root, face) ? face : null));
    return new Response(previewStylesheet(existing.filter(face => face !== null)), {
      headers: { ...privateHeaders, 'Content-Type': 'text/css; charset=utf-8' },
    });
  }
  const face = findPreviewFont(slug);
  if (!face) return missing();
  const target = await resolvePreviewFont(root, face);
  if (!target) return missing();
  try {
    const data = await readFile(target);
    return new Response(new Uint8Array(data), { headers: { ...privateHeaders, 'Content-Type': 'font/otf' } });
  } catch {
    return missing();
  }
}
