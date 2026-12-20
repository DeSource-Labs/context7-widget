import { beforeEach, describe, expect, it, vi } from 'vitest';
import { resolve } from 'node:path';

const { addComponentMock, addImportsMock, addPluginMock, createResolverMock } = vi.hoisted(() => ({
  addComponentMock: vi.fn(),
  addImportsMock: vi.fn(),
  addPluginMock: vi.fn(),
  createResolverMock: vi.fn(() => ({
    resolve: (...parts: string[]) => parts.join('/'),
    resolvePath: async (entry: string) => entry
  }))
}));

vi.mock('@nuxt/kit', () => ({
  addComponent: addComponentMock,
  addImports: addImportsMock,
  addPlugin: addPluginMock,
  createResolver: createResolverMock,
  defineNuxtModule: (definition: unknown) => definition
}));

import module, { type ModuleOptions } from '../../src/module';

type HookCallback = (context: { references: Array<{ types?: string }> }) => void;

interface NuxtStub {
  hook: ReturnType<typeof vi.fn>;
  options: {
    srcDir: string;
    css: string[];
    runtimeConfig: {
      public: Record<string, unknown>;
    };
  };
}

const defaultOptions = {
  component: true,
  componentName: 'Context7Widget',
  composable: true,
  css: true,
  lazy: false,
  defaults: {}
} satisfies Required<ModuleOptions>;

function createNuxtStub(publicRuntimeConfig: Record<string, unknown> = {}) {
  const hooks: Record<string, HookCallback> = {};
  const nuxt: NuxtStub = {
    hook: vi.fn((name: string, callback: HookCallback) => {
      hooks[name] = callback;
    }),
    options: {
      srcDir: '/demo',
      css: [],
      runtimeConfig: {
        public: publicRuntimeConfig
      }
    }
  };

  return { hooks, nuxt };
}

async function setup(options: ModuleOptions, nuxt: NuxtStub): Promise<void> {
  const typedModule = module as unknown as {
    setup: (moduleOptions: ModuleOptions, nuxtInstance: NuxtStub) => Promise<void>;
  };
  await typedModule.setup(options, nuxt);
}

