import fs from 'node:fs';
import path from 'node:path';
import GithubSlugger from 'github-slugger';
import { getCollection, type CollectionEntry } from 'astro:content';

export interface TocHeading {
  depth: number;
  slug: string;
  text: string;
  children: TocHeading[];
  isEmbed?: boolean;
  embedKind?: 'md' | 'web';
  isClickGated?: boolean;
}

export type SidebarLink = {
  type: 'link';
  label: string;
  href: string;
  isCurrent: boolean;
  isFallback?: boolean;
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

  href?: string;
  isCurrent?: boolean;
  isFallback?: boolean;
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
    .trim();
  const base = new GithubSlugger().slug(cleaned) || 'section';
  const count = seen.get(base) ?? 0;
  seen.set(base, count + 1);
  return count === 0 ? base : `${base}-${count}`;
}

function extractHeadingsFromRawMarkdown(
  body: string,
  baseDir: string,
  anchor?: string,
  depthLimit = 0,
): TocHeading[] {
  const lines = body.split(/\r?\n/);
  const top: TocHeading[] = [];
  const seen = new Map<string, number>();
  const embedSeen = new Map<string, number>();
  let inFence = false;

  const allocEmbedSlug = (title: string): string => {
    const cleaned = title
      .replace(/`([^`]+)`/g, '$1')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/[*_~]/g, '')
      .trim();
    const base = new GithubSlugger().slug(cleaned) || 'embed';
    const count = embedSeen.get(base) ?? 0;
    embedSeen.set(base, count + 1);
    return count === 0 ? base : `${base}-${count}`;
  };

  let currentHeading: TocHeading | null = null;
  let lastH2: TocHeading | null = null;
  let lastH3: TocHeading | null = null;

  const attachEmbed = (embedNode: TocHeading) => {
    if (currentHeading) {
      embedNode.depth = Math.min(currentHeading.depth + 1, 4);
      currentHeading.children.push(embedNode);
    } else {
      embedNode.depth = 2;
      top.push(embedNode);
    }
  };

  const extractEmbeddedSectionHeadings = (
    targetRaw: string,
    includeAnchorHeading = false,
    adaptContextDepth = -1,
    sharedSeen?: Map<string, number>,
  ): TocHeading[] => {
    if (depthLimit >= 2) return [];
    const hashIdx = targetRaw.indexOf('#');
    let relFile = (hashIdx === -1 ? targetRaw : targetRaw.slice(0, hashIdx)).trim();
    try {
      relFile = decodeURIComponent(relFile);
    } catch {
      // keep raw
    }
    const targetAnchor = hashIdx === -1 ? '' : decodeURIComponent(targetRaw.slice(hashIdx + 1).trim());
    if (!relFile || /^https?:\/\//i.test(relFile)) return [];
    let absTarget = relFile.startsWith('/')
      ? path.resolve(process.cwd(), relFile.replace(/^\/+/, ''))
      : path.resolve(baseDir, relFile);
    if (!fs.existsSync(absTarget) || !fs.statSync(absTarget).isFile()) {
      const norm = absTarget.replace(/\\/g, '/');
      const localeMatch = norm.match(/^(.*\/wiki\/)(?!zh-cn\/)([^/]+)\/(.+)$/i);
      if (localeMatch) {
        const zhFallback = path.resolve(`${localeMatch[1]}zh-cn/${localeMatch[3]}`);
        if (fs.existsSync(zhFallback) && fs.statSync(zhFallback).isFile()) absTarget = zhFallback;
      }
    }
    if (!fs.existsSync(absTarget) || !fs.statSync(absTarget).isFile()) return [];
    const raw = fs.readFileSync(absTarget, 'utf-8').replace(/^---[\s\S]*?---\r?\n?/, '');
    const tLines = raw.split(/\r?\n/);

    let slice = tLines;
    if (targetAnchor) {
      const targetLower = targetAnchor.toLowerCase();
      const targetSlug = slugifyHeading(targetAnchor, new Map());
      let start = -1;
      let startD = 0;
      let end = tLines.length;
      let fence = false;
      for (let k = 0; k < tLines.length; k++) {
        if (/^\s*(```|~~~)/.test(tLines[k])) { fence = !fence; continue; }
        if (fence) continue;
        const hm = tLines[k].match(/^(#{1,6})\s+(.+?)\s*#*$/);
        if (!hm) continue;
        const d = hm[1].length;
        const txt = hm[2].trim();
        if (start === -1) {
          if (txt.toLowerCase() === targetLower || slugifyHeading(txt, new Map()) === targetSlug) {
            start = k;
            startD = d;
          }
        } else if (d <= startD) {
          end = k;
          break;
        }
      }
      if (start === -1) return [];
      slice = tLines.slice(includeAnchorHeading ? start : start + 1, end);
    }

    const rawHeadings: Array<{ depth: number; rawLine: string; text: string }> = [];
    let fence = false;
    for (const l of slice) {
      if (/^\s*(```|~~~)/.test(l)) { fence = !fence; continue; }
      if (fence) continue;
      const hm = l.match(/^(#{1,6})\s+(.+?)\s*#*$/);
      if (!hm) continue;
      const d = hm[1].length;
      const rawText = hm[2]
        .replace(/`([^`]+)`/g, '$1')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .replace(/[*_~]/g, '')
        .trim();
      rawHeadings.push({ depth: d, rawLine: hm[2], text: rawText });
    }

    if (rawHeadings.length === 0) return [];
    let shift = 0;
    if (adaptContextDepth >= 0) {
      const minD = Math.min(...rawHeadings.map((h) => h.depth));
      const effectiveParent = adaptContextDepth > 0 ? adaptContextDepth : 1; // Top level sits beneath page <h1>
      shift = Math.min(6, effectiveParent + 1) - minD;
    }

    const innerSeen = sharedSeen ?? new Map<string, number>();
    const innerHeadings: TocHeading[] = [];
    for (const h of rawHeadings) {
      const shiftedDepth = Math.min(6, Math.max(1, h.depth + shift));
      if (shiftedDepth < 2 || shiftedDepth > 4) continue;
      const slug = slugifyHeading(h.rawLine, innerSeen);
      innerHeadings.push({ depth: shiftedDepth, slug, text: h.text, children: [] });
    }
    return innerHeadings;
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^\s*(```|~~~)/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;

    // Detect `> [!MD]` or `> [!WEB]` blockquotes (only titled cards appear in sidebar)
    const embedStart = line.match(/^\s*>\s*\[!(MD|WEB)\]\s*$/i);
    if (embedStart && !anchor) {
      const kind = embedStart[1].toLowerCase() as 'md' | 'web';
      const blockLines: string[] = [];
      let j = i + 1;
      while (j < lines.length && /^\s*>/.test(lines[j])) {
        blockLines.push(lines[j].replace(/^\s*>\s?/, '').trim());
        j++;
      }
      i = j - 1;

      const hrIdx = blockLines.findIndex((l) => /^-{3,}$/.test(l));
      const headLines = (hrIdx === -1 ? blockLines : blockLines.slice(0, hrIdx)).filter(Boolean);
      const cfgLines = hrIdx === -1 ? [] : blockLines.slice(hrIdx + 1).filter(Boolean);
      const isClickGated = cfgLines.some((cl) => /^click:\s*(?:true|1|yes)$/i.test(cl));
      const headingLine = cfgLines.find((cl) => /^heading:/i.test(cl));
      const headingVal = headingLine ? headingLine.replace(/^heading:\s*/i, '').trim().toLowerCase() : '';
      const adaptLine = cfgLines.find((cl) => /^adapt:/i.test(cl));
      const adaptVal = adaptLine ? adaptLine.replace(/^adapt:\s*/i, '').trim().toLowerCase() : '';

      const parseOpt = (val: string, def: boolean): boolean => {
        if (!val || val === 'auto') return def;
        if (val === 'true' || val === '1' || val === 'yes') return true;
        if (val === 'false' || val === '0' || val === 'no') return false;
        return def;
      };

      const parseAdapt = (val: string, def: boolean, ctxDepth: number): { enabled: boolean; parentDepth: number } => {
        if (!val || val === 'auto') return { enabled: def, parentDepth: ctxDepth };
        if (val === 'false' || val === 'no') return { enabled: false, parentDepth: ctxDepth };
        if (val === 'true' || val === 'yes') return { enabled: true, parentDepth: ctxDepth };
        if (/^[0-6]$/.test(val)) {
          const n = Number(val);
          return { enabled: true, parentDepth: n <= 1 ? 1 : n };
        }
        return { enabled: def, parentDepth: ctxDepth };
      };

      const attachNormalHeading = (node: TocHeading) => {
        if (node.depth === 2 || top.length === 0) {
          top.push(node);
          lastH2 = node;
          lastH3 = null;
          currentHeading = node;
        } else if (node.depth === 3) {
          (lastH2 ?? top[top.length - 1]).children.push(node);
          lastH3 = node;
          currentHeading = node;
        } else {
          (lastH3 ?? lastH2 ?? top[top.length - 1]).children.push(node);
          currentHeading = node;
        }
      };

      if (kind === 'md') {
        const inlineLinks: string[] = [];
        let titledEntry: { label: string; url: string } | null = null;
        for (const hl of headLines) {
          const lm = hl.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
          if (!lm) continue;
          const label = lm[1].trim();
          const url = lm[2].trim();
          if (!label || label === '=') continue;
          if (label === '+') {
            inlineLinks.push(url);
          } else if (!titledEntry) {
            titledEntry = { label, url };
          }
        }

        if (titledEntry) {
          // Mode 1 (`[标题](url)`): card item in sidebar (children hidden if click: true)
          const includeAnchorHeading = parseOpt(headingVal, false);
          const adaptOpt = parseAdapt(adaptVal, false, currentHeading ? currentHeading.depth : 0);
          attachEmbed({
            depth: 3,
            slug: allocEmbedSlug(titledEntry.label),
            text: titledEntry.label,
            isEmbed: true,
            embedKind: 'md',
            isClickGated: isClickGated || undefined,
            children: extractEmbeddedSectionHeadings(
              titledEntry.url,
              includeAnchorHeading,
              adaptOpt.enabled ? adaptOpt.parentDepth : -1,
            ),
          });
        } else if (inlineLinks.length > 0) {
          const adaptOpt = parseAdapt(adaptVal, true, currentHeading ? currentHeading.depth : 0);
          if (adaptOpt.enabled) {
            // Mode 3 (`[+](url)`) WITH adapt enabled: inject headings as normal non-card TOC items!
            const includeAnchorHeading = parseOpt(headingVal, true);
            for (const url of inlineLinks) {
              const embeddedHeadings = extractEmbeddedSectionHeadings(
                url,
                includeAnchorHeading,
                adaptOpt.parentDepth,
                seen,
              );
              for (const h of embeddedHeadings) {
                attachNormalHeading(h);
              }
            }
          }
        }
      } else {
        // [!WEB]: only explicit title (`[标题](url)` or non-URL plain text before `---`)
        let webTitle = '';
        for (const hl of headLines) {
          const lm = hl.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
          if (lm) {
            const label = lm[1].trim();
            if (label && label !== lm[2].trim()) {
              webTitle = label;
              break;
            }
            continue;
          }
          if (!/^<[^<>]+>$/.test(hl) && !/^https?:\/\//i.test(hl)) {
            webTitle = hl;
            break;
          }
        }
        if (webTitle) {
          attachEmbed({
            depth: 3,
            slug: allocEmbedSlug(webTitle),
            text: webTitle,
            isEmbed: true,
            embedKind: 'web',
            isClickGated: isClickGated || undefined,
            children: [],
          });
        }
      }
      continue;
    }

    const match = line.match(/^(#{2,4})\s+(.+?)\s*#*$/);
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
      lastH2 = node;
      lastH3 = null;
      currentHeading = node;
    } else if (depth === 3) {
      (lastH2 ?? top[top.length - 1]).children.push(node);
      lastH3 = node;
      currentHeading = node;
    } else {
      (lastH3 ?? lastH2 ?? top[top.length - 1]).children.push(node);
      currentHeading = node;
    }
  }

  return top;
}

function extractHeadingsFromFile(filePath: string | undefined): TocHeading[] {
  if (!filePath) return [];
  const absPath = path.resolve(filePath);
  if (!fs.existsSync(absPath)) return [];

  const content = fs.readFileSync(absPath, 'utf-8');
  const body = content.replace(/^---[\s\S]*?---\r?\n?/, '');
  return extractHeadingsFromRawMarkdown(body, path.dirname(absPath));
}

interface TreeNode {
  meta: ParsedOrder;
  children: Map<string, TreeNode>;
  indexDoc?: CollectionEntry<'docs'>;
  indexHref?: string;
  indexFallback?: boolean;
  isFallbackFolder?: boolean;
  files: Array<{
    meta: ParsedOrder;
    doc: CollectionEntry<'docs'>;
    href: string;
    isFallback: boolean;
  }>;
}

function getFolderKey(meta: ParsedOrder): string {
  return meta.order !== Number.MAX_SAFE_INTEGER ? `#${meta.order}` : meta.raw;
}

function getDocSubpath(doc: CollectionEntry<'docs'>): string {
  return doc.id.replace(/^\/+|\/+$/g, '').replace(/^(?:zh-cn|en-us)\//, '');
}

function toSidebarEntries(node: TreeNode, currentPath: string): SidebarEntry[] {
  const combined: Array<{ meta: ParsedOrder; item: SidebarEntry }> = [];

  for (const { meta, doc, href, isFallback } of node.files) {
    const rawTitle = doc.data.title?.trim();
    const label = rawTitle ? parseOrderedName(rawTitle).label : meta.label;
    combined.push({
      meta,
      item: {
        type: 'link',
        label,
        href,
        isCurrent: normalizePath(href) === currentPath,
        isFallback: isFallback || undefined,
        badge: undefined,
        attrs: {},
        headings: extractHeadingsFromFile(doc.filePath),
      },
    });
  }

  for (const child of node.children.values()) {
    const childEntries = toSidebarEntries(child, currentPath);
    if (child.indexDoc) {
      const href = child.indexHref ?? buildHref(child.indexDoc.id);
      const isCurrent = normalizePath(href) === currentPath;
      const headings = extractHeadingsFromFile(child.indexDoc.filePath);
      const isFallback = Boolean(child.indexFallback) || undefined;
      const indexTitle = child.indexDoc.data.title?.trim();
      const groupLabel = indexTitle ? parseOrderedName(indexTitle).label : child.meta.label;
      if (childEntries.length === 0) {
        combined.push({
          meta: child.meta,
          item: {
            type: 'link',
            label: groupLabel,
            href,
            isCurrent,
            isFallback,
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
            label: groupLabel,
            entries: childEntries,
            collapsed: false,
            badge: undefined,
            href,
            isCurrent,
            isFallback,
            headings,
          } satisfies SidebarGroup,
        });
      }
      continue;
    }

    const allChildrenFallback =
      childEntries.length > 0 && childEntries.every((entry) => Boolean(entry.isFallback));
    combined.push({
      meta: child.meta,
      item: {
        type: 'group',
        label: child.meta.label,
        entries: childEntries,
        collapsed: false,
        badge: undefined,
        isFallback: child.isFallbackFolder || allChildrenFallback || undefined,
      } satisfies SidebarGroup,
    });
  }

  return combined.sort((a, b) => compareOrdered(a.meta, b.meta)).map((entry) => entry.item);
}

function insertDocIntoTree(
  root: TreeNode,
  doc: CollectionEntry<'docs'>,
  segments: string[],
  href: string,
  isFallback: boolean,
) {
  let cursor = root;
  for (let i = 0; i < segments.length - 1; i++) {
    const folderName = segments[i];
    const meta = parseOrderedName(folderName);
    const key = getFolderKey(meta);
    let next = cursor.children.get(key);
    if (!next) {
      next = {
        meta,
        children: new Map(),
        isFallbackFolder: isFallback,
        files: [],
      };
      cursor.children.set(key, next);
    }
    cursor = next;
  }

  const rawFile = segments[segments.length - 1];
  if (isCategoryIndexFile(rawFile) && segments.length > 1) {
    if (!cursor.indexDoc) {
      cursor.indexDoc = doc;
      cursor.indexHref = href;
      cursor.indexFallback = isFallback;
    }
  } else {
    const fileName = rawFile.replace(/\.(md|mdx)$/i, '');
    cursor.files.push({
      meta: parseOrderedName(fileName),
      doc,
      href,
      isFallback,
    });
  }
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

  const nativeSubpaths = new Set<string>();

  for (const doc of docs) {
    const segments = getRelativeWikiSegments(doc, isEn);
    if (!segments || segments.length === 0) continue;
    nativeSubpaths.add(getDocSubpath(doc));
    insertDocIntoTree(root, doc, segments, buildHref(doc.id), false);
  }

  // For non-default locale (en-us), include untranslated default-locale (zh-cn) pages as fallback entries
  if (isEn) {
    for (const doc of docs) {
      const segments = getRelativeWikiSegments(doc, false);
      if (!segments || segments.length === 0) continue;
      const subpath = getDocSubpath(doc);
      if (nativeSubpaths.has(subpath)) continue;
      const fallbackHref = buildHref(`en-us/${subpath}`);
      insertDocIntoTree(root, doc, segments, fallbackHref, true);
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
