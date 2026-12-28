import type { MetadataRoute } from 'next';
import { isIndexable } from '@/lib/format';
export default function robots():MetadataRoute.Robots{return {rules:{userAgent:'*',...(isIndexable()?{allow:'/',disallow:['/search','/api/']}:{disallow:'/'})}};}
