// @ts-check
import { defineConfig } from 'astro/config';

// Site estático. URL e cliente por build ficam a cargo da #4.
export default defineConfig({
  output: 'static',
  trailingSlash: 'ignore',
});
