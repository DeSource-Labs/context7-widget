// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createApp, h, type App } from 'vue';
import LazyStyledWidget from '../../src/runtime/lazy-component';
import LazyUnstyledWidget from '../../src/runtime/lazy-unstyled-component';

const apps: App[] = [];

afterEach(() => {
  for (const app of apps.splice(0)) app.unmount();
  document.body.innerHTML = '';
});

describe('Nuxt deferred component proxies', () => {
  // Trigger and controller lifecycle behavior belongs to the Vue package suite.
  it.each([LazyStyledWidget, LazyUnstyledWidget])(
    'loads the packaged Vue renderer on activation',
    async (component) => {
      const target = document.createElement('button');
      target.id = 'docs';
      const host = document.createElement('div');
      document.body.append(target, host);
      const app = createApp({ render: () => h(component, { library: '/owner/repo', customTrigger: 'docs' }) });
      apps.push(app);
      app.mount(host);

      expect(host.querySelector('dialog')).toBeNull();
      expect(target.getAttribute('aria-expanded')).toBe('false');
      target.click();
      await vi.waitFor(() => expect(host.querySelector('dialog')?.hasAttribute('open')).toBe(true));
      expect(target.getAttribute('aria-expanded')).toBe('true');
    }
  );
});
