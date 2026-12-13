---
'@desource/context7-widget': patch
'@desource/context7-widget-angular': patch
'@desource/context7-widget-nuxt': patch
'@desource/context7-widget-react': patch
'@desource/context7-widget-svelte': patch
'@desource/context7-widget-vue': patch
---

Keep corner panels on screen and preserve line breaks in submitted questions across all renderers. The script now honors Context7's `data-width` and `data-height` attributes. The script also preserves inline code on pages without a UTF-8 charset. The custom element returns focus to its launcher after Escape.

Reduce bundle size by sharing the script and element attribute map, simplifying event handlers and minifying private member names in the hosted script. All packages share a smaller stylesheet and inline logo.
