---
'@desource/context7-widget': minor
'@desource/context7-widget-angular': minor
'@desource/context7-widget-nuxt': minor
'@desource/context7-widget-react': minor
'@desource/context7-widget-svelte': minor
'@desource/context7-widget-vue': minor
---

Embed chat with `position="inline"`, add your own `headerIcon`, offer editable `suggestions`, and enable desktop expansion with `expandable`. All six presets apply the accent color to the panel and built-in triggers.

Replies now use the full conversation width by default. Set `messageStyle` to `bubbles` for boxed replies. Code blocks support filename labels and separate copy controls. Pass an empty `initialMessage` to hide the greeting.

The composer uses icons for sending and stopping. Replace `labels.send` and `labels.stop` with `labels.sendQuestion` and `labels.stopResponse` for accessible names. Use `labels.expand` and `labels.restore` for the new controls. Update the widget stylesheet with the component so all icons appear.
