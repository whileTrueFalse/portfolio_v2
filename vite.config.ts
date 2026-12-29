import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

export default defineConfig({
  plugins: [svelte()],
  server: { port: 5174, open: true },
  // The type-scale test reads app.css to check the scale tokens. Without
  // this Vitest short-circuits CSS and hands the test an empty string, so
  // the guard would pass while checking nothing.
  test: { css: true },
});
