import { documentation, type SitePage } from '#shared/seo';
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

interface Guide extends SitePage {
  icon: string;
  group: 'Getting started' | 'Guides' | 'Customization';
  steps?: GuideStep[];
}

export const guides: Guide[] = [
  {
    ...documentation.installation,
    icon: 'box',
    group: 'Getting started'
  },
  {
    ...documentation.context7,
    icon: 'book',
    group: 'Getting started',
    steps: [
      {
        title: 'Claim the library',
        body: 'Find your project on Context7 and verify ownership. Indexing a library alone does not enable chat.',
        link: { href: 'https://context7.com/docs/howto/chat-widget', text: 'Context7 widget setup' }
      },
      {
        title: 'Enable chat',
        body: 'In your library’s Admin panel, open Chat and enable the widget. Add your production and preview domains to Allowed domains, then save.'
      },
      {
        title: 'Set the library ID',
        body: 'Copy the library ID from Context7. Replace /owner/repo in your installation code with that ID.',
        source: '/owner/repo',
        label: 'Library ID'
      },
      {
        title: 'Why is my domain not authorized?',
        body: 'Check the hostname of the page that opened chat. Allowing example.com does not cover docs.example.com. Add the exact hostname in Chat, save and check that the widget uses the same library ID.'
      }
    ]
  },
  {
    ...documentation.upgrade,
    icon: 'reset',
    group: 'Getting started',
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
    ...documentation.triggers,
    icon: 'cursor',
    group: 'Guides',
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
    ...documentation.lazy,
    icon: 'layers',
    group: 'Guides',
    steps: [
      { title: 'Load on first interaction' },
      {
        title: 'Keep the conversation',
        body: 'Keep the widget mounted after closing it so drafts and past messages survive. Check that the next click opens chat without downloading the widget again.'
      }
    ]
  },
  {
    ...documentation.assistant,
    icon: 'terminal',
    group: 'Guides',
    steps: [
      {
        title: 'Connect Context7',
        body: 'Choose your assistant in the Context7 setup guide and follow its instructions to connect the Context7 MCP server.',
        link: { href: 'https://context7.com/docs/overview', text: 'Context7 setup' }
      },
      {
        title: 'Try a prompt',
        body: 'Give your assistant the documentation source and your own library ID. Replace /owner/repo below with the library your visitors will ask about.',
        source: `Use Context7 to read /desource-labs/context7-widget.
Install the Nuxt module and use my existing #help button.
Set the widget library to /owner/repo.`,
        label: 'Example prompt'
      }
    ]
  },
  {
    ...documentation.presets,
    icon: 'contrast',
    group: 'Customization',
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
    ...documentation.css,
    icon: 'code',
    group: 'Customization',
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
    ...documentation.parts,
    icon: 'panes',
    group: 'Customization',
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
