import { createHash } from 'node:crypto';
import { readFile, readdir, mkdtemp, rm } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, resolve, sep } from 'node:path';
import { gzipSync } from 'node:zlib';
import { build } from 'esbuild';
import { buildFixture, host, html, library, type Framework } from './fixtures.mts';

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
async function files(framework: Framework, withWidget: boolean): Promise<Files> {
  const directory = await mkdtemp(join(tmpdir(), 'context7-comparison-'));
  try {
    await buildFixture(framework, withWidget, directory);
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
  const base: Files = framework === 'html' ? { 'index.html': html(host) } : await files(framework, false);
  const embed = (script: Uint8Array) => ({
    ...base,
    'index.html': base['index.html']
      .toString()
      .replace('</body>', `<script async src="/widget.js" data-library="${library}"></script></body>`),
    'widget.js': script
  });
  const clients: Record<string, Files> = { baseline: base, official: embed(official) };
  if (framework === 'html') {
    const result = await build({
      stdin: {
        contents: `import { mountContext7Widget } from '@desource/context7-widget'; mountContext7Widget({library:'${library}'});`,
        loader: 'ts',
        resolveDir: resolve('packages/core')
      },
      format: 'esm',
      bundle: true,
      minify: true,
      target: 'es2020',
      write: false
    });
    clients.script = embed(hosted);
    const guide = await readFile('docs/INTEGRATION.md', 'utf8');
    const recipe = guide.split('### Load the script on the first click')[1].split('```html')[1].split('```')[0];
    clients.deferred = {
      'index.html': html(
        host +
          recipe.replace('https://context7.desourcelabs.com/widget.js', '/widget.js').replace('/owner/repo', library)
      ),
      'widget.js': hosted
    };
    clients.typescript = {
      'index.html': html(`${host}<script type="module" src="/main.js"></script>`),
      'main.js': result.outputFiles[0].contents
    };
  } else clients[framework] = await files(framework, true);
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
