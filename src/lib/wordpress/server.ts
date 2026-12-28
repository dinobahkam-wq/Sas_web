import 'server-only';
import { createWordPressClient } from './client';
export const wordpress = createWordPressClient({
  base:process.env.WP_API_BASE||'https://www.sas-media.net/wp-json/wp/v2',
  origin:process.env.WP_PUBLIC_ORIGIN||'https://www.sas-media.net',
  revalidateSeconds:300
});
