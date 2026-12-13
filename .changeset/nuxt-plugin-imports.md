---
'@desource/context7-widget': patch
'@desource/context7-widget-angular': patch
'@desource/context7-widget-nuxt': patch
'@desource/context7-widget-react': patch
'@desource/context7-widget-svelte': patch
'@desource/context7-widget-vue': patch
---

Use Nuxt's generated imports for the widget defaults plugin so pages can keep unused routing and data fetching code out of the initial bundle.
