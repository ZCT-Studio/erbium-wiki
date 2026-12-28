import fs from 'node:fs';
import path from 'node:path';
import { entryToPrimaryDocId } from './wikiRoutes';

type Node = {
  tagName?: string;
  properties?: { href?: unknown };
  children?: Node[];
};

export default function rehypeWikiLinks() {
  const root = path.resolve('wiki');
  return (tree: Node, file: { path?: string }) => {
    if (!file.path) return;
    const source = path.resolve(file.path);
    if (!source.startsWith(root + path.sep)) return;

    function visit(node: Node) {
      const href = node.properties?.href;
      if (node.tagName === 'a' && typeof href === 'string' && !/^(?:[a-z][\w+.-]*:|\/)/i.test(href)) {
        const raw = href.split(/[?#]/, 1)[0];
        let target: string;
        try {
          target = path.resolve(path.dirname(source), decodeURIComponent(raw));
        } catch {
          return;
        }
        if (target.startsWith(root + path.sep) && /\.mdx?$/i.test(target) && fs.existsSync(target)) {
          const id = entryToPrimaryDocId(path.relative(root, target).split(path.sep).join('/'));
          node.properties!.href = '/' + id + '/' + href.slice(raw.length);
        }
      }
      node.children?.forEach(visit);
    }
    visit(tree);
  };
}
