import type { Context7Theme, Context7WidgetPreset } from '@desource/context7-widget-vue';

export const useDocsChat = () => useState('docs-chat-open', () => false);

type PreviewRequest = {
  title: string;
  theme: Context7Theme;
  preset: Context7WidgetPreset;
  color: string;
  contrast: string;
  question?: string;
};

// Keep the site conversation in one mounted widget. Only the preview's appearance and draft cross routes.
export const useDocsChatPreview = () =>
  useState<{ draft: string; request: PreviewRequest | null }>('docs-chat-preview', () => ({
    draft: '',
    request: null
  }));
