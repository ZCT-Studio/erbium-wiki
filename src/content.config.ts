import fs from 'node:fs';
import path from 'node:path';
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { docsSchema } from '@astrojs/starlight/schema';
import { entryToPrimaryDocId } from './lib/wikiRoutes';

function segmentScore(segment: string): [number, number] {
  const match = segment.trim().match(/^(\d+)-/);
  if (!match) return [1, 0];
  return [0, Number.parseInt(match[1], 10)];
}

function compareEntryPriority(a: string, b: string): number {
  const segsA = a.replace(/\.(md|mdx)$/i, '').split('/').filter(Boolean);
  const segsB = b.replace(/\.(md|mdx)$/i, '').split('/').filter(Boolean);
  const len = Math.max(segsA.length, segsB.length);
  for (let i = 0; i < len; i++) {
    const sa = segmentScore(segsA[i] ?? '');
    const sb = segmentScore(segsB[i] ?? '');
    if (sa[0] !== sb[0]) return sa[0] - sb[0];
    if (sa[1] !== sb[1]) return sa[1] - sb[1];
  }
  return a.localeCompare(b, 'zh-CN');
}

function findExcludedDuplicateEntries(wikiDir: string): string[] {
  const allEntries: string[] = [];
  const walk = (dir: string, relBase: string) => {
    if (!fs.existsSync(dir)) return;
    for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
      if (item.name.startsWith('_') || /^refs-/i.test(item.name)) continue;
      const rel = relBase ? `${relBase}/${item.name}` : item.name;
      const full = path.join(dir, item.name);
      if (item.isDirectory()) {
        walk(full, rel);
      } else if (/\.(?:md|mdx)$/i.test(item.name)) {
        allEntries.push(rel);
      }
    }
  };
  walk(wikiDir, '');

  const byId = new Map<string, string[]>();
  for (const entry of allEntries) {
    const id = entryToPrimaryDocId(entry);
    const list = byId.get(id) ?? [];
    list.push(entry);
    byId.set(id, list);
  }

  const excluded: string[] = [];
  for (const entries of byId.values()) {
    if (entries.length <= 1) continue;
    entries.sort((a, b) => compareEntryPriority(b, a));
    excluded.push(...entries.slice(1).map((e) => `!${e}`));
  }
  return excluded;
}

const excludedDuplicates = findExcludedDuplicateEntries(path.resolve('./wiki'));

export const collections = {
  docs: defineCollection({
    loader: glob({
      base: './wiki',
      pattern: [
        '**/[^_]*.{md,mdx}',
        '**/.md',
        '!**/refs-*/**',
        '!**/refs-*.{md,mdx}',
        ...excludedDuplicates,
      ],
      generateId: ({ entry }) => entryToPrimaryDocId(entry),
    }),
    schema: docsSchema(),
  }),
};
