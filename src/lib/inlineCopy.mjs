function inlineText(value) {
  return {
    type: 'inlineText',
    data: { hName: 'span', hProperties: { dataInlineText: 'true' } },
    children: [{ type: 'text', value }],
  };
}

export function remarkInlineText() {
  function visit(node, source) {
    if (!node.children || ['link', 'linkReference'].includes(node.type)) return;
    node.children = node.children.map((child) => {
      if (child.type !== 'inlineCode') {
        visit(child, source);
        return child;
      }
      // Markdown normalizes both delimiter lengths into the same inlineCode node.
      const offset = child.position?.start.offset;
      if (offset === undefined || source.startsWith('``', offset)) return child;
      return inlineText(child.value);
    });
  }
  return (tree, file) => visit(tree, String(file));
}

export function rehypeInlineCopy() {
  function visit(node) {
    if (!node.children || ['pre', 'a', 'button', 'script', 'style'].includes(node.tagName)) return;
    node.children = node.children.map((child) => {
      const code = child.tagName === 'code';
      if (!code && !child.properties?.dataInlineText) {
        visit(child);
        return child;
      }
      return {
        type: 'element',
        tagName: 'span',
        properties: {
          role: 'button',
          tabIndex: 0,
          className: ['erbium-inline-copy'],
          ...(code ? { dataOriginalCode: child.children.map((part) => part.value).join('') } : {}),
        },
        // Edge can move nested code elements to the end of translated paragraphs.
        children: child.children,
      };
    });
  }
  return visit;
}
