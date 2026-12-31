const DOMAIN_PLACEHOLDER_RE = /(?:\$|%24)(?:\{|%7B)domain(?:\}|%7D)/gi;
const DEFAULT_PRIMARY_DOMAIN = 'er.zct-studio.cn';
const URL_ATTRS = [
  ['href', 'data-domain-href'],
  ['src', 'data-domain-src'],
  ['data-embed-src', 'data-domain-embed-src'],
  ['data-embed-href', 'data-domain-embed-href'],
  ['action', 'data-domain-action'],
  ['formaction', 'data-domain-formaction'],
  ['poster', 'data-domain-poster'],
];
const RAW_ATTR_RE = new RegExp(
  `\\b(href|src|data-embed-src|data-embed-href|action|formaction|poster)=(["'])([^"']*)\\2`,
  'gi',
);

function normalizeTemplate(raw) {
  return String(raw).replace(DOMAIN_PLACEHOLDER_RE, '${domain}');
}

function resolvePrimary(raw) {
  return String(raw).replace(DOMAIN_PLACEHOLDER_RE, DEFAULT_PRIMARY_DOMAIN);
}

function rewriteRawHtml(html) {
  if (!DOMAIN_PLACEHOLDER_RE.test(html)) return html;
  DOMAIN_PLACEHOLDER_RE.lastIndex = 0;
  return html.replace(RAW_ATTR_RE, (full, attr, quote, val) => {
    DOMAIN_PLACEHOLDER_RE.lastIndex = 0;
    if (!DOMAIN_PLACEHOLDER_RE.test(val)) return full;
    DOMAIN_PLACEHOLDER_RE.lastIndex = 0;
    const lower = attr.toLowerCase();
    const tplAttr = lower.startsWith('data-embed-')
      ? `data-domain-${lower.slice('data-'.length)}`
      : `data-domain-${lower}`;
    return `${attr}=${quote}${resolvePrimary(val)}${quote} ${tplAttr}=${quote}${normalizeTemplate(val)}${quote}`;
  });
}

/**
 * Replaces ONLY explicit `${domain}` placeholders (including URL-encoded variants like `$%7Bdomain%7D`)
 * inside URL attributes on both HAST elements and raw HTML nodes:
 * - SSR/SEO attribute value resolves to `er.zct-studio.cn`.
 * - Original template is stored in `data-domain-*` so mirror sites (`*-gl.zct-studio.cn`)
 *   can switch those links client-side without touching any hardcoded domain.
 */
export default function rehypeDomainPlaceholder() {
  return (tree) => {
    const visit = (node) => {
      if (!node || typeof node !== 'object') return;
      if (node.type === 'element' && node.properties) {
        for (const [attr, tplAttr] of URL_ATTRS) {
          const val = node.properties[attr];
          if (typeof val !== 'string') continue;
          DOMAIN_PLACEHOLDER_RE.lastIndex = 0;
          if (!DOMAIN_PLACEHOLDER_RE.test(val)) continue;
          DOMAIN_PLACEHOLDER_RE.lastIndex = 0;
          node.properties[tplAttr] = normalizeTemplate(val);
          node.properties[attr] = resolvePrimary(val);
        }
      } else if (node.type === 'raw' && typeof node.value === 'string') {
        DOMAIN_PLACEHOLDER_RE.lastIndex = 0;
        node.value = rewriteRawHtml(node.value);
      }
      if (Array.isArray(node.children)) {
        for (const child of node.children) visit(child);
      }
    };
    visit(tree);
  };
}
