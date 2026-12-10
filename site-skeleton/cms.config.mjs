import { createConfig } from '@iplo/template/cms/config';

// Editor config for /admin. The repo is the customer: the Git token must be
// scoped to this one repository (see docs/sikkerhed.md).
export default createConfig({
  title: 'Kundenavn',
  repo: 'iplodk/site-KUNDE',
  branch: 'main',
  // Origin of the auth worker (sveltia-cms-auth or Sveltia CMS Additions),
  // for example 'https://auth-KUNDE.<konto>.workers.dev'. See docs/sikkerhed.md.
  authBaseUrl: '',
});
