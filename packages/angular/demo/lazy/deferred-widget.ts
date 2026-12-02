import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { Context7Widget } from '@desource/context7-widget-angular';

@Component({
  imports: [Context7Widget],
  selector: 'demo-deferred-widget',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: `
    @import '@desource/context7-widget-angular/styles.css';
  `,
  template: `
    <context7-widget
      library="/desource-labs/context7-widget"
      customTrigger="#docs-help"
      [defaultOpen]="true"
      title="Lazy Docs"
    />
  `
})
export class DeferredWidget {}
