import { cloudflareTest, readD1Migrations } from '@cloudflare/vitest-plugin';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const catalog = new URL('./cloudflare/catalog/', import.meta.url);
const migrations = await readD1Migrations(fileURLToPath(new URL('migrations/', catalog)));
const fixture = await readFile(new URL('./tests/fixtures/storefront.sql', import.meta.url), 'utf8');

export default defineConfig({
  plugins: [cloudflareTest({
    remoteBindings: false,
    wrangler: { configPath: fileURLToPath(new URL('wrangler.jsonc', catalog)) },
    miniflare: {
      bindings: {
        TEST_PHONE_CODE: '123456',
        TEST_MIGRATIONS: migrations,
        TEST_FIXTURE: fixture,
        SHATEM_FEED_URL: '',
      },
    },
  })],
  test: { include: ['tests/workers/**/*.test.mjs'] },
});
