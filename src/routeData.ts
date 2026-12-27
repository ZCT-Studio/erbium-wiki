import { defineRouteMiddleware } from '@astrojs/starlight/route-data';
import { buildLocaleSidebar } from './lib/wikiNav';

export const onRequest = defineRouteMiddleware(async (context) => {
  const { starlightRoute } = context.locals;
  starlightRoute.sidebar = await buildLocaleSidebar(
    starlightRoute.locale,
    context.url.pathname,
  );

  // Inject Erbium soft-pink Open Graph & Twitter preview card metadata for Telegram / Discord / Social apps
  const { id, entry, head } = starlightRoute;
  if (id && id !== '404' && entry) {
    const cleanId = id.replace(/^\/+|\/+$/g, '');
    const title = (entry.data.title ?? 'Erbium Wiki').trim();
    const description = (entry.data.description ?? '').trim();
    const ogImage = `https://wiki.er.zct-studio.cn/og/${cleanId}.png`;

    const upsertMeta = (attrKey: 'name' | 'property', attrVal: string, content: string) => {
      if (!content) return;
      const existing = head.find((tag) => tag.tag === 'meta' && tag.attrs?.[attrKey] === attrVal);
      if (existing && existing.attrs) {
        existing.attrs.content = content;
      } else {
        head.push({ tag: 'meta', attrs: { [attrKey]: attrVal, content } });
      }
    };

    upsertMeta('name', 'theme-color', '#f8edf3');
    upsertMeta('property', 'og:type', 'article');
    upsertMeta('property', 'og:site_name', 'Erbium Wiki');
    upsertMeta('property', 'og:title', title);
    if (description) upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:image', ogImage);
    upsertMeta('property', 'og:image:width', '1200');
    upsertMeta('property', 'og:image:height', '630');
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', title);
    if (description) upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', ogImage);
  }
});
