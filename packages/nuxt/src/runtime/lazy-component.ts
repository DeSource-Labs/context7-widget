import { createLazyContext7Widget } from '@desource/context7-widget-vue/lazy';

const widget: ReturnType<typeof createLazyContext7Widget> = createLazyContext7Widget(() =>
  import('./styled-component.js').then((module) => module.default)
);

export default widget;
