import { defaultSiteUrl, documentation, home, playground, repository, siteName } from '#shared/seo';

const source = 'https://raw.githubusercontent.com/DeSource-Labs/context7-widget/main';
const packages = ['core', 'react', 'vue', 'nuxt', 'svelte', 'angular'];

export default discoveryFile(
  'text/plain',
  ({ origin }) => `# ${siteName}

> ${home.lead}

DeSource Labs maintains the independent MIT-licensed interface. Context7 searches the library’s documentation and generates answers. The browser sends the library ID and current conversation directly to Context7.

For a website, claim your library on Context7, enable chat and allow your domain. Replace \`/owner/repo\` with your library ID. For an existing Context7 script, change only the script URL.

\`\`\`html
<script async src="${defaultSiteUrl}/widget.js" data-library="/owner/repo"></script>
\`\`\`

## Guides

- [${siteName}](${origin}/)
- [Compare the official and DeSource widgets](${origin}/#comparison)
- [Library requirements, chat data flow and other questions](${origin}/#questions)
- [${playground.title}](${origin}${playground.path}) — ${playground.lead}
${Object.values(documentation)
  .map(({ path, title, lead }) => `- [${title}](${origin}${path}) — ${lead}`)
  .join('\n')}

## Packages

${packages
  .map((name) => {
    const suffix = name === 'core' ? '' : '-' + name;
    return `- [@desource/context7-widget${suffix}](${source}/packages/${name}/README.md)`;
  })
  .join('\n')}

## Reference

- [Integration examples and chat data flow](${source}/docs/INTEGRATION.md)
- [Public options and events](${source}/README.md)
- [Benchmark results and methodology](${source}/COMPARISON.md)
- [Source code and issues](${repository})
- [Widget documentation on Context7](https://context7.com/desource-labs/context7-widget)
- [Context7 domain and chat settings](https://context7.com/docs/howto/chat-widget)
`
);
