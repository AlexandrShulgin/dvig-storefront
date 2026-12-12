import { spawn, execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const cwd = fileURLToPath(new URL('../../cloudflare/catalog/', import.meta.url));
const root = fileURLToPath(new URL('../../', import.meta.url));
const storefront = fileURLToPath(new URL('../../dist/server/wrangler.json', import.meta.url));
const catalog = fileURLToPath(new URL('../../cloudflare/catalog/wrangler.jsonc', import.meta.url));
const wrangler = fileURLToPath(new URL('../../node_modules/wrangler/bin/wrangler.js', import.meta.url));
const seed = fileURLToPath(new URL('../fixtures/storefront.sql', import.meta.url));
const directory = mkdtempSync(join(tmpdir(), 'dvig-e2e-'));

function cleanUp() {
  const testPrefix = resolve(tmpdir(), 'dvig-e2e-');
  const target = resolve(directory);
  if (target.startsWith(testPrefix) && !target.slice(testPrefix.length).includes(sep)) {
    rmSync(target, { recursive: true, force: true });
  }
}

const options = { cwd, stdio: 'inherit', env: { ...process.env, CI: 'true', WRANGLER_SEND_METRICS: 'false' } };
const local = ['--config', 'wrangler.jsonc', '--local', '--persist-to', directory];

try {
  execFileSync(process.execPath, [wrangler, 'd1', 'migrations', 'apply', 'CATALOG', ...local], options);
  execFileSync(process.execPath, [wrangler, 'd1', 'execute', 'CATALOG', ...local, '--file', seed], options);
  const config = JSON.parse(readFileSync(catalog, 'utf8'));
  const localCatalog = join(directory, 'catalog.json');
  writeFileSync(localCatalog, JSON.stringify({
    ...config,
    main: resolve(cwd, config.main),
    vars: { ...config.vars, TEST_PHONE_CODE: '123456' },
    triggers: { crons: [] },
  }));
  const processWorker = spawn(process.execPath, [
    wrangler, 'dev', '--config', storefront, '--config', localCatalog,
    '--local', '--persist-to', directory, '--ip', '127.0.0.1', '--port', '8787',
  ], { ...options, cwd: root });
  processWorker.on('error', error => {
    console.error(error);
    cleanUp();
    process.exitCode = 1;
  });
  processWorker.on('exit', code => {
    cleanUp();
    process.exitCode = code ?? 1;
  });
  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.on(signal, () => processWorker.kill(signal));
  }
} catch (error) {
  cleanUp();
  throw error;
}
