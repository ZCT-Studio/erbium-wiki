import fs from 'node:fs';
import path from 'node:path';
import { optimize } from 'svgo';
import GithubSlugger from 'github-slugger';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import { compileAndSaveFragment } from './embedFragments.mjs';

const MAX_EMBED_DEPTH = 5;
const CONFIG_LINE_RE = /^([a-z]+):[ \t]*(.*)$/i;
const HEIGHT_RE = /^(0|\d+(?:\.\d+)?)(px|%)?$/i;
const WIDTH_RE = /^(0|\d+(?:\.\d+)?)(px|%)?$/i;

const COPY_ICON =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
const CHECK_ICON =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';
const LINK_ICON =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>';
const MD_ICON =
  '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/></svg>';
const WEB_ICON =
  '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>';

const mdProcessor = unified().use(remarkParse).use(remarkGfm);

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeAttr(str) {
  return escapeHtml(str).replace(/'/g, '&#39;');
}

function slugifyHeading(text) {
  const cleaned = text
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*_~]/g, '')
    .trim();
  return new GithubSlugger().slug(cleaned);
}

function extractInlineText(node) {
  if (!node) return '';
  if (typeof node.value === 'string') return node.value;
  if (Array.isArray(node.children)) return node.children.map(extractInlineText).join('');
  return '';
}

function splitFrontmatter(raw) {
  const m = raw.match(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/);
  if (!m) return raw;
  return raw.slice(m[0].length);
}

function safeDecodeURIComponent(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function splitUrlAndAnchor(target) {
  const hashIdx = target.indexOf('#');
  if (hashIdx === -1) return { base: target.trim(), anchor: '' };
  return {
    base: target.slice(0, hashIdx).trim(),
    anchor: safeDecodeURIComponent(target.slice(hashIdx + 1).trim()),
  };
}

function isRemoteUrl(url) {
  return /^https?:\/\//i.test(url);
}

function normalizeHeightCss(raw, fallback = '') {
  if (raw === undefined || raw === null || raw === '') return fallback;
  const s = String(raw).trim();
  const m = s.match(HEIGHT_RE);
  if (!m) return fallback;
  const num = Number(m[1]);
  if (!Number.isFinite(num) || num <= 0) return '';
  const unit = (m[2] || 'px').toLowerCase();
  if (unit === '%') return `${num}vh`;
  return `${num}px`;
}

function normalizeWidthCss(raw, fallback = '') {
  if (raw === undefined || raw === null || raw === '') return fallback;
  const s = String(raw).trim();
  const m = s.match(WIDTH_RE);
  if (!m) return fallback;
  const num = Number(m[1]);
  if (!Number.isFinite(num) || num <= 0) return '';
  const unit = (m[2] || 'px').toLowerCase();
  if (unit === '%') return `${num}%`;
  return `${num}px`;
}

function parseBoolOption(raw, defaultValue) {
  if (raw === undefined || raw === null) return defaultValue;
  const v = String(raw).trim().toLowerCase();
  if (v === '' || v === 'auto') return defaultValue;
  if (v === 'true' || v === '1' || v === 'yes') return true;
  if (v === 'false' || v === '0' || v === 'no') return false;
  return defaultValue;
}

function parseConfigNodes(nodes) {
  const config = {};
  for (const node of nodes) {
    if (node.type !== 'paragraph') continue;
    const raw = extractInlineText(node);
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      const m = trimmed.match(CONFIG_LINE_RE);
      if (m) {
        config[m[1].toLowerCase()] = m[2].trim();
      }
    }
  }
  return config;
}

function splitHeaderAndConfig(children) {
  const hrIdx = children.findIndex((c) => c.type === 'thematicBreak');
  if (hrIdx === -1) return { contentNodes: children, config: {} };
  return {
    contentNodes: children.slice(0, hrIdx),
    config: parseConfigNodes(children.slice(hrIdx + 1)),
  };
}

function parseMdItems(contentNodes) {
  const items = [];
  for (const node of contentNodes) {
    if (node.type !== 'paragraph' || !Array.isArray(node.children)) continue;

    // Split paragraph children by line breaks so multiple links on consecutive lines work cleanly
    const lines = [[]];
    for (const inline of node.children) {
      if (inline.type === 'break') {
        lines.push([]);
        continue;
      }
      if (inline.type === 'text' && typeof inline.value === 'string' && inline.value.includes('\n')) {
        const parts = inline.value.split(/\r?\n/);
        parts.forEach((part, idx) => {
          if (idx > 0) lines.push([]);
          if (part.trim().length > 0) lines[lines.length - 1].push({ type: 'text', value: part });
        });
        continue;
      }
      if (inline.type === 'text' && typeof inline.value === 'string' && inline.value.trim() === '') {
        continue;
      }
      lines[lines.length - 1].push(inline);
    }

    for (const lineNodes of lines) {
      const meaningful = lineNodes.filter((n) => !(n.type === 'text' && !n.value.trim()));
      if (meaningful.length === 0) continue;

      if (meaningful.length === 1 && meaningful[0].type === 'link') {
        const linkNode = meaningful[0];
        const url = String(linkNode.url ?? '').trim();
        if (!url) continue;
        const text = extractInlineText(linkNode).trim();
        if (text === '+') {
          items.push({ variant: 'inline', title: '', rawTarget: url });
        } else if (text === '=') {
          items.push({ variant: 'auto', title: '', rawTarget: url });
        } else {
          const isAutolink = text === url || text === url.replace(/^mailto:/i, '');
          items.push({
            variant: isAutolink ? 'auto' : 'titled',
            title: isAutolink ? '' : text,
            rawTarget: url,
          });
        }
        continue;
      }

      const plain = meaningful.map(extractInlineText).join('').trim();
      if (!plain) continue;
      // Check raw `<url>` that remark might leave as html node or text
      const angleMatch = plain.match(/^<([^<>]+)>$/);
      if (angleMatch) {
        items.push({
          variant: 'auto',
          title: '',
          rawTarget: angleMatch[1].trim(),
        });
      } else {
        items.push({
          variant: 'inline',
          title: '',
          rawTarget: plain,
        });
      }
    }
  }
  return items;
}

