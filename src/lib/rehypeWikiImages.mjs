/**
 * Rehype plugin for Erbium Wiki Markdown images:
 * 1. Adds `loading="lazy"` and `decoding="async"` to all standard Markdown images.
 * 2. Supports reserved title directive `[click-to-load]` (and `[click-to-load]~Caption`):
 *    - `![](a.png)` -> normal lazy image
 *    - `![](a.png "Title")` -> normal lazy image with title
 *    - `![](a.png "[click-to-load]")` -> click-to-load placeholder, no title
 *    - `![](a.png "[click-to-load]~高清截图")` -> click-to-load placeholder, title = "高清截图"
 *    Standard Markdown renderers simply treat the title string as an ordinary image title.
 */

const DIRECTIVE_RE = /^\[([a-z0-9-]+)\](?:~([\s\S]*))?$/i;

function walk(node, visitor, parent = null, index = -1) {
  if (!node || typeof node !== 'object') return;
  const replaced = visitor(node, parent, index);
  if (replaced) return;
  if (Array.isArray(node.children)) {
    for (let i = 0; i < node.children.length; i++) {
      walk(node.children[i], visitor, node, i);
    }
  }
}

export default function rehypeWikiImages() {
  return (tree, file) => {
    const filePath = String(file?.path ?? file?.history?.[0] ?? '').replace(/\\/g, '/');
    const isEn = /(?:^|\/)en-us\//i.test(filePath);

    walk(tree, (node, parent, index) => {
      if (node.type !== 'element' || node.tagName !== 'img') return false;
      const props = (node.properties ??= {});
      // Match the output of wikiImages for both lazy and click-to-load images.
      if (typeof props.src === 'string' && props.src.startsWith('/wiki/')) {
        props.src = props.src.replace(/^([^?#]+)\.(?:png|jpe?g)(?=[?#]|$)/i, '$1.webp');
      }

      const rawTitle = typeof props.title === 'string' ? props.title.trim() : '';
      const directiveMatch = rawTitle ? rawTitle.match(DIRECTIVE_RE) : null;

      if (directiveMatch && directiveMatch[1].toLowerCase() === 'click-to-load' && parent && index >= 0) {
        const src = typeof props.src === 'string' ? props.src : '';
        const alt = typeof props.alt === 'string' ? props.alt : '';
        const caption = (directiveMatch[2] ?? '').trim();

        const actionText = isEn ? 'Click to load image' : '点击加载图片';
        const loadingText = isEn ? 'Loading image…' : '正在加载图片…';
        const retryText = isEn ? 'Failed to load · Click to retry' : '加载失败，点击重试';

        const primaryLabel = caption || alt || actionText;
        const secondaryLabel = caption || alt ? actionText : '';

        const children = [
          {
            type: 'element',
            tagName: 'span',
            properties: { className: ['erbium-ctl-icon'], ariaHidden: 'true' },
            children: [
              {
                type: 'element',
                tagName: 'svg',
                properties: {
                  width: '18',
                  height: '18',
                  viewBox: '0 0 24 24',
                  fill: 'none',
                  stroke: 'currentColor',
                  strokeWidth: '1.9',
                  strokeLinecap: 'round',
                  strokeLinejoin: 'round',
                },
                children: [
                  { type: 'element', tagName: 'rect', properties: { x: '3', y: '3', width: '18', height: '18', rx: '2', ry: '2' }, children: [] },
                  { type: 'element', tagName: 'circle', properties: { cx: '8.5', cy: '8.5', r: '1.5' }, children: [] },
                  { type: 'element', tagName: 'polyline', properties: { points: '21 15 16 10 5 21' }, children: [] },
                ],
              },
            ],
          },
          {
            type: 'element',
            tagName: 'span',
            properties: { className: ['erbium-ctl-text'] },
            children: [
              {
                type: 'element',
                tagName: 'span',
                properties: { className: ['erbium-ctl-label'] },
                children: [{ type: 'text', value: primaryLabel }],
              },
              ...(secondaryLabel
                ? [
                    {
                      type: 'element',
                      tagName: 'span',
                      properties: { className: ['erbium-ctl-sub'] },
                      children: [{ type: 'text', value: secondaryLabel }],
                    },
                  ]
                : []),
            ],
          },
        ];

        parent.children[index] = {
          type: 'element',
          tagName: 'span',
          properties: {
            className: ['erbium-ctl-wrap'],
            'data-ctl-src': src,
            'data-ctl-alt': alt,
            ...(caption ? { 'data-ctl-title': caption } : {}),
            'data-ctl-loading': loadingText,
            'data-ctl-retry': retryText,
          },
          children: [
            {
              type: 'element',
              tagName: 'button',
              properties: {
                type: 'button',
                className: ['erbium-ctl-btn'],
                ariaLabel: caption ? `${actionText}: ${caption}` : actionText,
              },
              children,
            },
          ],
        };
        return true;
      }

      // Standard image: enable native lazy loading + async decoding
      if (!props.loading) props.loading = 'lazy';
      if (!props.decoding) props.decoding = 'async';
      return false;
    });
  };
}
