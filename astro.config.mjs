// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import wikiImages from './src/lib/wikiImages.mjs';
import embedFragments from './src/lib/embedFragments.mjs';
import remarkEmbeds from './src/lib/remarkEmbeds.mjs';
import remarkGithubAlerts from './src/lib/remarkGithubAlerts.mjs';
import rehypeWikiImages from './src/lib/rehypeWikiImages.mjs';
import rehypeWikiLinks from './src/lib/rehypeWikiLinks.ts';
import rehypeDomainPlaceholder from './src/lib/rehypeDomainPlaceholder.mjs';
import { remarkInlineText, rehypeInlineCopy } from './src/lib/inlineCopy.mjs';

export default defineConfig({
  site: 'https://wiki.er.zct-studio.cn',
  markdown: {
    remarkPlugins: [remarkEmbeds, remarkGithubAlerts, remarkInlineText],
    rehypePlugins: [rehypeWikiLinks, rehypeWikiImages, rehypeInlineCopy, rehypeDomainPlaceholder],
  },
  integrations: [
    wikiImages,
    embedFragments,
    starlight({
      disable404Route: true,
      tableOfContents: { minHeadingLevel: 2, maxHeadingLevel: 4 },
      expressiveCode: {
        defaultProps: {
          frame: 'code',
        },
      },
      title: 'Erbium Wiki',
      description: 'Erbium 官方文档 · Official Documentation for Erbium',
      pagefind: false,
      logo: {
        src: './public/proprietary/erbium_embed.svg',
        alt: 'Erbium',
      },
      favicon: '/proprietary/erbium_embed.svg',
      defaultLocale: 'zh-cn',
      locales: {
        'zh-cn': {
          label: '简体中文',
          lang: 'zh-CN',
        },
        'en-us': {
          label: 'English',
          lang: 'en-US',
        },
      },
      social: [
        {
          icon: 'github',
          label: 'GitHub',
          href: 'https://github.com/ZCT-Studio/erbium-wiki',
        },
      ],
      editLink: {
        baseUrl: 'https://github.com/ZCT-Studio/erbium-wiki/edit/main/',
      },
      customCss: ['./src/styles/erbium-theme.css'],
      head: [
        {
          tag: 'script',
          content: `(() => {
            const m = document.cookie.match(/(?:^|; )erbium_theme=([^;]+)/);
            const c = m ? decodeURIComponent(m[1]) : null;
            if (c === 'dark' || c === 'light') localStorage.setItem('starlight-theme', c);
            else if (c === 'auto') localStorage.removeItem('starlight-theme');
            const stored = localStorage.getItem('starlight-theme');
            const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
            const resolved = stored === 'light' || stored === 'dark' ? stored : prefersLight ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', resolved);
          })();`,
        },
      ],
      components: {
        Header: './src/components/ErbiumHeader.astro',
        Footer: './src/components/StarlightFooter.astro',
        Sidebar: './src/components/ErbiumSidebar.astro',
        PageTitle: './src/components/ErbiumPageTitle.astro',
        FallbackContentNotice: './src/components/ErbiumFallbackNotice.astro',
        TableOfContents: './src/components/ErbiumRightToc.astro',
        MobileTableOfContents: './src/components/EmptyToc.astro',
      },
      routeMiddleware: './src/routeData.ts',
    }),
  ],
});
