import crypto from 'node:crypto';
import fs from 'node:fs';
import { copyFile, mkdir, readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import GithubSlugger from 'github-slugger';
import { unified } from 'unified';
import remarkRehype from 'remark-rehype';
import rehypeRaw from 'rehype-raw';
import rehypeStringify from 'rehype-stringify';
import remarkGithubAlerts from './remarkGithubAlerts.mjs';
import rehypeWikiImages from './rehypeWikiImages.mjs';
import rehypeDomainPlaceholder from './rehypeDomainPlaceholder.mjs';
import { rehypeInlineCopy } from './inlineCopy.mjs';

const FRAGMENT_CACHE_DIR = path.resolve('node_modules/.astro/erbium-embed-fragments');
const FRAGMENT_URL_PREFIX = '/embed-fragments/';
const SAFE_FRAGMENT_FILE_RE = /^[a-f0-9]+\.json$/;
const FRAGMENT_REF_RE = /\/embed-fragments\/([a-f0-9]+\.json)/g;

function extractHastText(node) {
  if (!node) return '';
  if (node.type === 'text' && typeof node.value === 'string') return node.value;
  if (Array.isArray(node.children)) return node.children.map(extractHastText).join('');
  return '';
}

function rehypeHeadingIds() {
  return (tree) => {
    const slugger = new GithubSlugger();
    const visit = (node) => {
      if (!node || typeof node !== 'object') return;
      if (node.type === 'element' && /^h[1-6]$/i.test(node.tagName || '')) {
        const props = (node.properties ??= {});
        if (!props.id) {
          const text = extractHastText(node).trim();
          const slug = slugger.slug(text);
          if (slug) props.id = slug;
        }
      }
      if (Array.isArray(node.children)) node.children.forEach(visit);
    };
    visit(tree);
  };
}

const fragmentProcessor = unified()
  .use(remarkGithubAlerts)
  .use(remarkRehype, { allowDangerousHtml: true })
  .use(rehypeRaw)
  .use(rehypeHeadingIds)
  .use(rehypeWikiImages)
  .use(rehypeInlineCopy)
  .use(rehypeDomainPlaceholder)
  .use(rehypeStringify, { allowDangerousHtml: true });

function escapeAttr(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Compile an embedded Markdown AST subtree to a standalone HTML + raw JSON fragment
 * stored under `node_modules/.astro/erbium-embed-fragments/<hash>.json`.
 * Returns the public URL `/embed-fragments/<hash>.json`.
 */
export async function compileAndSaveFragment({ bodyChildren, rawCopyText = '', isEn = false, heightCss = '' }) {
  const clonedTree = {
    type: 'root',
    children: structuredClone(bodyChildren ?? []),
  };
  const virtualFile = {
    value: '',
    path: path.resolve(isEn ? 'wiki/en-us/_embed-fragment.md' : 'wiki/zh-cn/_embed-fragment.md'),
  };

  const hast = await fragmentProcessor.run(clonedTree, virtualFile);
  const innerHtml = String(fragmentProcessor.stringify(hast));
  const styleAttr = heightCss ? ` style="max-height:${escapeAttr(heightCss)};overflow-y:auto;"` : '';
  const html = `<div class="erbium-embed-body"${styleAttr}>${innerHtml}</div>`;
  const payload = JSON.stringify({ html, raw: rawCopyText || '' });
  const id = crypto.createHash('sha256').update(payload).digest('hex').slice(0, 12);

  fs.mkdirSync(FRAGMENT_CACHE_DIR, { recursive: true });
  const outPath = path.join(FRAGMENT_CACHE_DIR, `${id}.json`);
  if (!fs.existsSync(outPath)) {
    fs.writeFileSync(outPath, payload, 'utf-8');
  }

  return `${FRAGMENT_URL_PREFIX}${id}.json`;
}

async function collectReferencedFragments(distDir) {
  const needed = new Set();
  const queue = [];

  const scanText = (text) => {
    FRAGMENT_REF_RE.lastIndex = 0;
    let match;
    while ((match = FRAGMENT_REF_RE.exec(text)) !== null) {
      const file = match[1];
      if (!needed.has(file)) {
        needed.add(file);
        queue.push(file);
      }
    }
  };

  const entries = await readdir(distDir, { recursive: true, withFileTypes: true }).catch(() => []);
  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.endsWith('.html')) continue;
    const full = path.join(entry.parentPath ?? entry.path ?? distDir, entry.name);
    const html = await readFile(full, 'utf-8').catch(() => '');
    if (html) scanText(html);
  }

  // Follow nested click:true fragments referenced inside other fragments
  while (queue.length > 0) {
    const file = queue.shift();
    const cached = path.join(FRAGMENT_CACHE_DIR, file);
    if (!fs.existsSync(cached)) continue;
    const json = await readFile(cached, 'utf-8').catch(() => '');
    if (json) scanText(json);
  }

  return needed;
}

export default {
  name: 'erbium-embed-fragments',
  hooks: {
    'astro:server:setup': ({ server }) => {
      server.middlewares.use('/embed-fragments', async (req, res, next) => {
        try {
          const clean = decodeURIComponent((req.url ?? '').split('?')[0].replace(/^\/+/, ''));
          if (!SAFE_FRAGMENT_FILE_RE.test(clean)) return next();
          const filePath = path.join(FRAGMENT_CACHE_DIR, clean);
          if (!fs.existsSync(filePath)) return next();
          const data = await readFile(filePath);
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Cache-Control', 'no-cache');
          res.end(data);
        } catch (error) {
          next(error);
        }
      });
    },
    'astro:build:done': async ({ dir }) => {
      if (!fs.existsSync(FRAGMENT_CACHE_DIR)) return;
      const distDir = fileURLToPath(dir);
      const needed = await collectReferencedFragments(distDir);
      if (needed.size === 0) return;

      const outDir = path.join(distDir, 'embed-fragments');
      await mkdir(outDir, { recursive: true });
      for (const file of needed) {
        const src = path.join(FRAGMENT_CACHE_DIR, file);
        if (fs.existsSync(src)) {
          await copyFile(src, path.join(outDir, file));
        }
      }
    },
  },
};
