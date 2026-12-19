import { createContext7Widget } from '@src/index';
import { testContext7WidgetContract, type Context7WidgetContractAdapter } from '@common/tests/unit/context7-widget';

const adapter: Context7WidgetContractAdapter = {
  suiteName: 'core custom element',
  mount(props) {
    const widget = createContext7Widget(props);
    document.body.append(widget);

    const view = widget.shadowRoot;
    if (!view) throw new Error('Expected the core widget to create a shadow root.');

    return {
      controller: widget,
      flush: async () => undefined,
      unmount: () => widget.remove(),
      view
    };
  }
};

testContext7WidgetContract(adapter);
