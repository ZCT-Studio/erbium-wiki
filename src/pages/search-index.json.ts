import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

export interface SearchRecord {
  locale: 'zh' | 'en';
  docTitle: string;
  sectionTitle: string;
  href: string;
  text: string;
}

function stripMarkdown(md: string): string {
  return md
    .replace(/```[\s\S]*?```/g, (block) => block.replace(/```[^\n]*\n?|\n?```/g, ' '))
    .replace(/`([^`]+)`/g, '$1')
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/^>\s?/gm, '')
    .replace(/^[-*_]{3,}\s*$/gm, ' ')
    .replace(/\|/g, ' ')
    .replace(/[*_~#]+/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function slugifyHeading(text: string, seen: Map<string, number>): string {
  const cleaned = text
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*_~]/g, '')
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s+/g, '-');
  const base = cleaned || 'section';
  const count = seen.get(base) ?? 0;
  seen.set(base, count + 1);
  return count === 0 ? base : `${base}-${count}`;
}

export const GET: APIRoute = async () => {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const docs = await getCollection('docs');
  const records: SearchRecord[] = [];

  for (const doc of docs) {
    const cleanId = doc.id.replace(/^\/+|\/+$/g, '');
    const isEn = cleanId.startsWith('en-us/');
    const isZh = cleanId.startsWith('zh-cn/');
    if (!isEn && !isZh) continue;

    const body = doc.body ?? '';
    const docTitle = (doc.data.title ?? '').trim() || cleanId;
    const baseHref = `${base}/${cleanId}/`;
    const locale: 'zh' | 'en' = isEn ? 'en' : 'zh';

    const lines = body.split(/\r?\n/);
    const seen = new Map<string, number>();
    let inFence = false;
    let currentHeading = '';
    let currentSlug = '';
    let buffer: string[] = [];

    const flush = () => {
      const cleanedText = stripMarkdown(buffer.join('\n'));
      if (!cleanedText && !currentHeading) return;
      records.push({
        locale,
        docTitle,
        sectionTitle: currentHeading,
        href: currentSlug ? `${baseHref}#${currentSlug}` : baseHref,
        text: cleanedText,
      });
    };

    for (const line of lines) {
      if (/^\s*(```|~~~)/.test(line)) {
        inFence = !inFence;
        buffer.push(line);
        continue;
      }
      if (!inFence) {
        const match = line.match(/^(#{2,3})\s+(.+?)\s*#*$/);
        if (match) {
          flush();
          currentHeading = stripMarkdown(match[2]);
          currentSlug = slugifyHeading(match[2], seen);
          buffer = [];
          continue;
        }
      }
      buffer.push(line);
    }
    flush();
  }

  return new Response(JSON.stringify(records), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
