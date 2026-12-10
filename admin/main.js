// Bundled by packages/cms/scripts/build-admin.mjs. The npm build of Sveltia does
// not start itself on import, so init() is called here. The config is read from
// <link rel="cms-config-url"> in index.html.
import { init } from '@sveltia/cms';

init();