describe('Nuxt module', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('defers the renderer and stylesheet when lazy loading is enabled', async () => {
    const { nuxt, hooks } = createNuxtStub();
    await setup({ ...defaultOptions, lazy: true }, nuxt);
    expect(addComponentMock).toHaveBeenCalledWith({ filePath: './runtime/lazy-component', name: 'Context7Widget' });
    expect(addImportsMock).toHaveBeenCalledWith({ from: './runtime/styled-composable', name: 'useContext7Widget' });
    expect(nuxt.options.css).toEqual([]);
    const manifest = {
      './runtime/styled-component.js': { prefetch: true, imports: ['shared-widget', 'entry'] },
      'shared-widget': { prefetch: true, css: ['widget.css', 'not-in-manifest.css'] },
      entry: { isEntry: true, prefetch: true, css: ['entry.css'] },
      'unstyled-entry': { src: './runtime/component.ts', prefetch: true },
      'widget.css': { prefetch: true },
      'pages/example.vue': { prefetch: true },
      'entry.css': { prefetch: true }
    };
    (hooks['build:manifest'] as unknown as (value: typeof manifest) => void)(manifest);
    expect(manifest['./runtime/styled-component.js'].prefetch).toBe(false);
    expect(manifest['widget.css'].prefetch).toBe(false);
    expect(manifest['shared-widget'].prefetch).toBe(false);
    expect(manifest.entry.prefetch).toBe(true);
    expect(manifest['unstyled-entry'].prefetch).toBe(false);
    expect(manifest['pages/example.vue'].prefetch).toBe(true);
    expect(manifest['entry.css'].prefetch).toBe(true);
  });

  it('preserves application-owned CSS in lazy mode', async () => {
    const { nuxt } = createNuxtStub();
    await setup({ ...defaultOptions, lazy: true, css: false }, nuxt);
    expect(addComponentMock).toHaveBeenCalledWith({
      filePath: './runtime/lazy-unstyled-component',
      name: 'Context7Widget'
    });
    expect(nuxt.options.css).toEqual([]);
  });

  it('resolves deferred manifest sources against the client Vite root', async () => {
    const { nuxt, hooks } = createNuxtStub();
    nuxt.options.srcDir = '/site/app';
    const runtimeRoot = '/site/node_modules/@desource/context7-widget-nuxt/dist';
    createResolverMock.mockReturnValueOnce({
      resolve: (...parts: string[]) => resolve(runtimeRoot, ...parts),
      resolvePath: async (entry: string) => entry
    });
    await setup({ ...defaultOptions, lazy: true }, nuxt);
    const configResolved = hooks['vite:configResolved'] as unknown as
      ((config: { root?: string }, context: { isClient: boolean }) => void) | undefined;
    configResolved?.({}, { isClient: true });
    configResolved?.({ root: '/site' }, { isClient: true });
    configResolved?.({ root: '/site/server' }, { isClient: false });
    const manifest = {
      styled: {
        src: 'node_modules/@desource/context7-widget-nuxt/dist/runtime/styled-component.js',
        prefetch: true,
        css: ['widget.css']
      },
      unstyled: { src: `${runtimeRoot}/runtime/component.ts`, prefetch: true },
      'widget.css': { prefetch: true },
      'pages/example.vue': { prefetch: true }
    };
    (hooks['build:manifest'] as unknown as (value: typeof manifest) => void)(manifest);
    expect(manifest.styled.prefetch).toBe(false);
    expect(manifest.unstyled.prefetch).toBe(false);
    expect(manifest['widget.css'].prefetch).toBe(false);
    expect(manifest['pages/example.vue'].prefetch).toBe(true);
  });

  it('keeps global styles for manually imported components when auto-registration is disabled', async () => {
    const { nuxt } = createNuxtStub();
    await setup({ ...defaultOptions, lazy: true, component: false }, nuxt);
    expect(addComponentMock).not.toHaveBeenCalled();
    expect(nuxt.options.css).toEqual(['@desource/context7-widget-vue/styles.css']);
    expect(addImportsMock).toHaveBeenCalledWith({ from: './runtime/composable', name: 'useContext7Widget' });
  });

  it('exposes Nuxt 3/4 metadata and zero-configuration defaults', () => {
    const typedModule = module as unknown as {
      defaults: Required<ModuleOptions>;
      meta: { compatibility: { nuxt: string }; configKey: string; name: string };
    };

    expect(typedModule.meta).toEqual({
      compatibility: { nuxt: '>=3.17.0 <5.0.0' },
      configKey: 'context7Widget',
      name: '@desource/context7-widget-nuxt'
    });
    expect(typedModule.defaults).toEqual(defaultOptions);
  });

  it('registers module-local component and composable proxies, stylesheet, and package types', async () => {
    const { hooks, nuxt } = createNuxtStub();

    await setup(defaultOptions, nuxt);

    expect(createResolverMock).toHaveBeenCalledTimes(1);
    expect(addComponentMock).toHaveBeenCalledWith({
      filePath: './runtime/component',
      name: 'Context7Widget'
    });
    expect(addImportsMock).toHaveBeenCalledWith({
      from: './runtime/composable',
      name: 'useContext7Widget'
    });
    expect(nuxt.options.css).toEqual(['@desource/context7-widget-vue/styles.css']);
    expect(addPluginMock).toHaveBeenCalledWith('./runtime/plugin');

    const references: Array<{ types?: string }> = [];
    hooks['prepare:types']?.({ references });
    hooks['prepare:types']?.({ references });
    expect(references).toEqual([{ types: '@desource/context7-widget-nuxt' }]);
  });

  it('provides app defaults through runtime config without overriding explicit runtime values', async () => {
    const publicRuntimeConfig = {
      context7Widget: {
        defaults: {
          labels: { sendQuestion: 'Search' },
          theme: 'dark'
        },
        marker: 'preserved'
      }
    };
    const { nuxt } = createNuxtStub(publicRuntimeConfig);

    await setup(
      {
        ...defaultOptions,
        componentName: 'DocsAssistant',
        defaults: {
          library: '/vercel/nuxt',
          labels: { close: 'Dismiss', sendQuestion: 'Ask' },
          preset: 'glass',
          theme: 'light'
        }
      },
      nuxt
    );

    expect(addComponentMock).toHaveBeenCalledWith(expect.objectContaining({ name: 'DocsAssistant' }));
    expect(publicRuntimeConfig.context7Widget).toEqual({
      defaults: {
        library: '/vercel/nuxt',
        labels: { close: 'Dismiss', sendQuestion: 'Search' },
        preset: 'glass',
        theme: 'dark'
      },
      marker: 'preserved'
    });
    expect(addPluginMock).toHaveBeenCalledWith(expect.stringMatching(/runtime\/plugin$/));
  });

  it.each([{}, { preset: 'glass' as const }])(
    'preserves empty runtime placeholders with module defaults %j',
    async (defaults) => {
      const { nuxt } = createNuxtStub({ context7Widget: { defaults: { library: '' }, marker: 'preserved' } });
      await setup({ ...defaultOptions, defaults }, nuxt);

      expect(addPluginMock).toHaveBeenCalledWith('./runtime/plugin');
      expect(nuxt.options.runtimeConfig.public.context7Widget).toEqual({
        defaults: { library: '', ...defaults },
        marker: 'preserved'
      });
    }
  );

  it('respects feature flags, keeps existing CSS unique, and normalizes an empty component name', async () => {
    const first = createNuxtStub();
    first.nuxt.options.css.push('@desource/context7-widget-vue/styles.css');

    await setup({ ...defaultOptions, componentName: '   ' }, first.nuxt);

    expect(first.nuxt.options.css).toEqual(['@desource/context7-widget-vue/styles.css']);
    expect(addComponentMock).toHaveBeenCalledWith(expect.objectContaining({ name: 'Context7Widget' }));

    vi.clearAllMocks();
    const second = createNuxtStub();
    await setup(
      {
        component: false,
        componentName: 'IgnoredWidget',
        composable: false,
        css: false
      },
      second.nuxt
    );

    expect(addComponentMock).not.toHaveBeenCalled();
    expect(addImportsMock).not.toHaveBeenCalled();
    expect(addPluginMock).toHaveBeenCalledWith('./runtime/plugin');
    expect(second.nuxt.options.css).toEqual([]);
  });

  it('accepts runtime defaults when the existing namespace is otherwise malformed', async () => {
    const publicRuntimeConfig: Record<string, unknown> = { context7Widget: 'invalid' };
    const { nuxt } = createNuxtStub(publicRuntimeConfig);

    await setup({ ...defaultOptions, defaults: { library: '/owner/repo' } }, nuxt);

    expect(publicRuntimeConfig.context7Widget).toEqual({
      defaults: { library: '/owner/repo' }
    });
    expect(addPluginMock).toHaveBeenCalledOnce();
  });
});
