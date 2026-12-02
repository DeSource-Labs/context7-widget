// @vitest-environment node
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { describe, expect, it, vi } from 'vitest';
import { createLazyContext7Widget } from '@src/lazy';
import { getVueContext7Widget } from '@src/runtime';

describe('Vue lazy entrypoint', () => {
  it('bundles without importing the renderer or programmatic composable', async () => {
    const result = await build({
      bundle: true,
      entryPoints: [fileURLToPath(new URL('../../src/lazy.ts', import.meta.url))],
      external: ['@desource/context7-widget/kit', 'vue'],
      format: 'esm',
      logLevel: 'silent',
      platform: 'browser',
      write: false
    });
    const code = result.outputFiles?.[0]?.text;
    expect(code).toContain('createLazyContext7Widget');
    expect(code).not.toContain('createContext7ConversationEngine');
    expect(code).not.toContain('useContext7Widget');
    expect(code).not.toContain('styles.css');
  });

  it('renders an SSR placeholder without loading or registering the renderer', async () => {
    const loader = vi.fn();
    const Widget = createLazyContext7Widget(loader);
    const app = createSSRApp({
      render: () => h(Widget, { defaultOpen: true, library: '/owner/repo', widgetId: 'ssr-docs' })
    });
    const html = await renderToString(app);
    expect(html).toContain('data-c7-deferred');
    expect(html).not.toContain('<dialog');
    expect(loader).not.toHaveBeenCalled();
    expect(getVueContext7Widget('ssr-docs')).toBeUndefined();
  });
});
