import fs from 'node:fs';
import path from 'node:path';
import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';
import sharp from 'sharp';

interface OgProps {
  title: string;
  description: string;
  pathLabel: string;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function charWidth(ch: string): number {
  return /[\u2E80-\u9FFF\uF900-\uFAFF\uFE30-\uFE4F\uFF00-\uFFEF]/.test(ch) ? 1.85 : 1;
}

function wrapText(text: string, maxUnits: number, maxLines: number): string[] {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  // Tokenize into CJK single chars vs Latin/word chunks so English never breaks mid-word
  const tokens = clean.match(/[\u2E80-\u9FFF\uF900-\uFAFF\uFE30-\uFE4F\uFF00-\uFFEF]|\s+|[^\s\u2E80-\u9FFF\uF900-\uFAFF\uFE30-\uFE4F\uFF00-\uFFEF]+/g) ?? [];
  const tokenUnits = (s: string) => [...s].reduce((sum, ch) => sum + charWidth(ch), 0);

  const lines: string[] = [];
  let line = '';
  let units = 0;

  for (const tok of tokens) {
    const w = tokenUnits(tok);
    if (units + w > maxUnits && line.trim().length > 0) {
      lines.push(line.trim());
      if (lines.length >= maxLines) {
        lines[maxLines - 1] = `${lines[maxLines - 1].replace(/[.,;:!?，。；：！？]+$/, '')}…`;
        return lines;
      }
      line = tok.trimStart();
      units = tokenUnits(line);
    } else {
      line += tok;
      units += w;
    }
  }
  if (line.trim()) lines.push(line.trim());
  return lines.slice(0, maxLines);
}

let cachedLogoDataUri: string | null = null;
function getLogoDataUri(): string {
  if (cachedLogoDataUri !== null) return cachedLogoDataUri;
  const logoPath = path.resolve('./public/proprietary/erbium-logo.png');
  if (fs.existsSync(logoPath)) {
    const b64 = fs.readFileSync(logoPath).toString('base64');
    cachedLogoDataUri = `data:image/png;base64,${b64}`;
  } else {
    cachedLogoDataUri = '';
  }
  return cachedLogoDataUri;
}

function buildCardSvg({ title, description, pathLabel }: OgProps): string {
  const titleLines = wrapText(title, 30, 2);
  const descLines = description ? wrapText(description, 60, 3) : [];
  const logoUri = getLogoDataUri();

  const titleStartY = descLines.length > 0 ? 278 : 326;
  const titleSvg = titleLines
    .map(
      (line, idx) =>
        `<text x="96" y="${titleStartY + idx * 78}" font-family="'Noto Sans CJK SC','Microsoft YaHei','PingFang SC',sans-serif" font-size="60" font-weight="800" fill="#492b3c">${escapeXml(line)}</text>`,
    )
    .join('\n');

  const descStartY = titleStartY + titleLines.length * 78 + 26;
  const descSvg = descLines
    .map(
      (line, idx) =>
        `<text x="96" y="${descStartY + idx * 44}" font-family="'Noto Sans CJK SC','Microsoft YaHei','PingFang SC',sans-serif" font-size="28" font-weight="500" fill="#7f526c">${escapeXml(line)}</text>`,
    )
    .join('\n');

  const logoSvg = logoUri
    ? `<image href="${logoUri}" x="96" y="76" width="54" height="54" preserveAspectRatio="xMidYMid meet" />`
    : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#fbf3f7" />
      <stop offset="55%" stop-color="#f8edf3" />
      <stop offset="100%" stop-color="#f3dce8" />
    </linearGradient>
    <radialGradient id="glow1" cx="88%" cy="14%" r="48%">
      <stop offset="0%" stop-color="#ffadc9" stop-opacity="0.32" />
      <stop offset="100%" stop-color="#f8edf3" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="glow2" cx="10%" cy="92%" r="42%">
      <stop offset="0%" stop-color="#c83d7b" stop-opacity="0.14" />
      <stop offset="100%" stop-color="#f8edf3" stop-opacity="0" />
    </radialGradient>
  </defs>

  <!-- Erbium Soft-Pink Background -->
  <rect width="1200" height="630" fill="url(#bg)" />
  <rect width="1200" height="630" fill="url(#glow1)" />
  <rect width="1200" height="630" fill="url(#glow2)" />

  <!-- Subtle Card Border & Left Accent Bar -->
  <rect x="44" y="40" width="1112" height="550" rx="28" fill="#fbf3f7" fill-opacity="0.78" stroke="#e2b5cf" stroke-width="2" />
  <rect x="44" y="92" width="8" height="446" rx="4" fill="#c83d7b" />

  <!-- Brand Header -->
  ${logoSvg}
  <text x="168" y="114" font-family="'Plus Jakarta Sans','Noto Sans CJK SC','Microsoft YaHei',sans-serif" font-size="30" font-weight="800" fill="#492b3c">Erbium Wiki</text>

  <!-- Article Title -->
  ${titleSvg}

  <!-- Article Description (if present) -->
  ${descSvg}

  <!-- Footer Path -->
  <line x1="96" y1="518" x2="1104" y2="518" stroke="#e2b5cf" stroke-width="1.5" stroke-dasharray="6 6" />
  <text x="96" y="556" font-family="'JetBrains Mono','Consolas',monospace" font-size="22" font-weight="600" fill="#c83d7b">${escapeXml(pathLabel)}</text>
  <text x="1104" y="556" text-anchor="end" font-family="'Plus Jakarta Sans','Microsoft YaHei',sans-serif" font-size="22" font-weight="600" fill="#9b718a">ZCT Studio</text>
</svg>`;
}

export const getStaticPaths: GetStaticPaths = async () => {
  const docs = await getCollection('docs');
  return docs
    .filter((doc) => doc.id !== '404')
    .map((doc) => {
      const slug = doc.id.replace(/^\/+|\/+$/g, '');
      return {
        params: { slug },
        props: {
          title: (doc.data.title ?? slug).trim(),
          description: (doc.data.description ?? '').trim(),
          pathLabel: `wiki.er.zct-studio.cn/${slug}/`,
        } satisfies OgProps,
      };
    });
};

export const GET: APIRoute = async ({ props }) => {
  const svg = buildCardSvg(props as OgProps);
  const png = await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();
  return new Response(new Uint8Array(png), {
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
};
