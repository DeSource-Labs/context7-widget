import { provideZonelessChangeDetection } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { LazyApp } from './lazy-app';

void bootstrapApplication(LazyApp, {
  providers: [provideZonelessChangeDetection()]
});
