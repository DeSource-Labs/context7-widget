import { home, repository, siteInfo, siteName, type SitePage } from '#shared/seo';

const publisher = { '@type': 'Organization', name: 'DeSource Labs', url: 'https://desourcelabs.com/' };
const imageAlt = 'DeSource Context7 Widget showing how to open AI docs chat from a custom Nuxt button.';

function schema(page: SitePage, origin: string, image: string) {
  const root = origin + '/';
  const url = origin + page.path;
  const site = { '@id': root + '#website' };
  const library = { '@id': root + '#widget' };
  const article = page.path.startsWith('/docs');
  const trail = [{ name: siteName, item: root }];
  if (page.path.startsWith('/docs/')) trail.push({ name: 'Docs', item: origin + '/docs' });
  if (url !== root) trail.push({ name: page.title, item: url });

  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', ...site, url: root, name: siteName, inLanguage: 'en', publisher },
      {
        '@type': 'SoftwareSourceCode',
        ...library,
        name: siteName,
        url: root,
        description: home.lead,
        author: publisher,
        programmingLanguage: 'TypeScript',
        codeRepository: repository,
        license: repository + '/blob/main/LICENSE',
        sameAs: 'https://www.npmjs.com/package/@desource/context7-widget'
      },
      {
        '@type': 'WebPage',
        '@id': url + '#webpage',
        url,
        name: page.title,
        description: page.lead,
        inLanguage: 'en',
        isPartOf: site,
        about: library,
        primaryImageOfPage: { '@type': 'ImageObject', url: image, width: 1200, height: 630 },
        mainEntity: article
          ? {
              '@type': 'TechArticle',
              headline: page.title,
              description: page.lead,
              url,
              author: publisher,
              about: library
            }
          : library,
        breadcrumb:
          trail.length > 1
            ? {
                '@type': 'BreadcrumbList',
                itemListElement: trail.map((entry, i) => ({ '@type': 'ListItem', position: i + 1, ...entry }))
              }
            : undefined
      }
    ]
  };
}

export function usePageSeo(source: MaybeRef<SitePage>) {
  const { origin, indexable } = siteInfo(useRuntimeConfig().public);
  const image = origin + '/og.jpg';
  const page = computed(() => unref(source));
  const url = () => origin + page.value.path;
  const title = () => (page.value.path === '/' ? page.value.title : `${page.value.title} · ${siteName}`);
  const description = () => page.value.lead;

  useSeoMeta({
    title,
    description,
    author: publisher.name,
    robots: indexable
      ? 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
      : 'noindex, nofollow',
    ogType: () => (page.value.path.startsWith('/docs') ? 'article' : 'website'),
    ogSiteName: siteName,
    ogLocale: 'en_US',
    ogUrl: url,
    ogTitle: title,
    ogDescription: description,
    ogImage: image,
    ogImageType: 'image/jpeg',
    ogImageWidth: 1200,
    ogImageHeight: 630,
    ogImageAlt: imageAlt,
    twitterCard: 'summary_large_image',
    twitterTitle: title,
    twitterDescription: description,
    twitterImage: image,
    twitterImageAlt: imageAlt
  });

  useHead(() => ({
    link: [{ rel: 'canonical', href: url() }],
    script: [
      {
        key: 'widget-schema',
        type: 'application/ld+json',
        innerHTML: JSON.stringify(schema(page.value, origin, image)).replaceAll('<', String.raw`\u003c`)
      }
    ]
  }));
}
