// Private, local-only preview. No arbitrary paths or production font serving.
import { realpath, stat } from 'node:fs/promises';
import path from 'node:path';

export const previewFonts = [
  { family: 'TajaribTaweel', folder: 'arfonts-tajarib-taweel_all', file: 'tajarib-taweel-regular.otf', weight: 400 },
  { family: 'TajaribTaweel', folder: 'arfonts-tajarib-taweel_all', file: 'tajarib-taweel-medium.otf', weight: 500 },
  { family: 'TajaribTaweel', folder: 'arfonts-tajarib-taweel_all', file: 'tajarib-taweel-bold.otf', weight: 700 },
  { family: 'TajaribTaweel', folder: 'arfonts-tajarib-taweel_all', file: 'tajarib-taweel-black.otf', weight: 900 },
  { family: 'ThmanyahSans', folder: 'arfonts-thmanyah-sans_all', file: 'thmanyah-sans-light.otf', weight: 300 },
  { family: 'ThmanyahSans', folder: 'arfonts-thmanyah-sans_all', file: 'thmanyah-sans-regular.otf', weight: 400 },
  { family: 'ThmanyahSans', folder: 'arfonts-thmanyah-sans_all', file: 'thmanyah-sans-medium.otf', weight: 500 },
  { family: 'ThmanyahSans', folder: 'arfonts-thmanyah-sans_all', file: 'thmanyah-sans-bold.otf', weight: 700 },
  { family: 'ThmanyahSans', folder: 'arfonts-thmanyah-sans_all', file: 'thmanyah-sans-black.otf', weight: 900 },
] as const;
type PreviewFace = (typeof previewFonts)[number];

export function isLocalFontPreviewEnabled(env: { NODE_ENV?: string; SITE_INDEXABLE?: string }) {
  return env.NODE_ENV === 'development' && env.SITE_INDEXABLE !== 'true';
}

const loopbackHost = /^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d{1,5})?$/i;

export function isLocalPreviewRequest(request: Request) {
  return loopbackHost.test(new URL(request.url).host) &&
    loopbackHost.test(request.headers.get('host') || '') &&
    !request.headers.has('forwarded') &&
    // Next.js adds these when forwarding internally. Only loopback values are accepted.
    (!request.headers.has('x-forwarded-host') || loopbackHost.test(request.headers.get('x-forwarded-host') || '')) &&
    (!request.headers.has('x-forwarded-for') || /^(?:127\.0\.0\.1|::1|::ffff:127\.0\.0\.1)$/.test(request.headers.get('x-forwarded-for') || ''));
}

export function findPreviewFont(slug: readonly string[]): PreviewFace | undefined {
  return slug.length === 2 ? previewFonts.find(face => face.folder === slug[0] && face.file === slug[1]) : undefined;
}

export async function resolvePreviewFont(root: string, face: PreviewFace): Promise<string | null> {
  try {
    const realRoot = await realpath(root);
    const target = await realpath(path.join(root, face.folder, face.file));
    const relative = path.relative(realRoot, target);
    if (!relative || relative === '..' || relative.startsWith('..' + path.sep) || path.isAbsolute(relative)) return null;
    const info = await stat(target);
    return info.isFile() && info.size <= 5 * 1024 * 1024 ? target : null;
  } catch {
    return null;
  }
}

export function previewStylesheet(faces: readonly PreviewFace[]): string {
  const css = faces.map(face => (
    '@font-face{font-family:"' + face.family + '";src:url("/api/preview-fonts/' + face.folder + '/' + face.file + '") format("opentype");font-weight:' + face.weight + ';font-style:normal;font-display:swap;}'
  ));
  const variables: string[] = [];
  if (faces.some(face => face.family === 'TajaribTaweel')) variables.push('--sas-preview-display:"TajaribTaweel"');
  if (faces.some(face => face.family === 'ThmanyahSans')) variables.push('--sas-preview-sans:"ThmanyahSans"');
  if (variables.length) css.push(':root{' + variables.join(';') + ';}');
  return css.join('\n') || '/* No private fonts installed. Using the bundled OFL fallback. */';
}
