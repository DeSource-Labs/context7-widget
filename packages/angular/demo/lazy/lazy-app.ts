import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DeferredWidget } from './deferred-widget';

@Component({
  imports: [DeferredWidget],
  selector: 'demo-app',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button id="docs-help" type="button" (click)="activated.set(true)">Ask docs</button>
    @defer (when activated()) {
      <demo-deferred-widget />
    } @loading {
      <p role="status">Loading docs…</p>
    } @error {
      <p role="alert">Docs could not load. <button (click)="reload()">Reload page</button></p>
    }
  `
})
export class LazyApp {
  readonly activated = signal(false);

  reload(): void {
    location.reload();
  }
}
