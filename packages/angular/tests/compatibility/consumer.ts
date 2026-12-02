import { Component, inject, signal, type Signal } from '@angular/core';
import {
  CONTEXT7_WIDGET_DEFAULTS,
  Context7Widget,
  Context7WidgetService,
  Context7WidgetTrigger,
  type Context7WidgetAnswerCompleteEventDetail,
  type Context7WidgetAngularOptions,
  type Context7WidgetSendResult
} from '@desource/context7-widget-angular';

@Component({
  selector: 'compatibility-app',
  standalone: true,
  imports: [Context7Widget, Context7WidgetTrigger],
  template: `
    <context7-widget
      [library]="options.library"
      [open]="opened()"
      position="center"
      widgetId="compatibility"
      (openChange)="opened.set($event)"
      (answerComplete)="onAnswer($event)"
    >
      <span context7WidgetTrigger>Projected compatibility trigger</span>
    </context7-widget>
    <p>{{ defaults.theme }}</p>
    <p>{{ service.widgetId() }}:{{ service.isOpen() }}:{{ service.isBusy() }}:{{ service.messages().length }}</p>
    <p>{{ answer() }}</p>
  `
})
export class Consumer {
  readonly defaults = inject(CONTEXT7_WIDGET_DEFAULTS);
  readonly service = inject(Context7WidgetService);
  readonly options: Context7WidgetAngularOptions = { library: '/compatibility/docs', open: false };
  readonly opened = signal(false);
  readonly answer = signal('');
  readonly busy: Signal<boolean> = this.service.isBusy;

  constructor() {
    this.service.select('compatibility');
  }

  onAnswer(detail: Context7WidgetAnswerCompleteEventDetail): void {
    this.answer.set(detail.answer);
  }

  async ask(): Promise<Context7WidgetSendResult | undefined> {
    return await this.service.send('How does compatibility work?');
  }
}