function resolveLocalFile(baseTarget, currentFilePath, allowPublic = false) {
  const clean = safeDecodeURIComponent(baseTarget.trim());
  if (!clean) return null;

  if (clean.startsWith('/')) {
    const rel = clean.replace(/^\/+/, '');
    const candidates = [path.resolve(process.cwd(), rel)];
    if (allowPublic) candidates.unshift(path.resolve(process.cwd(), 'public', rel));
    for (const cand of candidates) {
      if (fs.existsSync(cand) && fs.statSync(cand).isFile()) return cand;
    }
    return null;
  }

  const baseDir = currentFilePath ? path.dirname(path.resolve(currentFilePath)) : process.cwd();
  const resolved = path.resolve(baseDir, clean);
  if (fs.existsSync(resolved) && fs.statSync(resolved).isFile()) return resolved;

  // Fallback: if a translated locale file (e.g. wiki/en-us/...) doesn't exist yet, try wiki/zh-cn/...
  const norm = resolved.replace(/\\/g, '/');
  const localeMatch = norm.match(/^(.*\/wiki\/)(?!zh-cn\/)([^/]+)\/(.+)$/i);
  if (localeMatch) {
    const zhFallback = path.resolve(`${localeMatch[1]}zh-cn/${localeMatch[3]}`);
    if (fs.existsSync(zhFallback) && fs.statSync(zhFallback).isFile()) return zhFallback;
  }
  return null;
}

function filePathToWikiHref(absPath, anchor) {
  const norm = absPath.replace(/\\/g, '/');
  const m = norm.match(/(?:^|\/)wiki\/(zh-cn|en-us)\/(.+)$/i);
  if (!m) return '';
  const locale = m[1].toLowerCase();
  const segments = m[2]
    .replace(/\/index\.(?:md|mdx)$/i, '')
    .replace(/\.(?:md|mdx)$/i, '')
    .split('/')
    .filter(Boolean)
    .map((seg) => {
      const ord = seg.match(/^(\d+)-/);
      return ord ? ord[1] : seg;
    });
  const baseHref = `/${locale}/${segments.join('/')}/`;
  return anchor ? `${baseHref}#${slugifyHeading(anchor)}` : baseHref;
}

function extractSectionFromAst(ast, anchor) {
  if (!anchor) return ast.children ?? [];
  const targetRaw = anchor.trim().toLowerCase();
  const targetSlug = slugifyHeading(anchor);
  const children = ast.children ?? [];
  let startIdx = -1;
  let startDepth = 0;

  for (let i = 0; i < children.length; i++) {
    const node = children[i];
    if (node.type !== 'heading') continue;
    const text = extractInlineText(node).trim();
    if (text.toLowerCase() === targetRaw || slugifyHeading(text) === targetSlug) {
      startIdx = i;
      startDepth = node.depth;
      break;
    }
  }

  if (startIdx === -1) return null;

  let endIdx = children.length;
  for (let i = startIdx + 1; i < children.length; i++) {
    const node = children[i];
    if (node.type === 'heading' && node.depth <= startDepth) {
      endIdx = i;
      break;
    }
  }
  return children.slice(startIdx, endIdx);
}

