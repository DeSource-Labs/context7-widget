import { afterEach, describe, expect, it, vi } from 'vitest';
import { findCurrentWidgetScript, mountContext7WidgetFromScript } from '@src/loader';

describe('script loader', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    vi.restoreAllMocks();
  });

  it('mounts a widget from script data attributes and keeps welcome-message compatibility', () => {
    const script = document.createElement('script');
    script.setAttribute('data-library', '/vercel/next.js');
    script.setAttribute('data-color', '#111827');
    script.setAttribute('data-position', 'center');
    script.setAttribute('data-welcome-message', 'Legacy welcome');
    script.setAttribute('data-widget-id', 'docs');
    document.body.append(script);

    const widget = mountContext7WidgetFromScript(script);

    expect(widget?.tagName).toBe('CONTEXT7-WIDGET');
    expect(widget?.getAttribute('library')).toBe('/vercel/next.js');
    expect(widget?.getAttribute('color')).toBe('#111827');
    expect(widget?.getAttribute('position')).toBe('center');
    expect(widget?.getAttribute('initial-message')).toBe('Legacy welcome');
    expect(widget?.hasAttribute('data-welcome-message')).toBe(false);
    expect(script.dataset.c7Mounted).toBe('true');
  });

  it('places inline chat next to its script and updates suggestions without sending', () => {
    const host = document.createElement('main');
    const script = document.createElement('script');
    Object.assign(script.dataset, {
      library: '/owner/docs',
      position: 'inline',
      initialMessage: '',
      headerIcon: '/docs.svg',
      expandable: 'true',
      messageStyle: 'bubbles',
      suggestions: JSON.stringify([' Install? ', 'Install?', '', 1])
    });
    host.append(script);
    document.body.append(host);
    const widget = mountContext7WidgetFromScript(script)!;
    const root = widget.shadowRoot!;
    expect(script.nextElementSibling).toBe(widget);
    expect(widget.isOpen()).toBe(true);
    expect(root.querySelector('.c7-message')).toBeNull();
    expect(root.querySelectorAll('.c7-suggestion')).toHaveLength(1);
    expect(root.querySelector('.c7-suggestion')?.textContent).toBe('Install?');
    expect(root.querySelector('.c7-header-icon')?.getAttribute('src')).toBe('/docs.svg');
    widget.setAttribute('suggestions', '{bad');
    widget.setAttribute('header-icon', 'false');
    expect(root.querySelector('.c7-header-icon')?.hasAttribute('src')).toBe(false);
    expect(root.querySelector('.c7-suggestion')).toBeNull();
    widget.setAttribute('suggestions', '["Try again"]');
    expect(root.querySelector('.c7-suggestion')?.textContent).toBe('Try again');
    expect(widget.getMessages()).toEqual([]);
  });

  it('keeps every supported script option aligned with custom-element attributes', () => {
    const script = document.createElement('script');
    const dataset = {
      backdrop: 'true',
      closeOnOutsideClick: 'false',
      color: '#111827',
      customTrigger: '#docs-chat',
      defaultOpen: 'true',
      initialMessage: 'Welcome',
      launcherLabel: 'Open docs',
      launcherVariant: 'pill',
      library: '/vercel/next.js',
      linkBaseUrl: 'https://nextjs.org/docs/',
      panelHeight: '36rem',
      panelWidth: '24rem',
      placeholder: 'Ask docs',
      position: 'bottom-left',
      preset: 'glass',
      theme: 'dark',
      title: 'Docs assistant',
      widgetId: 'docs'
    };

    Object.assign(script.dataset, dataset);
    const trigger = document.createElement('button');
    trigger.id = 'docs-chat';
    document.body.append(script, trigger);

    const widget = mountContext7WidgetFromScript(script);

    expect(
      Object.fromEntries(widget?.getAttributeNames().map((name) => [name, widget.getAttribute(name)]) ?? [])
    ).toMatchObject({
      backdrop: 'true',
      'close-on-outside-click': 'false',
      color: '#111827',
      'custom-trigger': '#docs-chat',
      'default-open': 'true',
      'initial-message': 'Welcome',
      'launcher-label': 'Open docs',
      'launcher-variant': 'pill',
      library: '/vercel/next.js',
      'link-base-url': 'https://nextjs.org/docs/',
      'panel-height': '36rem',
      'panel-width': '24rem',
      placeholder: 'Ask docs',
      position: 'bottom-left',
      preset: 'glass',
      theme: 'dark',
      'dialog-title': 'Docs assistant',
      'widget-id': 'docs'
    });
  });

  it.each(['Current welcome', ''])('prefers data-initial-message="%s" over the legacy welcome alias', (message) => {
    const script = document.createElement('script');
    script.setAttribute('data-library', '/vercel/next.js');
    script.setAttribute('data-initial-message', message);
    script.setAttribute('data-welcome-message', 'Legacy welcome');
    document.body.append(script);

    const widget = mountContext7WidgetFromScript(script);

    expect(widget?.getAttribute('initial-message')).toBe(message);
  });

  it('omits the initial message when neither message attribute is present', () => {
    const script = document.createElement('script');
    script.dataset.library = '/owner/repo';
    expect(mountContext7WidgetFromScript(script)?.hasAttribute('initial-message')).toBe(false);
  });

  it.each([
    ['560', '670px', '560px', '670px'],
    ['200', '1300', '320px', '1200px'],
    ['1800px', '50', '1200px', '400px'],
    ['invalid', '', null, null]
  ])('honors upstream data-width=%s and data-height=%s', (width, height, expectedWidth, expectedHeight) => {
    const script = document.createElement('script');
    Object.assign(script.dataset, { library: '/owner/repo', width, height });
    const widget = mountContext7WidgetFromScript(script);

    expect(widget?.getAttribute('panel-width')).toBe(expectedWidth);
    expect(widget?.getAttribute('panel-height')).toBe(expectedHeight);
  });

  it('prefers CSS panel sizes over upstream pixel dimensions', () => {
    const script = document.createElement('script');
    Object.assign(script.dataset, {
      library: '/owner/repo',
      height: '720',
      panelHeight: '60vh',
      panelWidth: '30rem',
      width: '480'
    });
    const widget = mountContext7WidgetFromScript(script);

    expect(widget?.getAttribute('panel-width')).toBe('30rem');
    expect(widget?.getAttribute('panel-height')).toBe('60vh');
  });

  it('does not mount twice from the same script', () => {
    const script = document.createElement('script');
    script.setAttribute('data-library', '/desource-labs/context7-widget');
    document.body.append(script);

    expect(mountContext7WidgetFromScript(script)).toBeTruthy();
    expect(mountContext7WidgetFromScript(script)).toBeNull();
    expect(document.querySelectorAll('context7-widget')).toHaveLength(1);
  });

  it('warns and skips scripts without data-library', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const script = document.createElement('script');

    expect(mountContext7WidgetFromScript(script)).toBeNull();
    expect(warn).toHaveBeenCalledWith('[Context7 Widget] Missing data-library attribute.');
  });

  it('finds the latest script candidate when document.currentScript is unavailable', () => {
    const first = document.createElement('script');
    first.setAttribute('data-library', '/first/repo');
    const second = document.createElement('script');
    second.setAttribute('data-library', '/second/repo');
    document.body.append(first, second);

    expect(findCurrentWidgetScript()).toBe(second);
  });

  it('returns null when the document has no widget script candidate', () => {
    expect(findCurrentWidgetScript()).toBeNull();
  });

  it('prefers the current script when it declares a library', () => {
    const current = document.createElement('script');
    current.dataset.library = '/current/repo';
    document.body.append(current);
    vi.spyOn(document, 'currentScript', 'get').mockReturnValue(current);

    expect(findCurrentWidgetScript()).toBe(current);
  });
});
