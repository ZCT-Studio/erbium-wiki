import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

export function stripOrderPrefix(segment: string): string {
  return segment.trim().replace(/^\d+-/, '').trim() || segment.trim();
}

export function slugifySegment(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s+/g, '-');
}

export function extractOrderSegment(segment: string): string | null {
  const match = segment.trim().match(/^(\d+)-/);
  return match ? match[1] : null;
}

export function cleanWikiEntry(entry: string): string {
  return entry
    .replace(/\\/g, '/')
    .replace(/^\.\//, '')
    .replace(/^wiki\//, '')
    .replace(/\/(?:\.|index\.)(?:md|mdx)$/i, '')
    .replace(/^(?:\.|index\.)(?:md|mdx)$/i, '')
    .replace(/\.(md|mdx)$/i, '');
}

/**
 * Permanent `~1`, `~2`, `~3`... slot assignment for unnumbered segments,
 * ordered by first Git creation time under the same parent directory (oldest = ~1).
 * Deleted items keep their historical slot retired so existing ~N URLs never shift.
 */
let cachedTildeSlots: Map<string, string> | null = null;

function buildUnnumberedTildeSlots(): Map<string, string> {
  if (cachedTildeSlots) return cachedTildeSlots;
  const slots = new Map<string, string>();
  // parentKey -> Map<segmentName, earliestUnixTs>
  const firstSeenByParent = new Map<string, Map<string, number>>();

  const recordPath = (rawRel: string, ts: number) => {
    const cleaned = cleanWikiEntry(rawRel);
    const parts = cleaned.split('/').filter(Boolean);
    if (parts.length < 2) return; // need locale + at least 1 segment
    let parentKey = parts[0]; // 'zh-cn' or 'en-us'
    for (let i = 1; i < parts.length; i++) {
      const seg = parts[i];
      if (!extractOrderSegment(seg)) {
        let map = firstSeenByParent.get(parentKey);
        if (!map) {
          map = new Map();
          firstSeenByParent.set(parentKey, map);
        }
        const prev = map.get(seg);
        if (prev === undefined || ts < prev) {
          map.set(seg, ts);
        }
      }
      parentKey = `${parentKey}/${seg}`;
    }
  };

  // 1. Scan full Git history for all ever-added wiki files (including deleted ones so slots never shift)
  try {
    const out = execFileSync(
      'git',
      ['log', '--diff-filter=A', '--name-only', '--format=TS:%ct', '--', 'wiki'],
      { encoding: 'utf-8', stdio: ['ignore', 'pipe', 'ignore'] },
    );
    let curTs = Number.MAX_SAFE_INTEGER;
    for (const rawLine of out.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line) continue;
      if (line.startsWith('TS:')) {
        const parsed = Number.parseInt(line.slice(3), 10);
        if (Number.isFinite(parsed)) curTs = parsed;
        continue;
      }
      if (/\.(?:md|mdx)$/i.test(line)) {
        recordPath(line, curTs);
      }
    }
  } catch {
    // Not a git repo or no commits yet; fall back to filesystem timestamps below
  }

  // 2. Also include uncommitted local files on disk (sorted after committed ones by mtime)
  const wikiRoot = path.resolve('./wiki');
  const walk = (dir: string, relBase: string) => {
    if (!fs.existsSync(dir)) return;
    for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
      if (item.name.startsWith('_')) continue;
      const rel = relBase ? `${relBase}/${item.name}` : item.name;
      const full = path.join(dir, item.name);
      if (item.isDirectory()) {
        walk(full, rel);
      } else if (/\.(?:md|mdx)$/i.test(item.name)) {
        const stat = fs.statSync(full);
        const ts = Math.floor((stat.birthtimeMs || stat.mtimeMs) / 1000) + 1e12;
        recordPath(`wiki/${rel}`, ts);
      }
    }
  };
  walk(wikiRoot, '');

  // 3. Assign permanent ~1, ~2, ~3... per parent directory
  for (const [parentKey, segMap] of firstSeenByParent.entries()) {
    const ordered = Array.from(segMap.entries()).sort((a, b) => {
      if (a[1] !== b[1]) return a[1] - b[1];
      return a[0].localeCompare(b[0], 'zh-CN');
    });
    ordered.forEach(([seg], idx) => {
      slots.set(`${parentKey}/${seg}`, `~${idx + 1}`);
    });
  }

  cachedTildeSlots = slots;
  return slots;
}

/**
 * Primary canonical path:
 * - Numbered segment ("02-自定义内容") -> "02"
 * - Unnumbered segment ("常见问题") -> permanent Git creation-order slot ("~1", "~2", ...)
 */
export function primaryPathFromLocaleRel(locale: 'zh-cn' | 'en-us', relPath: string): string {
  const slots = buildUnnumberedTildeSlots();
  const parts = relPath.split('/').filter(Boolean);
  let parentKey: string = locale;
  const out: string[] = [];

  for (const seg of parts) {
    const order = extractOrderSegment(seg);
    if (order !== null) {
      out.push(order);
    } else {
      const slot = slots.get(`${parentKey}/${seg}`);
      out.push(slot ?? slugifySegment(seg));
    }
    parentKey = `${parentKey}/${seg}`;
  }

  return out.filter(Boolean).join('/');
}

/**
 * Content-slug alias path: strips numeric prefix from every segment
 * (e.g. "02-自定义内容/01-图标包制作" -> "自定义内容/图标包制作").
 */
export function contentPathFromRel(relPath: string): string {
  return relPath
    .split('/')
    .filter(Boolean)
    .map((seg) => slugifySegment(stripOrderPrefix(seg)))
    .filter(Boolean)
    .join('/');
}

export function entryToPrimaryDocId(entry: string): string {
  const cleaned = cleanWikiEntry(entry);
  if (cleaned.startsWith('en-us/')) {
    return `en-us/${primaryPathFromLocaleRel('en-us', cleaned.slice(6))}`;
  }
  if (cleaned.startsWith('zh-cn/')) {
    return `zh-cn/${primaryPathFromLocaleRel('zh-cn', cleaned.slice(6))}`;
  }
  return `zh-cn/${primaryPathFromLocaleRel('zh-cn', cleaned)}`;
}

export function entryToContentSubpath(entry: string): { locale: 'zh-cn' | 'en-us'; subpath: string } {
  const cleaned = cleanWikiEntry(entry);
  if (cleaned.startsWith('en-us/')) {
    return { locale: 'en-us', subpath: contentPathFromRel(cleaned.slice(6)) };
  }
  if (cleaned.startsWith('zh-cn/')) {
    return { locale: 'zh-cn', subpath: contentPathFromRel(cleaned.slice(6)) };
  }
  return { locale: 'zh-cn', subpath: contentPathFromRel(cleaned) };
}

export function entryToPrimarySubpath(entry: string): { locale: 'zh-cn' | 'en-us'; subpath: string } {
  const cleaned = cleanWikiEntry(entry);
  if (cleaned.startsWith('en-us/')) {
    return { locale: 'en-us', subpath: primaryPathFromLocaleRel('en-us', cleaned.slice(6)) };
  }
  if (cleaned.startsWith('zh-cn/')) {
    return { locale: 'zh-cn', subpath: primaryPathFromLocaleRel('zh-cn', cleaned.slice(6)) };
  }
  return { locale: 'zh-cn', subpath: primaryPathFromLocaleRel('zh-cn', cleaned) };
}