function extractSectionRawMarkdown(rawBody, anchor) {
  if (!anchor) return rawBody.trim();
  const targetRaw = anchor.trim().toLowerCase();
  const targetSlug = slugifyHeading(anchor);
  const lines = rawBody.split(/\r?\n/);
  let inFence = false;
  let startLine = -1;
  let startDepth = 0;
  let endLine = lines.length;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^\s*(```|~~~)/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const hm = line.match(/^(#{1,6})\s+(.+?)\s*#*$/);
    if (!hm) continue;
    const depth = hm[1].length;
    const text = hm[2].trim();

    if (startLine === -1) {
      if (text.toLowerCase() === targetRaw || slugifyHeading(text) === targetSlug) {
        startLine = i;
        startDepth = depth;
      }
    } else if (depth <= startDepth) {
      endLine = i;
      break;
    }
  }

  if (startLine === -1) return '';
  return lines.slice(startLine, endLine).join('\n').trim();
}

async function fetchRemoteText(url, timeoutMs = 4500) {
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'erbium-wiki-builder' },
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  }
}

function resolveLinkReferencesInAst(nodes, fullAst) {
  if (!Array.isArray(nodes) || !fullAst) return;
  const defs = new Map();
  const collect = (node) => {
    if (!node || typeof node !== 'object') return;
    if (node.type === 'definition' && typeof node.identifier === 'string') {
      const key = node.identifier.toLowerCase();
      if (!defs.has(key)) defs.set(key, node);
    }
    if (Array.isArray(node.children)) node.children.forEach(collect);
  };
  collect(fullAst);
  if (defs.size === 0) return;

  const replaceRefs = (node) => {
    if (!node || typeof node !== 'object' || !Array.isArray(node.children)) return;
    for (let i = 0; i < node.children.length; i++) {
      const child = node.children[i];
      if (!child || typeof child !== 'object') continue;
      if (child.type === 'linkReference' && typeof child.identifier === 'string') {
        const def = defs.get(child.identifier.toLowerCase());
        if (def) {
          replaceRefs(child);
          node.children[i] = {
            type: 'link',
            url: def.url,
            title: def.title ?? null,
            children: child.children ?? [],
          };
          continue;
        }
      } else if (child.type === 'imageReference' && typeof child.identifier === 'string') {
        const def = defs.get(child.identifier.toLowerCase());
        if (def) {
          node.children[i] = {
            type: 'image',
            url: def.url,
            title: def.title ?? null,
            alt: child.alt ?? '',
          };
          continue;
        }
      }
      replaceRefs(child);
    }
  };
  replaceRefs({ children: nodes });
}

function rewriteRelativeLinksInAst(nodes, sourceAbsPath, currentFilePath) {
  if (!Array.isArray(nodes) || !sourceAbsPath) return;
  const isCrossFile = Boolean(currentFilePath) && path.resolve(sourceAbsPath) !== path.resolve(currentFilePath);
  const walk = (node) => {
    if (!node || typeof node !== 'object') return;
    // Do not rewrite links inside already-transformed embed cards
    const hClasses = node.data?.hProperties?.className;
    if (Array.isArray(hClasses) && hClasses.includes('erbium-embed')) return;
    if (node.type === 'link' && typeof node.url === 'string') {
      const url = node.url.trim();
      if (url.startsWith('#') && isCrossFile) {
        const anchor = safeDecodeURIComponent(url.slice(1).trim());
        if (anchor) {
          const href = filePathToWikiHref(sourceAbsPath, anchor);
          if (href) node.url = href;
        }
      } else if (url && !/^(?:[a-z][\w+.-]*:|\/|#)/i.test(url)) {
        const { base, anchor } = splitUrlAndAnchor(url);
        if (base && /\.mdx?$/i.test(safeDecodeURIComponent(base))) {
          const resolved = resolveLocalFile(base, sourceAbsPath, false);
          if (resolved) {
            const href = filePathToWikiHref(resolved, anchor);
            if (href) node.url = href;
          }
        }
      }
    }
    if (Array.isArray(node.children)) node.children.forEach(walk);
  };
  nodes.forEach(walk);
}

async function loadMarkdownSource(rawTarget, currentFilePath, visited, depth, seenIds, includeAnchorHeading = true) {
  const { base, anchor } = splitUrlAndAnchor(rawTarget);
  if (depth >= MAX_EMBED_DEPTH) {
    return { error: `Embed depth limit (${MAX_EMBED_DEPTH}) reached for ${rawTarget}` };
  }

  const stripAnchorHeadingNode = (nodes) => {
    if (!anchor || includeAnchorHeading || !nodes || nodes.length === 0) return nodes;
    if (nodes[0]?.type === 'heading') return nodes.slice(1);
    return nodes;
  };

  const stripAnchorHeadingRaw = (rawText) => {
    if (!anchor || includeAnchorHeading || !rawText) return rawText;
    return rawText.replace(/^#{1,6}\s+.+?(?:\r?\n|$)/, '').trim();
  };

  // Same-file anchor embed (`#section`)
  if (!base && anchor) {
    const absPath = currentFilePath ? path.resolve(currentFilePath) : null;
    if (!absPath || !fs.existsSync(absPath)) {
      return { error: `Cannot resolve local anchor ${rawTarget}` };
    }
    const raw = splitFrontmatter(fs.readFileSync(absPath, 'utf-8'));
    const ast = mdProcessor.parse(raw);
    const nodes = extractSectionFromAst(ast, anchor);
    if (!nodes) return { error: `Section "${anchor}" not found in current document` };
    const finalNodes = stripAnchorHeadingNode(nodes);
    resolveLinkReferencesInAst(finalNodes, ast);
    return {
      nodes: finalNodes,
      raw: stripAnchorHeadingRaw(extractSectionRawMarkdown(raw, anchor)),
      jumpHref: `#${slugifyHeading(anchor)}`,
    };
  }

  if (isRemoteUrl(base)) {
    if (visited.has(base)) return { error: `Circular embed detected: ${base}` };
    const text = await fetchRemoteText(base);
    if (!text) return { error: `Failed to fetch remote Markdown: ${base}` };
    const body = splitFrontmatter(text);
    const ast = mdProcessor.parse(body);
    const nodes = extractSectionFromAst(ast, anchor);
    if (!nodes) return { error: `Section "${anchor}" not found in ${base}` };
    const finalNodes = stripAnchorHeadingNode(nodes);
    resolveLinkReferencesInAst(finalNodes, ast);
    const nextVisited = new Set(visited);
    nextVisited.add(base);
    await transformEmbedsInNode({ children: finalNodes }, currentFilePath, nextVisited, depth + 1, createEmbedIds(seenIds.page), 0, body);
    return {
      nodes: finalNodes,
      raw: stripAnchorHeadingRaw(extractSectionRawMarkdown(body, anchor)),
      jumpHref: anchor ? `${base}#${slugifyHeading(anchor)}` : base,
    };
  }

  const absPath = resolveLocalFile(base, currentFilePath, false);
  if (!absPath) return { error: `Embedded Markdown file not found: ${base}` };
  const visitKey = `${absPath}#${anchor}`;
  if (visited.has(visitKey)) return { error: `Circular embed detected: ${rawTarget}` };

  const body = splitFrontmatter(fs.readFileSync(absPath, 'utf-8'));
  const ast = mdProcessor.parse(body);
  const nodes = extractSectionFromAst(ast, anchor);
  if (!nodes) return { error: `Section "${anchor}" not found in ${base}` };

  const finalNodes = stripAnchorHeadingNode(nodes);
  resolveLinkReferencesInAst(finalNodes, ast);
  const nextVisited = new Set(visited);
  nextVisited.add(visitKey);
  await transformEmbedsInNode({ children: finalNodes }, absPath, nextVisited, depth + 1, createEmbedIds(seenIds.page), 0, body);
  rewriteRelativeLinksInAst(finalNodes, absPath, currentFilePath);

  return {
    nodes: finalNodes,
    raw: stripAnchorHeadingRaw(extractSectionRawMarkdown(body, anchor)),
    jumpHref: filePathToWikiHref(absPath, anchor) || rawTarget,
  };
}

function buildEmbedWrapper({
  kind,
  id,
  title,
  jumpHref,
  showLink,
  showCopy,
  rawCopyText,
  heightCss,
  lazy,
  click,
  isEn,
  bodyChildren,
  placeholderSubtitle,
  iframeAttrs,
  fragmentUrl,
}) {
  const hasTitle = Boolean(title);
  const hasActions = Boolean(showCopy || (showLink && !hasTitle && jumpHref));
  const hasHeader = hasTitle || hasActions;

  const copyLabel = isEn ? 'Copy' : '复制';
  const copiedLabel = isEn ? 'Copied' : '已复制';
  const jumpLabel = isEn ? 'Open link' : '跳转链接';
  const clickLabel = isEn
    ? kind === 'web'
      ? 'Click to load web embed'
      : 'Click to load embedded Markdown'
    : kind === 'web'
      ? '点击加载网页嵌入'
      : '点击加载内嵌 Markdown';
  const loadingLabel = isEn ? 'Loading…' : '正在加载…';
  const retryLabel = isEn ? 'Failed to load · Click to retry' : '加载失败，点击重试';
  const isRemoteFragment = Boolean(fragmentUrl);

  const classes = ['erbium-embed', `erbium-embed-${kind}`];
  if (!hasTitle && hasActions) classes.push('is-headless-actions');
  if (click) classes.push('is-click-gated');
  else if (lazy) classes.push('is-lazy');

  const headerParts = [];
  if (hasHeader) {
    headerParts.push('<div class="erbium-embed-header">');
    if (hasTitle) {
      if (showLink && jumpHref) {
        headerParts.push(
          `<a class="erbium-embed-title is-link" href="${escapeAttr(jumpHref)}"${isRemoteUrl(jumpHref) ? ' target="_blank" rel="noreferrer"' : ''}>${escapeHtml(title)}${LINK_ICON}</a>`,
        );
      } else {
        headerParts.push(`<span class="erbium-embed-title">${escapeHtml(title)}</span>`);
      }
    } else {
      headerParts.push('<span class="erbium-embed-spacer"></span>');
    }

    if (hasActions) {
      headerParts.push('<div class="erbium-embed-actions">');
      if (showLink && !hasTitle && jumpHref) {
        headerParts.push(
          `<a class="erbium-embed-btn" href="${escapeAttr(jumpHref)}"${isRemoteUrl(jumpHref) ? ' target="_blank" rel="noreferrer"' : ''} aria-label="${escapeAttr(jumpLabel)}" title="${escapeAttr(jumpLabel)}">${LINK_ICON}</a>`,
        );
      }
      if (showCopy) {
        headerParts.push(
          `<button type="button" class="erbium-embed-btn erbium-embed-copy" data-copy-label="${escapeAttr(copyLabel)}" data-copied-label="${escapeAttr(copiedLabel)}" aria-label="${escapeAttr(copyLabel)}" title="${escapeAttr(copyLabel)}"><span class="erbium-copy-ico">${COPY_ICON}</span><span class="erbium-check-ico">${CHECK_ICON}</span></button>`,
        );
      }
      headerParts.push('</div>');
    }
    headerParts.push('</div>');
  }

  const children = [];
  if (headerParts.length > 0) {
    children.push({ type: 'html', value: headerParts.join('') });
  }

  const needsSvgRaw = kind === 'svg' && /<\/?[a-zA-Z0-9_-]+:[a-zA-Z0-9_-]*[A-Z]/.test(rawCopyText || '');
  if (!isRemoteFragment && (showCopy || needsSvgRaw) && rawCopyText) {
    children.push({
      type: 'html',
      value: `<template class="erbium-embed-raw">${escapeHtml(rawCopyText)}</template>`,
    });
  }

  if (click) {
    const iconSvg = kind === 'web' ? WEB_ICON : MD_ICON;
    const subText = placeholderSubtitle || clickLabel;
    children.push({
      type: 'html',
      value: `<div class="erbium-embed-gate"><button type="button" class="erbium-embed-gate-btn" data-loading-text="${escapeAttr(loadingLabel)}"><span class="erbium-ctl-icon">${iconSvg}</span><span class="erbium-ctl-text"><span class="erbium-ctl-label">${escapeHtml(title || clickLabel)}</span><span class="erbium-ctl-sub">${escapeHtml(subText)}</span></span></button></div>`,
    });
  }

  const bodyStyle = heightCss ? `max-height:${heightCss};overflow-y:auto;` : undefined;
  const bodyProps = {
    className: ['erbium-embed-body'],
    ...(bodyStyle ? { style: bodyStyle } : {}),
  };

  if (iframeAttrs) {
    const deferred = click || lazy;
    const iframeHtmlParts = [
      `<iframe class="erbium-embed-iframe"`,
      `title="${escapeAttr(title || (kind === 'web' ? 'Embedded web content' : 'Embedded content'))}"`,
      `sandbox="${escapeAttr(iframeAttrs.sandbox)}"`,
      `referrerpolicy="no-referrer"`,
      heightCss ? `style="height:${heightCss}"` : `style="height:420px"`,
    ];
    if (iframeAttrs.srcdoc !== undefined) {
      if (deferred) {
        iframeHtmlParts.push(`data-embed-srcdoc="${escapeAttr(iframeAttrs.srcdoc)}"`);
      } else {
        iframeHtmlParts.push(`srcdoc="${escapeAttr(iframeAttrs.srcdoc)}"`);
      }
    } else if (iframeAttrs.src) {
      if (deferred) {
        iframeHtmlParts.push(`data-embed-src="${escapeAttr(iframeAttrs.src)}" loading="lazy"`);
      } else {
        iframeHtmlParts.push(`src="${escapeAttr(iframeAttrs.src)}" loading="lazy"`);
      }
    }
    iframeHtmlParts.push('></iframe>');
    children.push({
      type: 'element',
      tagName: 'div',
      data: { hName: 'div', hProperties: bodyProps },
      children: [{ type: 'html', value: iframeHtmlParts.join(' ') }],
    });
  } else if (isRemoteFragment) {
    // On-demand click:true Markdown fragment is fetched over HTTP when clicked (not inlined in HTML)
  } else if (click) {
    // Wrap click-gated Markdown body inside <template> so nothing loads or enters live DOM before clicking
    children.push({
      type: 'blockquote',
      data: { hName: 'template', hProperties: { className: ['erbium-embed-body-tpl'] } },
      children: [
        {
          type: 'blockquote',
          data: { hName: 'div', hProperties: bodyProps },
          children: bodyChildren,
        },
      ],
    });
  } else {
    children.push({
      type: 'blockquote',
      data: { hName: 'div', hProperties: bodyProps },
      children: bodyChildren,
    });
  }

  return {
    type: 'blockquote',
    data: {
      hName: 'div',
      hProperties: {
        ...(id ? { id } : {}),
        className: classes,
        'data-embed-state': click ? 'click' : lazy ? 'lazy' : 'ready',
        ...(isRemoteFragment ? { 'data-embed-src': fragmentUrl, 'data-embed-retry-text': retryLabel } : {}),
        ...(kind === 'md' && title ? { 'data-embed-title': title } : {}),
        ...(kind === 'md' && showLink && jumpHref ? { 'data-embed-href': jumpHref } : {}),
      },
    },
    children,
  };
}

// Nested Markdown keeps local heading counts but shares the page's SVG namespace.
function createEmbedIds(page = { svgCount: 0 }) {
  return { titles: new Map(), page };
}

function allocEmbedId(title, { titles }) {
  if (!title) return '';
  const base = slugifyHeading(title) || 'embed';
  const count = titles.get(base) ?? 0;
  titles.set(base, count + 1);
  return count === 0 ? base : `${base}-${count}`;
}

function computeHeadingShift(nodes, contextDepth) {
  if (!Array.isArray(nodes)) return 0;
  let minDepth = Infinity;
  const scan = (list) => {
    for (const n of list) {
      if (!n) continue;
      if (n.type === 'heading' && typeof n.depth === 'number') {
        if (n.depth < minDepth) minDepth = n.depth;
      } else if (Array.isArray(n.children)) {
        scan(n.children);
      }
    }
  };
  scan(nodes);
  if (!Number.isFinite(minDepth)) return 0;
  const effectiveParent = contextDepth > 0 ? contextDepth : 1; // Top level sits beneath page <h1>
  return Math.min(6, effectiveParent + 1) - minDepth;
}

function shiftHeadingNodes(nodes, shift) {
  if (!shift || !Array.isArray(nodes)) return;
  for (const n of nodes) {
    if (!n) continue;
    if (n.type === 'heading' && typeof n.depth === 'number') {
      n.depth = Math.min(6, Math.max(1, n.depth + shift));
    } else if (Array.isArray(n.children)) {
      shiftHeadingNodes(n.children, shift);
    }
  }
}

function shiftHeadingRawMarkdown(rawText, shift) {
  if (!shift || !rawText) return rawText;
  let inFence = false;
  return rawText
    .split(/\r?\n/)
    .map((line) => {
      if (/^\s*(```|~~~)/.test(line)) {
        inFence = !inFence;
        return line;
      }
      if (inFence) return line;
      const m = line.match(/^(#{1,6})(\s+.*)$/);
      if (!m) return line;
      const nextDepth = Math.min(6, Math.max(1, m[1].length + shift));
      return `${'#'.repeat(nextDepth)}${m[2]}`;
    })
    .join('\n');
}

function parseAdaptOption(raw, defaultEnabled, contextDepth) {
  if (raw === undefined || raw === null || String(raw).trim() === '' || String(raw).trim().toLowerCase() === 'auto') {
    return { enabled: defaultEnabled, parentDepth: contextDepth };
  }
  const v = String(raw).trim().toLowerCase();
  if (v === 'false' || v === 'no') return { enabled: false, parentDepth: contextDepth };
  if (v === 'true' || v === 'yes') return { enabled: true, parentDepth: contextDepth };
  if (/^[0-6]$/.test(v)) {
    const n = Number(v);
    return { enabled: true, parentDepth: n <= 1 ? 1 : n };
  }
  return { enabled: defaultEnabled, parentDepth: contextDepth };
}

async function processMdBlock(children, currentFilePath, isEn, visited, depth, seenIds, contextHeadingDepth = 0) {
  const { contentNodes, config } = splitHeaderAndConfig(children);
  const items = parseMdItems(contentNodes);
  if (items.length === 0) return null;

  const isAllInline = items.every((item) => item.variant === 'inline');
  const firstTitled = items.find((item) => item.variant === 'titled');
  const hasTitle = Boolean(firstTitled);
  // `heading` option: mode 3 (`[+]`) defaults true; mode 1/2 default false. Only affects anchored section embeds.
  const includeAnchorHeading = parseBoolOption(config.heading, isAllInline ? true : false);
  // `adapt` option: true/false/auto or explicit parent heading level 0-6 (0 and 1 both mean top-level <h1> -> ##)
  const adaptOpt = parseAdaptOption(config.adapt, isAllInline ? true : false, contextHeadingDepth);

  const loaded = [];
  for (const item of items) {
    loaded.push(await loadMarkdownSource(item.rawTarget, currentFilePath, visited, depth, seenIds, includeAnchorHeading));
  }

  // Variant 3: Borderless inline embed (multiple plain links concatenated top-to-bottom; lazy/click ignored)
  if (isAllInline) {
    const mergedNodes = [];
    for (const res of loaded) {
      if (res.error) {
        mergedNodes.push({
          type: 'html',
          value: `<div class="erbium-embed-error">${escapeHtml(res.error)}</div>`,
        });
      } else if (res.nodes) {
        mergedNodes.push(...res.nodes);
      }
    }
    if (adaptOpt.enabled) {
      const shift = computeHeadingShift(mergedNodes, adaptOpt.parentDepth);
      shiftHeadingNodes(mergedNodes, shift);
    }
    return { replaceWithMultiple: mergedNodes };
  }

  const copyEnabled = parseBoolOption(config.copy, hasTitle ? true : false);
  const linkEnabled = parseBoolOption(config.link, hasTitle ? true : false);
  const heightCss = normalizeHeightCss(config.height, '');
  const lazyEnabled = parseBoolOption(config.lazy, true);
  const clickEnabled = parseBoolOption(config.click, false);

  const bodyNodes = [];
  const rawParts = [];
  let firstJumpHref = '';

  loaded.forEach((res, idx) => {
    if (res.error) {
      bodyNodes.push({
        type: 'html',
        value: `<div class="erbium-embed-error">${escapeHtml(res.error)}</div>`,
      });
      return;
    }
    if (!firstJumpHref && res.jumpHref) firstJumpHref = res.jumpHref;
    if (idx > 0 && bodyNodes.length > 0) {
      bodyNodes.push({ type: 'thematicBreak' });
    }
    if (res.nodes) bodyNodes.push(...res.nodes);
    if (res.raw) rawParts.push(res.raw);
  });

  let finalRaw = rawParts.join('\n\n---\n\n');
  if (adaptOpt.enabled) {
    const shift = computeHeadingShift(bodyNodes, adaptOpt.parentDepth);
    shiftHeadingNodes(bodyNodes, shift);
    finalRaw = shiftHeadingRawMarkdown(finalRaw, shift);
  }

  const embedTitle = hasTitle ? firstTitled.title : '';
  const shouldSplitFragment = clickEnabled && bodyNodes.length > 0;
  const fragmentUrl = shouldSplitFragment
    ? await compileAndSaveFragment({
        bodyChildren: bodyNodes,
        rawCopyText: copyEnabled && rawParts.length > 0 ? finalRaw : '',
        isEn,
        heightCss,
      })
    : '';

  const wrapper = buildEmbedWrapper({
    kind: 'md',
    id: embedTitle ? allocEmbedId(embedTitle, seenIds) : '',
    title: embedTitle,
    jumpHref: items.length === 1 ? firstJumpHref : firstJumpHref,
    showLink: linkEnabled && Boolean(firstJumpHref),
    showCopy: copyEnabled && rawParts.length > 0,
    rawCopyText: finalRaw,
    heightCss,
    lazy: lazyEnabled,
    click: clickEnabled,
    isEn,
    bodyChildren: bodyNodes,
    placeholderSubtitle: items.length === 1 ? items[0].rawTarget : undefined,
    fragmentUrl,
  });

  return { replaceWith: wrapper };
}

async function fetchPageTitle(url) {
  const html = await fetchRemoteText(url, 3500);
  if (html) {
    const m = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    if (m && m[1]) {
      return m[1].replace(/\s+/g, ' ').trim();
    }
  }
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}

async function processWebBlock(children, currentFilePath, isEn, seenIds) {
  const { contentNodes, config } = splitHeaderAndConfig(children);

  let explicitTitle = '';
  let externalUrl = '';

  for (const node of contentNodes) {
    if (node.type !== 'paragraph') continue;
    const meaningful = (node.children ?? []).filter((n) => !(n.type === 'text' && !n.value.trim()));
    if (meaningful.length === 1 && meaningful[0].type === 'link') {
      const linkNode = meaningful[0];
      externalUrl = String(linkNode.url ?? '').trim();
      const text = extractInlineText(linkNode).trim();
      if (text && text !== externalUrl) explicitTitle = text;
    } else {
      const plain = extractInlineText(node).trim();
      const angleMatch = plain.match(/^<([^<>]+)>$/);
      if (angleMatch) {
        externalUrl = angleMatch[1].trim();
      } else if (isRemoteUrl(plain)) {
        externalUrl = plain;
      } else if (plain && !explicitTitle) {
        explicitTitle = plain;
      }
    }
  }

  const heightCss = normalizeHeightCss(config.height, '');
  const lazyEnabled = parseBoolOption(config.lazy, true);
  const clickEnabled = parseBoolOption(config.click, false);

  // External website embed mode
  if (externalUrl && !config.html && !config.css && !config.js) {
    const showNativeTitle = parseBoolOption(config.title, false);
    const linkEnabled = parseBoolOption(config.link, true);
    const resolvedExternalUrl = externalUrl.replace(/\$\{domain\}|%24%7Bdomain%7D/gi, 'er.zct-studio.cn');
    let finalTitle = explicitTitle;
    if (!finalTitle && showNativeTitle) {
      finalTitle = await fetchPageTitle(resolvedExternalUrl);
    }

    return {
      replaceWith: buildEmbedWrapper({
        kind: 'web',
        id: finalTitle ? allocEmbedId(finalTitle, seenIds) : '',
        title: finalTitle,
        jumpHref: externalUrl,
        showLink: linkEnabled,
        showCopy: false,
        rawCopyText: '',
        heightCss,
        lazy: lazyEnabled,
        click: clickEnabled,
        isEn,
        bodyChildren: [],
        placeholderSubtitle: resolvedExternalUrl,
        iframeAttrs: {
          src: externalUrl,
          sandbox: 'allow-scripts allow-same-origin allow-forms allow-popups',
        },
      }),
    };
  }

  // Local HTML / CSS / JS sandbox embed mode
  const copyEnabled = parseBoolOption(config.copy, false);
  const htmlPath = config.html ? resolveLocalFile(config.html, currentFilePath, true) : null;
  const cssPath = config.css ? resolveLocalFile(config.css, currentFilePath, true) : null;
  const jsPath = config.js ? resolveLocalFile(config.js, currentFilePath, true) : null;

  const htmlCode = htmlPath ? fs.readFileSync(htmlPath, 'utf-8') : '';
  const cssCode = cssPath ? fs.readFileSync(cssPath, 'utf-8') : '';
  const jsCode = jsPath ? fs.readFileSync(jsPath, 'utf-8') : '';

  if (!htmlCode && !cssCode && !jsCode) {
    return {
      replaceWith: {
        type: 'html',
        value: `<div class="erbium-embed-error">${escapeHtml(isEn ? 'No valid html/css/js files found for [!WEB] embed.' : '未找到 [!WEB] 嵌入对应的 html/css/js 文件。')}</div>`,
      },
    };
  }

  const srcdoc = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${cssCode ? `<style>${cssCode}</style>` : ''}</head><body>${htmlCode}${jsCode ? `<script>${jsCode}</script>` : ''}</body></html>`;

  const copyParts = [];
  if (htmlCode) copyParts.push(`<!-- html -->\n${htmlCode.trim()}`);
  if (cssCode) copyParts.push(`/* css */\n${cssCode.trim()}`);
  if (jsCode) copyParts.push(`// js\n${jsCode.trim()}`);

  return {
    replaceWith: buildEmbedWrapper({
      kind: 'web',
      id: explicitTitle ? allocEmbedId(explicitTitle, seenIds) : '',
      title: explicitTitle,
      jumpHref: '',
      showLink: false,
      showCopy: copyEnabled,
      rawCopyText: copyParts.join('\n\n'),
      heightCss,
      lazy: lazyEnabled,
      click: clickEnabled,
      isEn,
      bodyChildren: [],
      placeholderSubtitle: explicitTitle || (isEn ? 'Interactive preview' : '交互式网页预览'),
      iframeAttrs: {
        srcdoc,
        sandbox: 'allow-scripts',
      },
    }),
  };
}

function sanitizeSvgMarkup(rawSvg) {
  return String(rawSvg)
    .replace(/<script\b[\s\S]*?<\/script>/gi, '')
    .replace(/<script\b[^>]*\/>/gi, '')
    .replace(/<foreignObject\b[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\s+(xlink:)?href\s*=\s*(["'])\s*javascript:[\s\S]*?\2/gi, '');
}

function scopeSvgIds(svg, prefix) {
  // Only rewrite references. Keep geometry, colors and author-defined classes intact.
  return optimize(svg, {
    plugins: [
      { name: 'prefixIds', params: { prefix, delim: '-', prefixClassNames: false } },
      {
        name: 'prefixAccessibleNames',
        fn: () => ({
          element: {
            enter({ attributes }) {
              for (const key of ['aria-labelledby', 'aria-describedby']) {
                if (attributes[key]) {
                  attributes[key] = attributes[key].replace(/\S+/g, (id) => `${prefix}-${id}`);
                }
              }
            },
          },
        }),
      },
    ],
  }).data;
}

function applySvgSizing(svgMarkup, widthCss, heightCss) {
  const openTagMatch = svgMarkup.match(/^<svg\b[^>]*>/i);
  if (!openTagMatch) return svgMarkup;
  const openTag = openTagMatch[0];
  const hasAttrWidth = /\bwidth\s*=/i.test(openTag);
  const hasAttrHeight = /\bheight\s*=/i.test(openTag);
  const vbMatch = openTag.match(/\bviewBox\s*=\s*["']([^"']+)["']/i);
  const vbParts = vbMatch ? vbMatch[1].trim().split(/[\s,]+/).map(Number) : null;
  const vbWidth = vbParts && vbParts.length === 4 && Number.isFinite(vbParts[2]) && vbParts[2] > 0 ? vbParts[2] : 0;

  const styleRules = [];
  if (widthCss && heightCss) {
    styleRules.push(`width:${widthCss}`, `height:${heightCss}`, 'max-width:100%');
  } else if (widthCss) {
    styleRules.push(`width:${widthCss}`, 'max-width:100%', 'height:auto');
  } else if (heightCss) {
    styleRules.push(`height:${heightCss}`, 'width:auto', 'max-width:100%');
  } else if (!hasAttrWidth && !hasAttrHeight && vbWidth > 0) {
    styleRules.push(`width:${vbWidth}px`, 'max-width:100%', 'height:auto');
  } else {
    styleRules.push('max-width:100%');
    if (hasAttrWidth && hasAttrHeight) styleRules.push('height:auto');
  }

  const extraStyle = styleRules.join(';') + ';';
  const updatedOpenTag = /\bstyle\s*=\s*(["'])([\s\S]*?)\1/i.test(openTag)
    ? openTag.replace(/\bstyle\s*=\s*(["'])([\s\S]*?)\1/i, (_, q, val) => `style=${q}${val.trim().replace(/;?$/, ';')}${extraStyle}${q}`)
    : openTag.replace(/>$/, ` style="${escapeAttr(extraStyle)}">`);

  return updatedOpenTag + svgMarkup.slice(openTag.length);
}

function renderSvgCard(rawSvg, config, isEn, seenIds) {
  if (!rawSvg) {
    return {
      replaceWith: {
        type: 'html',
        value: `<div class="erbium-embed-error">${escapeHtml(isEn ? 'No valid <svg>...</svg> block found for SVG embed.' : '未在 SVG 嵌入中找到有效的 <svg>...</svg> 代码块。')}</div>`,
      },
    };
  }

  const title = String(config.title ?? '').trim();
  const copyEnabled = parseBoolOption(config.copy, false);
  const widthCss = normalizeWidthCss(config.width, '');
  const heightCss = normalizeHeightCss(config.height, '');
  const prefix = `erbium-svg-${++seenIds.page.svgCount}`;
  const scopedSvg = scopeSvgIds(sanitizeSvgMarkup(rawSvg), prefix);
  const safeSvg = applySvgSizing(scopedSvg, widthCss, heightCss);
  const stageLabel = isEn ? 'SVG preview (pinch or Ctrl+scroll to zoom)' : 'SVG 预览（双指缩放或按住 Ctrl 滚轮缩放）';
  const resetLabel = isEn ? 'Reset zoom' : '重置缩放';

  return {
    replaceWith: buildEmbedWrapper({
      kind: 'svg',
      id: title ? allocEmbedId(title, seenIds) : '',
      title,
      jumpHref: '',
      showLink: false,
      showCopy: copyEnabled,
      rawCopyText: rawSvg,
      heightCss: '',
      lazy: false,
      click: false,
      isEn,
      bodyChildren: [
        {
          type: 'html',
          value: `<div class="erbium-embed-svg-stage" tabindex="0" aria-label="${escapeAttr(stageLabel)}"><div class="erbium-embed-svg-canvas">${safeSvg}</div><button type="button" class="erbium-svg-zoom-badge" hidden aria-label="${escapeAttr(resetLabel)}" title="${escapeAttr(resetLabel)}">100%</button></div>`,
        },
      ],
    }),
  };
}

function getHrChar(node, source) {
  if (!node || node.type !== 'thematicBreak') return '';
  if (typeof source === 'string' && node.position?.start?.offset !== undefined && node.position?.end?.offset !== undefined) {
    const raw = source.slice(node.position.start.offset, node.position.end.offset).trim();
    if (raw.startsWith('_')) return '_';
    if (raw.startsWith('*')) return '*';
    if (raw.startsWith('-')) return '-';
  }
  return '';
}

function parseFencedLabel(node) {
  if (!node || node.type !== 'blockquote' || !Array.isArray(node.children) || node.children.length !== 1) {
    return null;
  }
  const para = node.children[0];
  if (!para || para.type !== 'paragraph') return null;
  const text = extractInlineText(para).trim();
  const bracketMatch = text.match(/^\[!([a-zA-Z0-9_-]+)\]$/);
  if (!bracketMatch) return null;
  const token = bracketMatch[1];
  const upper = token.toUpperCase();
  if (upper === 'SVG') return { kind: 'SVG' };
  if (upper === 'NT') return { kind: 'NT' };
  if (upper === 'THEME_LIGHT') return { kind: 'THEME_LIGHT' };
  if (upper === 'THEME_DARK') return { kind: 'THEME_DARK' };
  const langMatch = token.match(/^LANGUAGE_([a-zA-Z0-9_-]+)$/i);
  if (langMatch) {
    return { kind: 'LANGUAGE', lang: langMatch[1].toLowerCase().replace(/_/g, '-') };
  }
  return null;
}

function isConfigOnlyParagraph(node) {
  if (!node || node.type !== 'paragraph') return false;
  const lines = extractInlineText(node)
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  return lines.length > 0 && lines.every((l) => CONFIG_LINE_RE.test(l));
}

function isSetextDashClosing(node, source) {
  if (!node || node.type !== 'heading' || node.depth !== 2) return false;
  if (!node.position || node.position.end.line <= node.position.start.line) return false;
  if (typeof source === 'string' && node.position.start.offset !== undefined && node.position.end.offset !== undefined) {
    const raw = source.slice(node.position.start.offset, node.position.end.offset);
    const lines = raw.split(/\r?\n/);
    return lines.length >= 2 && /^[ \t]*-{3,}[ \t]*$/.test(lines[lines.length - 1]);
  }
  return false;
}

function parseSetextBodyBeforeDash(node, source) {
  const raw = source.slice(node.position.start.offset, node.position.end.offset);
  const lines = raw.split(/\r?\n/);
  const bodyRaw = lines.slice(0, -1).join('\n').trim();
  if (!bodyRaw) return [];
  return mdProcessor.parse(bodyRaw).children ?? [];
}

function isSetextConfigClosing(node, source) {
  if (!isSetextDashClosing(node, source)) return false;
  const lines = extractInlineText(node)
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  return lines.length > 0 && lines.every((l) => CONFIG_LINE_RE.test(l));
}

function matchFencedSvgSequence(children, startIdx, isEn, seenIds, source) {
  const open = children[startIdx];
  const label = parseFencedLabel(children[startIdx + 1]);
  const code = children[startIdx + 2];
  const sep = children[startIdx + 3];
  const openChar = getHrChar(open, source);
  if (
    !open ||
    open.type !== 'thematicBreak' ||
    (openChar && openChar !== '_') ||
    label?.kind !== 'SVG' ||
    !code ||
    code.type !== 'code' ||
    typeof code.value !== 'string' ||
    !sep ||
    sep.type !== 'thematicBreak'
  ) {
    return null;
  }
  const lang = String(code.lang ?? '').trim().toLowerCase();
  if (lang !== 'svg' && lang !== 'xml' && !/<svg\b/i.test(code.value)) {
    return null;
  }

  let endIdx = startIdx + 3;
  let config = {};

  // Optional config section between `***` (sep) and closing `---`
  let scan = startIdx + 4;
  while (scan < children.length && isConfigOnlyParagraph(children[scan])) {
    scan++;
  }
  if (scan < children.length && isSetextConfigClosing(children[scan], source)) {
    // Handle `lastKey: val\n---` parsed by CommonMark as a Setext h2 heading
    const configNodes = [
      ...children.slice(startIdx + 4, scan),
      { type: 'paragraph', children: [{ type: 'text', value: extractInlineText(children[scan]) }] },
    ];
    config = parseConfigNodes(configNodes);
    endIdx = scan;
  } else if (scan > startIdx + 4 && scan < children.length && children[scan]?.type === 'thematicBreak') {
    config = parseConfigNodes(children.slice(startIdx + 4, scan));
    endIdx = scan;
  }

  const rawMatch = code.value.match(/<svg\b[\s\S]*<\/svg>/i);
  const rawSvg = rawMatch ? rawMatch[0].trim() : '';
  const rendered = renderSvgCard(rawSvg, config, isEn, seenIds);
  return {
    consumeCount: endIdx - startIdx + 1,
    node: rendered.replaceWith,
  };
}

async function matchFencedCondSequence(children, startIdx, currentFilePath, visited, depth, seenIds, currentHeadingDepth, source) {
  const open = children[startIdx];
  const openChar = getHrChar(open, source);
  const label = parseFencedLabel(children[startIdx + 1]);
  if (
    !open ||
    open.type !== 'thematicBreak' ||
    (openChar && openChar !== '_') ||
    !label ||
    (label.kind !== 'NT' && label.kind !== 'THEME_LIGHT' && label.kind !== 'THEME_DARK' && label.kind !== 'LANGUAGE')
  ) {
    return null;
  }

  let bodyStart = startIdx + 2;
  if (children[bodyStart]?.type === 'thematicBreak') {
    const sepChar = getHrChar(children[bodyStart], source);
    if (!sepChar || sepChar === '*') {
      bodyStart++;
    }
  }

  let nest = 1;
  let closeIdx = -1;
  let setextTailNodes = null;

  for (let j = bodyStart; j < children.length; j++) {
    const cur = children[j];
    const hrChar = getHrChar(cur, source);
    if (cur.type === 'thematicBreak' && (!hrChar || hrChar === '_') && parseFencedLabel(children[j + 1])) {
      nest++;
      j++;
      continue;
    }
    if (cur.type === 'thematicBreak' && (!hrChar || hrChar === '-')) {
      nest--;
      if (nest === 0) {
        closeIdx = j;
        break;
      }
      continue;
    }
    if (cur.type === 'html' && typeof cur.value === 'string') {
      const hLines = cur.value.split(/\r?\n/);
      if (hLines.length >= 2 && /^[ \t]*-{3,}[ \t]*$/.test(hLines[hLines.length - 1])) {
        if (nest === 1) {
          closeIdx = j;
          const trimmedHtml = hLines.slice(0, -1).join('\n').trimEnd();
          if (trimmedHtml) {
            setextTailNodes = [{ type: 'html', value: trimmedHtml }];
          }
          break;
        }
        nest--;
        continue;
      }
    }
    if (isSetextDashClosing(cur, source)) {
      if (nest === 1) {
        closeIdx = j;
        setextTailNodes = parseSetextBodyBeforeDash(cur, source);
        break;
      }
      if (nest > 1 && isSetextConfigClosing(cur, source)) {
        nest--;
      } else if (nest > 1) {
        nest--;
      }
    }
  }

  if (closeIdx === -1) return null;

  const bodyNodes = children.slice(bodyStart, closeIdx).slice();
  if (setextTailNodes && setextTailNodes.length > 0) {
    bodyNodes.push(...setextTailNodes);
  }

  await transformEmbedsInNode({ children: bodyNodes }, currentFilePath, visited, depth, seenIds, currentHeadingDepth, source);

  if (label.kind === 'NT') {
    return {
      consumeCount: closeIdx - startIdx + 1,
      nodes: bodyNodes,
    };
  }

  const hProperties =
    label.kind === 'THEME_LIGHT'
      ? { className: ['erbium-cond', 'erbium-theme-only'], 'data-theme-only': 'light' }
      : label.kind === 'THEME_DARK'
        ? { className: ['erbium-cond', 'erbium-theme-only'], 'data-theme-only': 'dark' }
        : { className: ['erbium-cond', 'erbium-lang-only'], 'data-lang-only': label.lang };

  return {
    consumeCount: closeIdx - startIdx + 1,
    node: {
      type: 'blockquote',
      data: {
        hName: 'div',
        hProperties,
      },
      children: bodyNodes,
    },
  };
}

function stripAlertDirective(blockquote) {
  if (!blockquote || blockquote.type !== 'blockquote' || !Array.isArray(blockquote.children) || blockquote.children.length === 0) {
    return null;
  }
  const firstPara = blockquote.children[0];
  if (!firstPara || firstPara.type !== 'paragraph' || !Array.isArray(firstPara.children) || firstPara.children.length === 0) {
    return null;
  }
  const firstInline = firstPara.children[0];
  if (!firstInline || firstInline.type !== 'text' || typeof firstInline.value !== 'string') {
    return null;
  }
  const match = firstInline.value.match(/^\[!(MD|WEB)\](?:[ \t]*\r?\n|[ \t]+|$)/i);
  if (!match) return null;

  const kind = match[1].toUpperCase();
  const remainder = firstInline.value.slice(match[0].length);
  const clonedChildren = blockquote.children.slice();
  const clonedFirstPara = { ...firstPara, children: firstPara.children.slice() };

  if (remainder.length > 0) {
    clonedFirstPara.children[0] = { ...firstInline, value: remainder };
    clonedChildren[0] = clonedFirstPara;
  } else {
    clonedFirstPara.children.shift();
    if (clonedFirstPara.children[0]?.type === 'break') {
      clonedFirstPara.children.shift();
    }
    if (clonedFirstPara.children.length === 0) {
      clonedChildren.shift();
    } else {
      clonedChildren[0] = clonedFirstPara;
    }
  }

  return { kind, children: clonedChildren };
}

async function transformEmbedsInNode(node, currentFilePath, visited, depth, seenIds, parentHeadingDepth = 0, source = '') {
  if (!node || !Array.isArray(node.children)) return;
  const isEn = String(currentFilePath ?? '').replace(/\\/g, '/').toLowerCase().includes('/wiki/en-us/');
  let currentHeadingDepth = parentHeadingDepth;

  for (let i = 0; i < node.children.length; i++) {
    const fencedSvg = matchFencedSvgSequence(node.children, i, isEn, seenIds, source);
    if (fencedSvg) {
      node.children.splice(i, fencedSvg.consumeCount, fencedSvg.node);
      continue;
    }

    const fencedCond = await matchFencedCondSequence(
      node.children,
      i,
      currentFilePath,
      visited,
      depth,
      seenIds,
      currentHeadingDepth,
      source,
    );
    if (fencedCond) {
      if (Array.isArray(fencedCond.nodes)) {
        for (const n of fencedCond.nodes) {
          if (n?.type === 'heading' && typeof n.depth === 'number') {
            currentHeadingDepth = n.depth;
          }
        }
        node.children.splice(i, fencedCond.consumeCount, ...fencedCond.nodes);
        i += fencedCond.nodes.length - 1;
      } else {
        node.children.splice(i, fencedCond.consumeCount, fencedCond.node);
      }
      continue;
    }

    const child = node.children[i];
    if (child.type === 'heading' && typeof child.depth === 'number') {
      currentHeadingDepth = child.depth;
    }
    const parsed = stripAlertDirective(child);
    if (!parsed) {
      await transformEmbedsInNode(child, currentFilePath, visited, depth, seenIds, currentHeadingDepth, source);
      continue;
    }

    const result =
      parsed.kind === 'MD'
        ? await processMdBlock(parsed.children, currentFilePath, isEn, visited, depth, seenIds, currentHeadingDepth)
        : await processWebBlock(parsed.children, currentFilePath, isEn, seenIds);

    if (!result) continue;
    if (Array.isArray(result.replaceWithMultiple)) {
      node.children.splice(i, 1, ...result.replaceWithMultiple);
      i += result.replaceWithMultiple.length - 1;
    } else if (result.replaceWith) {
      node.children[i] = result.replaceWith;
    }
  }
}

export default function remarkEmbeds() {
  return async (tree, file) => {
    const filePath = String(file?.history?.[0] ?? file?.path ?? '');
    const source = String(file ?? '');
    const visited = new Set();
    if (filePath) visited.add(path.resolve(filePath));
    await transformEmbedsInNode(tree, filePath, visited, 0, createEmbedIds(), 0, source);
  };
}
