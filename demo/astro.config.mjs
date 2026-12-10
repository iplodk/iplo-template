// @ts-check
import { defineConfig } from 'astro/config';
import iplo from '@iplo/template/astro';

export default defineConfig({
  integrations: [iplo()],
});
