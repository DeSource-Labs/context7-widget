import type { EnvironmentProviders, Signal, Type } from '@angular/core';
import { ElementRef } from '@angular/core';
import {
  Context7Widget,
  Context7WidgetService,
  Context7WidgetTrigger,
  provideContext7Widget,
  type Context7AngularCustomTrigger,
  type Context7MessageStyle,
  type Context7WidgetAnswerCompleteEventDetail,
  type Context7WidgetAngularOptions,
  type Context7WidgetHandle,
  type Context7WidgetMountOptions,
  type Context7WidgetSendResult
} from '@src/public-api';

declare function expectType<T>(value: T): void;

expectType<Type<Context7WidgetTrigger>>(Context7WidgetTrigger);
expectType<EnvironmentProviders>(
  provideContext7Widget({
    launcherLabel: 'Ask docs',
    preset: 'glass',
    theme: 'auto'
  })
);

const triggerElement = document.createElement('button');
const triggerRef = new ElementRef(triggerElement);
const triggers: Context7AngularCustomTrigger[] = [true, 'docs-trigger', triggerElement, triggerRef];
const messageStyle: Context7MessageStyle = 'bubbles';
const options: Context7WidgetAngularOptions = {
  customTrigger: triggers[0],
  expandable: true,
  headerIcon: false,
  library: '/owner/repo',
  messageStyle,
  open: true,
  position: 'inline',
  suggestions: ['How do I install this library?']
};
expectType<Context7WidgetMountOptions>({ ...options, library: options.library });

declare const widget: Context7Widget;
declare const service: Context7WidgetService;
expectType<Context7WidgetHandle>(widget);
expectType<Signal<boolean>>(widget.isOpen);
expectType<Signal<boolean>>(widget.busy);
expectType<Signal<boolean>>(service.isOpen);
expectType<Promise<Context7WidgetSendResult>>(widget.send('Question'));
widget.answerComplete.subscribe((detail: Context7WidgetAnswerCompleteEventDetail) => detail.answer);

// @ts-expect-error component state signals are readonly public views
widget.isOpen.set(true);
// @ts-expect-error controlled open state is not an application default
provideContext7Widget({ open: true });
