export const defaultSiteUrl = 'https://context7.desourcelabs.com';
export const repository = 'https://github.com/DeSource-Labs/context7-widget';
export const siteName = 'DeSource Context7 Widget';

export interface SitePage {
  path: string;
  title: string;
  lead: string;
}

export const home = {
  path: '/',
  title: `${siteName} · AI chat for your docs`,
  lead: 'Add AI chat to your docs with the open-source DeSource Context7 Widget. Use your own help button, match your site’s colors and preserve code formatting.'
};

export const playground = {
  path: '/playground',
  title: 'Playground',
  lead: 'Try Context7 Widget presets on desktop and mobile. Choose a theme, customize the launcher and copy the setup code for your framework.'
};

// The same titles and introductions appear in the guides, search previews and llms.txt.
export const documentation = {
  installation: {
    path: '/docs',
    title: 'Installation',
    lead: 'Add DeSource Context7 Widget with a script tag or install the package for TypeScript, React, Vue, Nuxt, Svelte or Angular.'
  },
  context7: {
    path: '/docs/context7',
    title: 'Connect your library',
    lead: 'To let visitors ask questions about your docs, claim your library on Context7, enable chat and allow your site’s domain.'
  },
  upgrade: {
    path: '/docs/upgrade',
    title: 'Replace the script',
    lead: 'Switch from the official Context7 widget to DeSource by changing one script URL. Keep your library ID and allowed domains.'
  },
  triggers: {
    path: '/docs/triggers',
    title: 'Custom triggers',
    lead: 'Open Context7 chat from an existing help button. Pass its CSS selector to customTrigger and the widget handles opening and returning focus.'
  },
  lazy: {
    path: '/docs/lazy',
    title: 'Lazy loading',
    lead: 'Use your own help button to load the Context7 Widget and its styles when a visitor first opens chat.'
  },
  assistant: {
    path: '/docs/assistant',
    title: 'Use with a coding assistant',
    lead: 'Connect Context7 to your coding assistant so it can look up library docs as you work. You can do this without installing a chat widget.'
  },
  presets: {
    path: '/docs/presets',
    title: 'Themes and presets',
    lead: 'Choose from six widget presets, set an accent color and switch between light, dark and system themes. You can also embed chat inline.'
  },
  css: {
    path: '/docs/css',
    title: 'CSS variables',
    lead: 'Use CSS custom properties to change the widget’s colors, typography, panel size and corner radius. Scope your overrides to one widget or the whole site.'
  },
  parts: {
    path: '/docs/parts',
    title: 'Shadow parts',
    lead: 'Style individual widget controls with ::part() on the custom element or part attribute selectors in React, Vue, Nuxt, Svelte and Angular.'
  }
};

export const publicPages = [home, playground, ...Object.values(documentation)];

export function siteInfo(config: { siteUrl: string; siteIndexable: boolean | string }) {
  const url = new URL(config.siteUrl);
  if (
    !['https:', 'http:'].includes(url.protocol) ||
    url.username ||
    url.password ||
    url.pathname !== '/' ||
    url.search ||
    url.hash
  ) {
    throw new Error('NUXT_PUBLIC_SITE_URL must be an HTTP(S) origin without a path, credentials, query or fragment.');
  }
  return { origin: url.origin, indexable: String(config.siteIndexable) !== 'false' };
}
