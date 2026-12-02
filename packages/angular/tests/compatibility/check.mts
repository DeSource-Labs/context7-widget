import { execFileSync } from 'node:child_process';
import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { argv, env, execPath } from 'node:process';

const [angular, typescript] = argv.slice(2);
if (![angular, typescript].every((version) => /^\d+\.\d+\.\d+$/.test(version ?? ''))) {
  throw new Error('Usage: pnpm test:compat <angular-version> <typescript-version>');
}

const packageRoot = resolve(import.meta.dirname, '../..');
const rootManifest = JSON.parse(await readFile(resolve(packageRoot, '../../package.json'), 'utf8')) as {
  packageManager: string;
};
const directory = await mkdtemp(join(tmpdir(), 'context7-widget-angular-compat-'));
const pnpm = env.npm_execpath ?? 'pnpm';

function run(args: string[], cwd = directory): void {
  const script = /\.[cm]?js$/.test(pnpm);
  execFileSync(script ? execPath : pnpm, script ? [pnpm, ...args] : args, {
    cwd,
    stdio: 'inherit',
    timeout: 300_000
  });
}

try {
  run(['pack', '--out', join(directory, 'core.tgz'), '--silent'], resolve(packageRoot, '../core'));
  run(['pack', '--out', join(directory, 'angular.tgz'), '--silent'], packageRoot);

  const dependencies = Object.fromEntries(
    ['common', 'compiler', 'compiler-cli', 'core', 'platform-browser', 'platform-server'].map((name) => [
      `@angular/${name}`,
      angular
    ])
  );
  Object.assign(dependencies, {
    '@desource/context7-widget': 'file:./core.tgz',
    '@desource/context7-widget-angular': 'file:./angular.tgz',
    typescript,
    rxjs: '7.8.2',
    tslib: '2.9.1'
  });
  await writeFile(
    join(directory, 'package.json'),
    JSON.stringify({ private: true, type: 'module', packageManager: rootManifest.packageManager, dependencies })
  );
  // Resolve the packed Angular package's core dependency locally, never from the registry.
  await writeFile(
    join(directory, 'pnpm-workspace.yaml'),
    "strictPeerDependencies: true\noverrides:\n  '@desource/context7-widget': file:./core.tgz\n"
  );
  run(['install', '--ignore-scripts']);
  run(['peers', 'check']);

  await cp(join(import.meta.dirname, 'consumer.ts'), join(directory, 'consumer.ts'));
  await cp(join(import.meta.dirname, 'render.mjs'), join(directory, 'render.mjs'));
  await writeFile(
    join(directory, 'tsconfig.json'),
    JSON.stringify({
      compilerOptions: {
        target: 'ES2022',
        module: 'ES2022',
        moduleResolution: 'bundler',
        strict: true,
        skipLibCheck: false,
        experimentalDecorators: true,
        useDefineForClassFields: false,
        outDir: 'out',
        types: []
      },
      angularCompilerOptions: { strictTemplates: true, strictInjectionParameters: true },
      files: ['consumer.ts']
    })
  );
  run(['exec', 'ngc', '-p', 'tsconfig.json']);
  execFileSync(execPath, ['render.mjs', angular], { cwd: directory, stdio: 'inherit', timeout: 60_000 });
} finally {
  await rm(directory, { recursive: true, force: true });
}
