<template>
  <dl v-if="kind === 'variables'" class="reference">
    <div v-for="group in tokenGroups" :key="group.title">
      <dt>{{ group.title }}</dt>
      <dd>
        {{ group.copy }}
        <ul>
          <li v-for="token in group.tokens" :key="token">
            <code>{{ token }}</code>
          </li>
        </ul>
      </dd>
    </div>
  </dl>
  <dl v-else-if="kind === 'parts'" class="reference parts">
    <div v-for="part in shadowParts" :key="part.name">
      <dt>
        <code>{{ part.name }}</code>
      </dt>
      <dd>{{ part.copy }}</dd>
    </div>
  </dl>
  <template v-else>
    <CodeBlock v-for="recipe in recipes" :key="recipe.label" :source="recipe.source" :label="recipe.label" numbered />
  </template>
</template>

<script setup lang="ts">
defineProps<{ kind: 'variables' | 'parts' | 'recipes' }>();

const tokenGroups = [
  {
    copy: 'Accent color, font family, secondary text, and keyboard focus ring.',
    title: 'Brand and type',
    tokens: ['--c7-accent', '--c7-accent-contrast', '--c7-font-family', '--c7-muted-color', '--c7-focus-ring']
  },
  {
    copy: 'Panel background, size, borders, corners, shadow, spacing, and stacking order.',
    title: 'Panel',
    tokens: [
      '--c7-panel-background',
      '--c7-panel-backdrop-filter',
      '--c7-panel-color',
      '--c7-panel-width',
      '--c7-panel-height',
      '--c7-panel-radius',
      '--c7-panel-shadow',
      '--c7-border-color',
      '--c7-spacing',
      '--c7-z-index'
    ]
  },
  {
    copy: 'The built-in fixed launcher button. Ignored when a custom trigger replaces it.',
    title: 'Launcher',
    tokens: [
      '--c7-launcher-background',
      '--c7-launcher-color',
      '--c7-launcher-gap',
      '--c7-launcher-radius',
      '--c7-launcher-shadow',
      '--c7-launcher-size'
    ]
  },
  {
    copy: 'The overlay behind a centered dialog or any widget with its backdrop enabled.',
    title: 'Backdrop',
    tokens: ['--c7-backdrop', '--c7-backdrop-filter']
  },
  {
    copy: 'Background colors for the top and bottom of the panel.',
    title: 'Header and footer',
    tokens: ['--c7-header-background', '--c7-footer-background', '--c7-title-font-size']
  },
  {
    copy: 'Assistant replies, questions and error messages.',
    title: 'Messages',
    tokens: [
      '--c7-message-assistant-background',
      '--c7-message-assistant-color',
      '--c7-message-user-background',
      '--c7-message-user-color',
      '--c7-message-radius',
      '--c7-message-font-size',
      '--c7-error-background',
      '--c7-error-color'
    ]
  },
  {
    copy: 'Backgrounds and type size for fenced code examples.',
    title: 'Code blocks',
    tokens: ['--c7-code-background', '--c7-code-header-background', '--c7-code-font-size']
  },
  {
    copy: 'Background, border, text color and corner radius of the composer.',
    title: 'Controls',
    tokens: ['--c7-control-background', '--c7-control-border', '--c7-control-color', '--c7-composer-radius']
  },
  {
    copy: 'Applies to managed triggers rendered by a native framework package after its stylesheet is imported.',
    title: 'Framework managed trigger',
    tokens: [
      '--c7-trigger-background',
      '--c7-trigger-border',
      '--c7-trigger-color',
      '--c7-trigger-focus',
      '--c7-trigger-radius',
      '--c7-trigger-shadow'
    ]
  }
];

const shadowParts = [
  { copy: 'Backdrop overlay behind the panel.', name: 'backdrop' },
  { copy: 'Main dialog/popover surface.', name: 'panel' },
  { copy: 'Header bar containing title and close button.', name: 'header' },
  { copy: 'Optional product logo.', name: 'header-icon' },
  { copy: 'Expand and restore control.', name: 'expand-button' },
  { copy: 'Widget title text.', name: 'title' },
  { copy: 'Close icon button.', name: 'close-button' },
  { copy: 'Scrollable message list.', name: 'messages' },
  { copy: 'Any message.', name: 'message' },
  { copy: 'Assistant reply.', name: 'assistant-message' },
  { copy: 'User message bubble.', name: 'user-message' },
  { copy: 'Error message bubble.', name: 'error-message' },
  { copy: 'Typing indicator bubble.', name: 'typing' },
  { copy: 'Backend tool-call container.', name: 'tool-call' },
  { copy: 'Button that expands tool results.', name: 'tool-toggle' },
  { copy: 'Copy a complete answer.', name: 'answer-copy' },
  { copy: 'Fenced code and its toolbar.', name: 'code-card' },
  { copy: 'Filename or language and copy control.', name: 'code-header' },
  { copy: 'Copy the code alone.', name: 'code-copy' },
  { copy: 'Markdown code block inside answers.', name: 'code-block' },
  { copy: 'Composer form area.', name: 'composer' },
  { copy: 'Question input.', name: 'input' },
  { copy: 'Send or stop control.', name: 'send-button' },
  { copy: 'Powered-by footer container.', name: 'footer' },
  { copy: 'Always-visible Context7 and DeSource Labs attribution.', name: 'powered-by' },
  { copy: 'Built-in floating launcher.', name: 'launcher' }
];

