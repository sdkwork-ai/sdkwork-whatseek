/// <reference types="vitest/config" />
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

import { resolveBrowserDistOutDir } from '../../../sdkwork-specs/tools/browser-dist-layout.mjs';
import {
  resolveViteEnvironment,
  resolveViteRuntimeProfile,
} from '../../../sdkwork-specs/tools/vite-runtime-profile.mjs';

export default defineConfig(({ mode }) => {
  const environment = resolveViteEnvironment(mode);
  const runtimeProfile = resolveViteRuntimeProfile(mode);
  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        // Dev shadow (BROWSER_RUNTIME_ENV_SPEC section 2-3): serve the
        // per-profile etc/browser source for public/runtime-env.json so a
        // deploy-time document cannot poison the dev server.
        name: 'sdkwork-whatseek-h5-runtime-env-dev-shadow',
        configureServer(server) {
          server.middlewares.use('/runtime-env.json', (req, res, next) => {
            if (req.method !== 'GET' && req.method !== 'HEAD') {
              next();
              return;
            }
            const source = resolve(
              import.meta.dirname,
              'etc',
              'browser',
              `runtime-env.${runtimeProfile.profileId}.json`,
            );
            res.setHeader('Content-Type', 'application/json');
            res.end(readFileSync(source, 'utf8'));
          });
        },
      },
    ],
    resolve: {
      // React must resolve to one instance: a second copy makes every hook in it read a null dispatcher.
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': resolve(import.meta.dirname, 'src'),
      },
    },
    server: {
      port: 3100,
      host: '0.0.0.0',
    },
    build: {
      outDir: resolveBrowserDistOutDir(environment),
      emptyOutDir: true,
    },
    test: {
      environment: 'jsdom',
      include: ['tests/**/*.test.?(c|m)[jt]s?(x)'],
      // Workspace packages are source-linked (`main: ./src/index.ts`); they
      // must be inlined as source instead of pre-bundled, otherwise the
      // optimizer rewrites their internal `@sdkwork/whatseek-h5-*` imports to
      // optimized ids that cannot resolve against the linked sources.
      // Inline the source-linked shell package: externalized workspace deps
      // pre-bundle through esbuild, which rewrites internal
      // `@sdkwork/whatseek-h5-*` imports into optimized ids that cannot
      // resolve against the linked sources.
      server: {
        deps: {
          inline: [/@sdkwork\/(whatseek-h5-shell|shell-mobile-react)/u],
        },
      },
    },
    // `runtimeProfile` is resolved for parity with the canonical browser build
    // runner (mode = `<deploymentProfile>.<environment>`); the value is part of
    // the profile contract even though this standalone-only app needs no extra
    // define placeholders today.
    define: {
      __SDKWORK_PROFILE_ID__: JSON.stringify(runtimeProfile.profileId),
    },
  };
});
