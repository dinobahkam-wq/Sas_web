import { z } from 'zod';

const htmlField = z.object({ rendered: z.string().default(''), protected: z.boolean().optional() });
const dimensions = z.object({ width: z.number().positive().optional(), height: z.number().positive().optional(), source_url: z.string().optional() });
export const mediaSchema = z.object({
  id: z.number().int().positive().optional(),
  source_url: z.string().optional(),
  alt_text: z.string().default(''),
  mime_type: z.string().optional(),
  media_details: dimensions.extend({ sizes: z.record(z.string(), dimensions).optional() }).optional()
});
const authorSchema = z.object({ id: z.number().int().optional(), name: z.string().optional() });
export const categorySchema = z.object({
  id: z.number().int().positive(), name: z.string(), slug: z.string(),
  count: z.number().int().nonnegative().default(0), parent: z.number().int().nonnegative().default(0),
  link: z.string().optional()
});
const embeddedSchema = z.object({
  'wp:featuredmedia': z.array(z.unknown()).optional(),
  author: z.array(z.unknown()).optional(),
  'wp:term': z.array(z.unknown()).optional()
}).passthrough();
export const postSchema = z.object({
  id: z.number().int().positive(), slug: z.string().default(''),
  status: z.string().optional(), type: z.string().optional(),
  link: z.string().optional(), date: z.string().optional(), date_gmt: z.string().nullable().optional(),
  modified_gmt: z.string().nullable().optional(),
  title: htmlField, excerpt: htmlField.optional(), content: htmlField.optional(),
  author: z.number().int().nonnegative().optional(),
  categories: z.array(z.number().int().positive()).default([]), tags: z.array(z.number().int().positive()).default([]),
  featured_media: z.number().int().nonnegative().default(0),
  jetpack_featured_media_url: z.string().nullable().optional(),
  sticky: z.boolean().default(false), format: z.string().optional(),
  _embedded: embeddedSchema.optional()
});
export const parseEmbeddedMedia = (post: WpPost) => {
  const item = mediaSchema.safeParse(post._embedded?.['wp:featuredmedia']?.[0]);
  return item.success ? item.data : null;
};
export const parseEmbeddedAuthor = (post: WpPost) => {
  const item = authorSchema.safeParse(post._embedded?.author?.[0]);
  return item.success ? item.data : null;
};
export type WpPost = z.infer<typeof postSchema>;
export type WpMedia = z.infer<typeof mediaSchema>;
export type WpCategory = z.infer<typeof categorySchema>;
