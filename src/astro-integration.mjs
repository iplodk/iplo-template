// Astro integration for customer sites: `integrations: [iplo()]`.
//
// @iplo/template ships .astro, .css and .ts source. Once it is installed from
// git into node_modules, Vite would treat it as an external dependency and try
// to load it with Node, which cannot run .astro files. Listing it in
// ssr.noExternal makes Vite compile it like the site's own source.

/** @returns {import('astro').AstroIntegration} */
export default function iplo() {
  return {
    name: '@iplo/template',
    hooks: {
      'astro:config:setup': ({ updateConfig }) => {
        updateConfig({
          vite: {
            ssr: { noExternal: ['@iplo/template'] },
          },
        });
      },
    },
  };
}
