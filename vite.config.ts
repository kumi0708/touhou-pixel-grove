import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';

const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as { version: string };

function commit(): string {
  if (process.env.GITHUB_SHA) return process.env.GITHUB_SHA.slice(0, 7);
  try {
    return execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
  } catch {
    return 'dev';
  }
}

export default defineConfig({
  // リポジトリ名を変えたときは BASE_PATH で上書きする
  base: process.env.BASE_PATH ?? '/touhou-pixel-grove/',
  define: {
    __APP_VERSION__: JSON.stringify(version),
    __APP_COMMIT__: JSON.stringify(commit()),
  },
  build: { target: 'es2022', assetsInlineLimit: 0 },
  // 全素材の全フレームを描く検査があるため、遅いCIでも時間切れにならない長さにする
  test: { testTimeout: 30_000, include: ['tests/unit/**/*.test.ts', 'tests/visual/**/*.test.ts'] },
} as Parameters<typeof defineConfig>[0]);