const brandTokenSnippet = `context7-widget[widget-id="docs"] {
  --c7-accent: #7cffb2;
  --c7-accent-contrast: #07120c;
  --c7-font-family: Inter, ui-sans-serif, system-ui, sans-serif;
  --c7-panel-background: #101513;
  --c7-panel-color: #f7f2e8;
  --c7-border-color: rgba(247, 242, 232, 0.18);
  --c7-muted-color: rgba(247, 242, 232, 0.66);
}`;

const darkThemeSnippet = `context7-widget[widget-id="docs"][theme="dark"] {
  --c7-panel-background: #070b09;
  --c7-header-background: #0c120f;
  --c7-footer-background: #0c120f;
  --c7-control-background: #101513;
  --c7-control-border: rgba(247, 242, 232, 0.18);
  --c7-control-color: #f7f2e8;
}

@media (prefers-color-scheme: dark) {
  context7-widget[widget-id="docs"][theme="auto"] {
    --c7-panel-background: #070b09;
    --c7-header-background: #0c120f;
    --c7-footer-background: #0c120f;
    --c7-control-background: #101513;
    --c7-control-border: rgba(247, 242, 232, 0.18);
    --c7-control-color: #f7f2e8;
  }
}`;

const densePanelSnippet = `context7-widget[widget-id="dashboard-docs"] {
  --c7-panel-width: min(420px, calc(100vw - 24px));
  --c7-panel-height: min(540px, calc(100vh - 96px));
  --c7-panel-radius: 8px;
  --c7-message-radius: 8px;
  --c7-spacing: 12px;
  --c7-launcher-size: 46px;
}`;

const partOverrideSnippet = `context7-widget::part(panel) {
  border-width: 1px;
}

context7-widget::part(title) {
  font-size: 0.875rem;
  letter-spacing: 0;
}

context7-widget::part(send-button) {
  min-width: 5rem;
  text-transform: uppercase;
}

context7-widget::part(code-block) {
  border: 1px solid rgba(255, 255, 255, 0.12);
}`;

const frameworkTriggerSnippet = `/* Import the Vue, React, Svelte, or Angular package stylesheet first. */
.context7-widget-trigger {
  --c7-trigger-background: #111827;
  --c7-trigger-color: #f8fafc;
  --c7-trigger-radius: 8px;
  --c7-trigger-shadow: none;
}`;

const centerDialogSnippet = `context7-widget[position="center"] {
  --c7-backdrop: rgba(2, 6, 23, 0.68);
  --c7-backdrop-filter: blur(10px);
  --c7-panel-width: min(720px, calc(100vw - 32px));
  --c7-panel-height: min(680px, calc(100vh - 32px));
  --c7-panel-radius: 12px;
  --c7-panel-shadow: 0 32px 120px rgba(0, 0, 0, 0.36);
}`;

const recipes = [
  { label: 'Brand colors and type', source: brandTokenSnippet },
  { label: 'Scoped dark theme', source: darkThemeSnippet },
  { label: 'Compact panel', source: densePanelSnippet },
  { label: 'Style individual parts', source: partOverrideSnippet },
  { label: 'Framework trigger', source: frameworkTriggerSnippet },
  { label: 'Centered dialog', source: centerDialogSnippet }
];
</script>
<style scoped>
.reference {
  font-size: 15px;
  line-height: 1.6;
}
.reference div {
  padding: 18px 0;
  border-bottom: 1px solid var(--line);
}
.reference dt {
  font-weight: 600;
}
.reference dd {
  margin: 4px 0 0;
  color: var(--mute);
}
.reference ul {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 15px;
  list-style: none;
  padding: 0;
  margin-top: 8px;
}
.reference code {
  font: 13px var(--mono);
  color: var(--mint);
  overflow-wrap: anywhere;
}
.parts div {
  display: grid;
  grid-template-columns: 170px 1fr;
  gap: 10px;
  padding: 12px 0;
}
.parts dd {
  margin: 0;
}
@media (max-width: 620px) {
  .parts div {
    grid-template-columns: 1fr;
    gap: 4px;
  }
}
</style>
