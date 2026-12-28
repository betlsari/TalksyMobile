import { cloudflareTest, readD1Migrations } from '@cloudflare/vitest-plugin';
import { defineConfig } from 'vitest/config';

// .dev.vars testleri etkilemesin: gerçek modele istek gitmez, para harcanmaz.
const LOCAL = { ENGINE: 'sample', OPENAI_API_KEY: '' };

export default defineConfig({
  plugins: [cloudflareTest({ wrangler: { configPath: './wrangler.jsonc' }, miniflare: { bindings: { ...LOCAL, MIGRATIONS: await readD1Migrations('./migrations') } } })],
});
