import { siteInfo } from '#shared/seo';

export function discoveryFile(type: string, render: (site: ReturnType<typeof siteInfo>) => string) {
  return defineEventHandler((event) => {
    setResponseHeaders(event, {
      'Content-Type': `${type}; charset=utf-8`,
      'Cache-Control': 'public, max-age=3600'
    });
    return render(siteInfo(useRuntimeConfig(event).public));
  });
}
