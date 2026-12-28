import { NextResponse } from 'next/server';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

const FONTS_ROOT = path.resolve(process.cwd(), '.local-fonts');

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string[] }> },
) {
  // Never serve unlicensed/private-preview fonts in production or indexable deployments.
  if (process.env.NODE_ENV === 'production' || process.env.SITE_INDEXABLE === 'true') {
    return new NextResponse(null, { status: 404 });
  }

  const { slug } = await context.params;
  if (!slug?.length || slug.some((seg) => seg === '..' || seg.includes('\0'))) {
    return new NextResponse(null, { status: 400 });
  }

  const target = path.resolve(FONTS_ROOT, ...slug);
  if (!target.startsWith(FONTS_ROOT + path.sep) || !target.toLowerCase().endsWith('.otf')) {
    return new NextResponse(null, { status: 404 });
  }

  try {
    const data = await readFile(target);
    return new NextResponse(data, {
      status: 200,
      headers: {
        'Content-Type': 'font/otf',
        'Cache-Control': 'private, no-store',
        'X-Robots-Tag': 'noindex, nofollow',
      },
    });
  } catch {
    return new NextResponse(null, { status: 404 });
  }
}
