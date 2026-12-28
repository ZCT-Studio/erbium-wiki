const ALERT_META = {
  description: {
    zh: '介绍',
    en: 'Description',
    icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14"/></svg>',
  },
  notice: {
    zh: '告示',
    en: 'Notice',
    icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8h6l10-5v16L9 14H3zM9 8v6M5 14l2 7h4l-2-7M22 10v2"/></svg>',
  },
  important_notice: {
    zh: '重要告示',
    en: 'Important Notice',
    icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 8h6l8-5v16l-8-5H2zM8 8v6M4 14l2 7h4l-2-7M21 5v8M21 17v.1"/></svg>',
  },
  note: {
    zh: '注意',
    en: 'Note',
    icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
  },
  tip: {
    zh: '提示',
    en: 'Tip',
    icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/></svg>',
  },
  important: {
    zh: '重要',
    en: 'Important',
    icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><line x1="12" y1="7" x2="12" y2="11"/><line x1="12" y1="14" x2="12.01" y2="14"/></svg>',
  },
  warning: {
    zh: '警告',
    en: 'Warning',
    icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
  },
  caution: {
    zh: '危险',
    en: 'Caution',
    icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="7.86 2 16.14 2 22 7.86 22 16.14 16.14 22 7.86 22 2 16.14 2 7.86 7.86 2"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>',
  },
};

function transformNode(node, isEn) {
  if (!node || !Array.isArray(node.children)) return;

  for (let i = 0; i < node.children.length; i++) {
    const child = node.children[i];
    transformNode(child, isEn);

    if (child.type !== 'blockquote' || !Array.isArray(child.children) || child.children.length === 0) {
      continue;
    }

    const firstPara = child.children[0];
    if (!firstPara || firstPara.type !== 'paragraph' || !Array.isArray(firstPara.children) || firstPara.children.length === 0) {
      continue;
    }

    const firstInline = firstPara.children[0];
    if (!firstInline || firstInline.type !== 'text' || typeof firstInline.value !== 'string') {
      continue;
    }

    const match = firstInline.value.match(/^\[!([A-Z_]+)\](?:[ \t]*\r?\n|[ \t]+|$)/i);
    if (!match) continue;

    const kind = match[1].toLowerCase();
    if (!Object.hasOwn(ALERT_META, kind)) continue;
    const meta = ALERT_META[kind];

    const remainder = firstInline.value.slice(match[0].length);
    if (remainder.length > 0) {
      firstInline.value = remainder;
    } else {
      firstPara.children.shift();
      // Also trim leading soft break if [!TYPE] was followed by a hard/soft break node
      if (firstPara.children[0]?.type === 'break') {
        firstPara.children.shift();
      }
      if (firstPara.children.length === 0) {
        child.children.shift();
      }
    }

    const title = isEn ? meta.en : meta.zh;
    const headerNode = {
      type: 'html',
      value: `<div class="erbium-alert-title">${meta.icon}<span>${title}</span></div>`,
    };

    const bodyNode = {
      type: 'blockquote',
      data: {
        hName: 'div',
        hProperties: { className: ['erbium-alert-body'] },
      },
      children: child.children,
    };

    child.data = {
      ...(child.data || {}),
      hName: 'aside',
      hProperties: {
        className: ['erbium-alert', `erbium-alert-${kind}`],
        'data-alert-type': kind.toUpperCase(),
      },
    };
    child.children = [headerNode, bodyNode];
  }
}

export default function remarkGithubAlerts() {
  return (tree, file) => {
    const filePath = String(file?.history?.[0] ?? file?.path ?? '').replace(/\\/g, '/');
    const isEn = filePath.includes('/wiki/en-us/') || filePath.startsWith('wiki/en-us/');
    transformNode(tree, isEn);
  };
}
