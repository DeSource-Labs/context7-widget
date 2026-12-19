import { snippetFor, type Stack } from './snippets';

export interface GuideStep {
  title: string;
  body?: string;
  source?: string;
  packageName?: string;
  label?: string;
  link?: { href: string; text: string };
  reference?: 'variables' | 'parts' | 'recipes';
}

interface Guide {
  path: string;
  title: string;
  icon: string;
  group: 'Getting started' | 'Guides' | 'Customization';
  lead: string;
  steps?: GuideStep[];
}

export const guides: Guide[] = [
  {
    path: '/docs',
    title: 'Installation',
    icon: 'box',
    group: 'Getting started',
    lead: 'Add the DeSource Context7 Widget to your site with a script tag or a package for your framework.'
  },
  {
    path: '/docs/context7',
    title: 'Connect your library',
    icon: 'book',
    group: 'Getting started',
    lead: 'Let visitors ask questions about a library you own.',
    steps: [
      {
        title: 'Claim the library',
        body: 'Find your project on Context7 and verify ownership. Indexing a library alone does not enable chat.',
        link: { href: 'https://context7.com/docs/howto/chat-widget', text: 'Context7 widget setup' }
      },
      {
        title: 'Enable chat',
        body: 'Open your library settings, enable the chat widget and add your site to Allowed domains. Include any preview domains you plan to test.'
      },
      {
        title: 'Set the library ID',
        body: 'Copy the library ID from Context7. Replace /owner/repo in your installation code with that ID.',
        source: '/owner/repo',
        label: 'Library ID'
      }
    ]
  },
  {
    path: '/docs/upgrade',
    title: 'Replace the script',
    icon: 'reset',
    group: 'Getting started',
    lead: 'Keep the library ID and the domains you already allow on Context7.',
    steps: [
      {
        title: 'Replace the script URL',
        body: 'In your existing script tag, replace https://context7.com/widget.js with the DeSource URL. Keep your other supported data attributes.',
        source:
          '<script async\n  src="https://context7.desourcelabs.com/widget.js"\n  data-library="/owner/repo"\n></script>',
        label: 'index.html'
      },
      {
        title: 'Check the page',
        body: 'Load your site on an allowed domain. Open chat and ask for a code example to check the formatting and copy buttons.'
      }
    ]
  },
  {
    path: '/docs/triggers',
    title: 'Custom triggers',
    icon: 'cursor',
    group: 'Guides',
    lead: 'Open the widget from a button that already belongs to your site.',
    steps: [
      {
        title: 'Choose the button',
        body: 'Give the button an ID and pass its selector to the widget. Replace /owner/repo with your Context7 library ID.',
        source: `<template>
  <button id="help" type="button">Ask AI</button>
  <Context7Widget library="/owner/repo" custom-trigger="#help" />
</template>`,
        label: 'app.vue',
        link: {
          href: 'https://github.com/DeSource-Labs/context7-widget/blob/main/docs/INTEGRATION.md#custom-trigger',
          text: 'Script tag example'
        }
      },
      {
        title: 'Test the trigger',
        body: 'Focus the button and press Enter to open chat. Press Escape to close it and return focus to the button.'
      }
    ]
  },
  {
    path: '/docs/lazy',
    title: 'Lazy loading',
    icon: 'layers',
    group: 'Guides',
    lead: 'Show the help button immediately. Download the chat panel and its styles when someone first opens it.',
    steps: [
      { title: 'Load on first interaction' },
      {
        title: 'Keep the conversation',
        body: 'Keep the widget mounted after closing it so drafts and past messages survive. Check that the next click opens chat without downloading the widget again.'
      }
    ]
  },
  {
    path: '/docs/assistant',
    title: 'Use with a coding assistant',
    icon: 'terminal',
    group: 'Guides',
    lead: 'Use the same library documentation in your coding assistant.',
    steps: [
      {
        title: 'Connect Context7',
        body: 'Follow the setup guide for your coding assistant. You can use Context7 in your editor without installing the widget on a website.',
        link: { href: 'https://context7.com/docs/overview', text: 'Context7 setup' }
      },
      {
        title: 'Try a prompt',
        body: 'Describe the task, name the library and ask your assistant to check the documentation.',
        source: `Use Context7 to check the DeSource Context7 Widget docs.
Add its Nuxt module and wire it to my existing help button.
Use the library ID /owner/repo and match my site’s colors.`,
        label: 'Example prompt'
      }
    ]
  },
  {
    path: '/docs/presets',
    title: 'Themes and presets',
    icon: 'contrast',
    group: 'Customization',
    lead: 'Choose a starting point for the panel, messages and controls.',
    steps: [
      {
        title: 'Pick a preset',
        body: 'Try default, minimal, glass, neo, terminal or brutalist in the playground. Your accent colors the panel, controls, launcher and framework button. External buttons keep their own styles.'
      },
      {
        title: 'Choose a theme',
        body: 'Choose light, dark or auto. The auto setting follows the system appearance.',
        source: '<Context7Widget library="/owner/repo" preset="glass" theme="auto" color="#047857" />',
        label: 'Vue / Nuxt'
      },
      {
        title: 'Embed chat in your docs',
        body: 'Inline chat opens in the page without taking focus. Set headerIcon to your logo URL or omit it. On desktop, expandable adds a larger view. Selecting a suggestion fills the input so the reader can edit it before sending.',
        source: `<Context7Widget
  library="/owner/repo"
  position="inline"
  header-icon="/logo.svg"
  expandable
  :suggestions="['How do I install it?', 'Can I customize the theme?']"
/>`,
        label: 'Vue / Nuxt'
      }
    ]
  },
  {
    path: '/docs/css',
    title: 'CSS variables',
    icon: 'code',
    group: 'Customization',
    lead: 'Match the panel to your site with CSS custom properties.',
    steps: [
      {
        title: 'Style the widget',
        body: 'Use context7-widget for the custom element or .context7-widget for native framework markup. Add a widget ID selector to style one instance.',
        source: `context7-widget, .context7-widget {
  --c7-accent: #7cffb2;
  --c7-accent-contrast: #07120c;
  --c7-panel-radius: 12px;
  --c7-font-family: inherit;
}`,
        label: 'theme.css'
      },
      { title: 'Available variables', reference: 'variables' },
      {
        title: 'CSS recipes',
        reference: 'recipes',
        body: 'Replace the widget IDs in these examples with your own. Test the contrast in light and dark themes.'
      }
    ]
  },
  {
    path: '/docs/parts',
    title: 'Shadow parts',
    icon: 'panes',
    group: 'Customization',
    lead: 'Style individual elements with public selectors that stay stable across updates.',
    steps: [
      {
        title: 'Custom element',
        body: 'Target a public shadow part on the core custom element.',
        source: `context7-widget::part(send-button) {
  border-radius: 50%;
}

context7-widget::part(code-block) {
  border: 1px solid rgb(255 255 255 / 12%);
}`,
        label: 'theme.css'
      },
      {
        title: 'Native markup',
        body: 'For the native framework packages, use a part attribute selector in a global stylesheet. Avoid internal .c7-* classes, which can change between releases.',
        source: `.context7-widget [part~="send-button"] {
  border-radius: 50%;
}`,
        label: 'theme.css'
      },
      { title: 'Available parts', reference: 'parts' }
    ]
  }
];

const setupTitles: Partial<Record<Stack, string>> = { Nuxt: 'Register the module', Script: 'Add the script' };

export function installationSteps(stack: Stack): GuideStep[] {
  const sample = snippetFor(stack, { theme: '', color: '' });
  const steps: GuideStep[] = [];
  if (sample.packageName) steps.push({ title: 'Install the package', packageName: sample.packageName });
  const nuxt = stack === 'Nuxt';
  const libraryHint = 'Replace /owner/repo with your Context7 library ID.';
  steps.push({
    title: setupTitles[stack] ?? 'Add the widget',
    body: nuxt ? 'Add the module to your Nuxt configuration.' : sample.caption + ' ' + libraryHint,
    source: sample.code,
    label: sample.file
  });
  if (sample.extra) {
    steps.push({
      title: nuxt ? 'Mount the widget' : 'Import the stylesheet',
      body: nuxt ? 'Place the widget alongside NuxtPage in app.vue. ' + libraryHint : undefined,
      source: sample.extra.code,
      label: sample.extra.file
    });
  }
  steps.push({
    title: 'Try the chat',
    body: 'Open your site on an allowed domain and ask a question about your library.'
  });
  return steps;
}
