import { createHash } from 'node:crypto';
import { readFile, readdir, mkdtemp, rm } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { basename, extname, join, resolve, sep } from 'node:path';
import { gzipSync } from 'node:zlib';
import { build } from 'esbuild';
import { extractLoadingSnippets } from '../../demo/modules/lazy-loading-snippets.ts';
import { buildFixture, host, html, library, type Framework, type Mode } from './fixtures.mts';

export const official = await readFile('upstream/context7-widget.latest.js');
export const sha = createHash('sha256').update(official).digest('hex');
export const hosted = await readFile('packages/core/dist/widget.js');
const types: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.txt': 'text/plain'
};

type Files = Record<string, string | Uint8Array>;
async function files(framework: Framework, mode: Mode): Promise<Files> {
  const directory = await mkdtemp(join(tmpdir(), 'context7-comparison-'));
  try {
    await buildFixture(framework, mode, directory);
    const result: Files = {};
    for (const file of await readdir(directory, { recursive: true })) {
      if (types[extname(file)]) result[file.split(sep).join('/')] = await readFile(join(directory, file));
    }
    return result;
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}

export async function sites(framework: Framework | 'html') {
  const base: Files = framework === 'html' ? { 'index.html': html(host) } : await files(framework, 'baseline');
  const embed = (script: Uint8Array) => ({
    ...base,
    'index.html': base['index.html']
      .toString()
      .replace('</body>', `<script async src="/widget.js" data-library="${library}"></script></body>`),
    'widget.js': script
  });
  const clients: Record<string, Files> = { baseline: base, official: embed(official) };

  if (framework === 'html') {
    const guide = await readFile('docs/INTEGRATION.md', 'utf8');
    const recipe = (name: string) =>
      extractLoadingSnippets(guide, '### Load the ' + name + ' on the first click', ['snippet'])[0].code.replace(
        '/owner/repo',
        library
      );
    const snippet = recipe('script').replace('https://context7.desourcelabs.com/widget.js', '/widget.js');
    clients.script = embed(hosted);
    clients.deferred = { 'index.html': html(host + snippet), 'widget.js': hosted };
    for (const deferred of [false, true]) {
      const contents = deferred
        ? recipe('TypeScript package')
        : `import { mountContext7Widget } from '@desource/context7-widget'; mountContext7Widget({library:'${library}'});`;
      const result = await build({
        stdin: { contents, sourcefile: 'main.ts', loader: 'ts', resolveDir: resolve('packages/core') },
        entryNames: 'main',
        outdir: 'dist',
        splitting: true,
        format: 'esm',
        bundle: true,
        minify: true,
        target: 'es2020',
        write: false
      });
      const entry = result.outputFiles.find((file) => basename(file.path) === 'main.js')!;
      // Inline only the first-click handler, just as in the script-tag recipe.
      const install = deferred
        ? `${snippet.split('<script>')[0]}<script type="module">${entry.text}</script>`
        : '<script type="module" src="/main.js"></script>';
      clients[deferred ? 'typescript-deferred' : 'typescript'] = {
        'index.html': html(host + install),
        ...Object.fromEntries(result.outputFiles.map((file) => [basename(file.path), file.contents]))
      };
    }
  } else {
    clients[framework] = await files(framework, 'eager');
    clients[framework + '-deferred'] = await files(framework, 'deferred');
  }
  return clients;
}

export function serve(files: Files) {
  const assets = new Map(
    Object.entries({ 'robots.txt': 'User-agent: *\nAllow: /', ...files }).map(
      ([path, data]) => ['/' + path, gzipSync(data, { level: 9 })] as const
    )
  );
  return createServer((request, response) => {
    const path = new URL(request.url!, 'http://localhost').pathname;
    const file = path === '/' ? '/index.html' : path;
    const body = assets.get(file);
    if (!body) return response.writeHead(404).end();
    response
      .writeHead(200, {
        'Content-Type': types[extname(file)],
        'Content-Encoding': 'gzip',
        'Content-Length': body.length,
        'Cache-Control': file.endsWith('.html') ? 'no-cache' : 'public, max-age=3600'
      })
      .end(body);
  });
}
