export default discoveryFile('text/plain', ({ origin, indexable }) =>
  indexable ? `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n` : 'User-agent: *\nDisallow: /\n'
);
