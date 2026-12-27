import fs from 'node:fs';
import path from 'node:path';
import { getCollection, type CollectionEntry } from 'astro:content';

export interface TocHeading {
  depth: number;
  slug: string;
  text: string;
  children: TocHeading[];
}

export type SidebarLink = {
  type: 'link';
  label: string;
  href: string;
  isCurrent: boolean;
  badge: undefined;
  attrs: Record<string, never>;
  headings?: TocHeading[];
};

export type SidebarGroup = {
  type: 'group';
  label: string;
  entries: SidebarEntry[];
  collapsed: boolean;
  badge: undefined;
  /** Present when the category folder contains a `.md` (or `index.md`) category document. */
  href?: string;
  isCurrent?: boolean;
  headings?: TocHeading[];
};

export type SidebarEntry = SidebarLink | SidebarGroup;

interface ParsedOrder {
  order: number;
  label: string;
  raw: string;
}

function parseOrderedName(rawName: string): ParsedOrder {
  const match = rawName.match(/^(\d+)-(.*)$/);
  if (match) {
    return {
      order: Number.parseInt(match[1], 10),
      label: match[2].trim() || rawName,
      raw: rawName,
    };
  }
  return {
    order: Number.MAX_SAFE_INTEGER,
    label: rawName,
    raw: rawName,
  };
}

function compareOrdered(a: ParsedOrder, b: ParsedOrder): number {
  if (a.order !== b.order) return a.order - b.order;
  return a.raw.localeCompare(b.raw, 'zh-CN');
}

function getRelativeWikiSegments(doc: CollectionEntry<'docs'>, isEn: boolean): string[] | null {
  const normalized = (doc.filePath ?? '').replace(/\\/g, '/').replace(/^\.\//, '');
  const prefix = isEn ? 'wiki/en-us/' : 'wiki/zh-cn/';
  if (!normalized.startsWith(prefix)) return null;
  return normalized.slice(prefix.length).split('/').filter(Boolean);
}

function isCategoryIndexFile(fileName: string): boolean {
  return /^\.(?:md|mdx)$/i.test(fileName) || /^index\.(?:md|mdx)$/i.test(fileName);
}

function buildHref(docId: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const cleanId = docId.replace(/^\/+|\/+$/g, '');
  return `${base}/${cleanId}/`;
}

function normalizePath(pathname: string): string {
  return decodeURIComponent(pathname).replace(/\/+$/, '');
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

function extractHeadingsFromFile(filePath: string | undefined): TocHeading[] {
  if (!filePath) return [];
  const absPath = path.resolve(filePath);
  if (!fs.existsSync(absPath)) return [];

  const content = fs.readFileSync(absPath, 'utf-8');
  const body = content.replace(/^---[\s\S]*?---\r?\n?/, '');
  const lines = body.split(/\r?\n/);

  const top: TocHeading[] = [];
  const seen = new Map<string, number>();
  let inFence = false;

  for (const line of lines) {
    if (/^\s*(```|~~~)/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;

    const match = line.match(/^(#{2,3})\s+(.+?)\s*#*$/);
    if (!match) continue;

    const depth = match[1].length;
    const rawText = match[2]
      .replace(/`([^`]+)`/g, '$1')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/[*_~]/g, '')
      .trim();
    const slug = slugifyHeading(match[2], seen);
    const node: TocHeading = { depth, slug, text: rawText, children: [] };

    if (depth === 2 || top.length === 0) {
      top.push(node);
    } else {
      top[top.length - 1].children.push(node);
    }
  }

  return top;
}

interface TreeNode {
  meta: ParsedOrder;
  children: Map<string, TreeNode>;
  indexDoc?: CollectionEntry<'docs'>;
  files: Array<{
    meta: ParsedOrder;
    doc: CollectionEntry<'docs'>;
  }>;
}

function toSidebarEntries(node: TreeNode, currentPath: string): SidebarEntry[] {
  const combined: Array<{ meta: ParsedOrder; item: SidebarEntry }> = [];

  for (const { meta, doc } of node.files) {
    const href = buildHref(doc.id);
    const rawTitle = doc.data.title?.trim();
    const label = rawTitle ? parseOrderedName(rawTitle).label : meta.label;
    combined.push({
      meta,
      item: {
        type: 'link',
        label,
        href,
        isCurrent: normalizePath(href) === currentPath,
        badge: undefined,
        attrs: {},
        headings: extractHeadingsFromFile(doc.filePath),
      },
    });
  }

  for (const child of node.children.values()) {
    const childEntries = toSidebarEntries(child, currentPath);
    if (child.indexDoc) {
      const href = buildHref(child.indexDoc.id);
      const isCurrent = normalizePath(href) === currentPath;
      const headings = extractHeadingsFromFile(child.indexDoc.filePath);
      if (childEntries.length === 0) {
        combined.push({
          meta: child.meta,
          item: {
            type: 'link',
            label: child.meta.label,
            href,
            isCurrent,
            badge: undefined,
            attrs: {},
            headings,
          } satisfies SidebarLink,
        });
      } else {
        combined.push({
          meta: child.meta,
          item: {
            type: 'group',
            label: child.meta.label,
            entries: childEntries,
            collapsed: false,
            badge: undefined,
            href,
            isCurrent,
            headings,
          } satisfies SidebarGroup,
        });
      }
      continue;
    }

    combined.push({
      meta: child.meta,
      item: {
        type: 'group',
        label: child.meta.label,
        entries: childEntries,
        collapsed: false,
        badge: undefined,
      } satisfies SidebarGroup,
    });
  }

  return combined.sort((a, b) => compareOrdered(a.meta, b.meta)).map((entry) => entry.item);
}

export async function buildLocaleSidebar(
  locale: string | undefined,
  currentPathname: string,
): Promise<SidebarEntry[]> {
  const isEn = locale === 'en-us' || locale === 'en';
  const docs = await getCollection('docs');
  const root: TreeNode = {
    meta: { order: 0, label: '', raw: '' },
    children: new Map(),
    files: [],
  };

  for (const doc of docs) {
    const segments = getRelativeWikiSegments(doc, isEn);
    if (!segments || segments.length === 0) continue;

    let cursor = root;
    for (let i = 0; i < segments.length - 1; i++) {
      const folderName = segments[i];
      let next = cursor.children.get(folderName);
      if (!next) {
        next = {
          meta: parseOrderedName(folderName),
          children: new Map(),
          files: [],
        };
        cursor.children.set(folderName, next);
      }
      cursor = next;
    }

    const rawFile = segments[segments.length - 1];
    if (isCategoryIndexFile(rawFile) && segments.length > 1) {
      cursor.indexDoc = doc;
    } else {
      const fileName = rawFile.replace(/\.(md|mdx)$/i, '');
      cursor.files.push({
        meta: parseOrderedName(fileName),
        doc,
      });
    }
  }

  return toSidebarEntries(root, normalizePath(currentPathname));
}

function findFirstLink(entries: SidebarEntry[]): string | null {
  for (const entry of entries) {
    if (entry.type === 'link') return entry.href;
    if (entry.href) return entry.href;
    const nested = findFirstLink(entry.entries);
    if (nested) return nested;
  }
  return null;
}

export async function getFirstWikiHref(locale: 'zh' | 'en'): Promise<string> {
  const sidebar = await buildLocaleSidebar(locale === 'en' ? 'en-us' : 'zh-cn', '');
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return findFirstLink(sidebar) ?? (locale === 'en' ? `${base}/en-us/erbium/` : `${base}/zh-cn/erbium/`);
}
