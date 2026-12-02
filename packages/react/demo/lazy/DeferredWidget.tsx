import { Context7Widget } from '@desource/context7-widget-react/component';
import '@desource/context7-widget-react/styles.css';

export default function DeferredWidget() {
  return (
    <Context7Widget library="/desource-labs/context7-widget" customTrigger="#docs-help" defaultOpen title="Lazy Docs" />
  );
}
