// Builds the Sveltia CMS config for one customer site repo.
//
// Scope rule: the repo IS the customer. All paths are relative to the repo
// root and limited to src/data/ (content) and public/uploads (media). The hard
// boundary is the repo itself: the Git token used by the editor must be
// scoped to this one repository (see the site's docs/sikkerhed.md). The
// folder limits below only shape what the editor UI offers.

const WEEKDAY_OPTIONS = [
  { label: 'Mandag', value: 'Man' },
  { label: 'Tirsdag', value: 'Tir' },
  { label: 'Onsdag', value: 'Ons' },
  { label: 'Torsdag', value: 'Tor' },
  { label: 'Fredag', value: 'Fre' },
  { label: 'Lørdag', value: 'Lør' },
  { label: 'Søndag', value: 'Søn' },
];

const SECTIONS = ['banner', 'hours', 'menu'];

/**
 * @param {object} options
 * @param {string} options.title Name shown in the editor header.
 * @param {string} options.repo GitHub repo as "owner/name", for example "iplodk/site-varmestuen".
 * @param {Array<'banner' | 'hours' | 'menu'>} [options.sections] Which editor
 *   groups to offer. Default: all three.
 * @param {object} [options.menu] Wording and fields of the menu/price list group.
 * @param {string} [options.menu.label] Default "Menukort".
 * @param {string} [options.menu.description]
 * @param {boolean} [options.menu.duration] Offer a "Varighed" field per item (price lists
 *   for clinics). Default false.
 * @param {string} [options.branch] Branch the editor commits to. Default "main".
 * @param {string} [options.authBaseUrl] Origin of the auth worker
 *   (sveltia-cms-auth or Sveltia CMS Additions). Empty means Sveltia's
 *   default (Netlify), which only works when hosted on Netlify.
 * @param {'oauth' | 'additions'} [options.authType] Default "oauth".
 * @param {boolean} [options.editorialWorkflow] Save as pull requests.
 */
export function createConfig({
  title,
  repo,
  branch = 'main',
  authBaseUrl = '',
  authType = 'oauth',
  editorialWorkflow = false,
  sections = SECTIONS,
  menu = {},
}) {
  if (!title) throw new Error('createConfig: title is required');
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo ?? '')) {
    throw new Error(`createConfig: repo must be "owner/name", got "${repo}"`);
  }
  if (sections.length === 0 || sections.some((s) => !SECTIONS.includes(s))) {
    throw new Error(`createConfig: sections must be a non-empty subset of ${SECTIONS.join(', ')}`);
  }
  if (authBaseUrl && !/^https:\/\/[^/\s]+$/.test(authBaseUrl)) {
    throw new Error('createConfig: authBaseUrl must be an https origin without a path');
  }

  const backend = {
    name: 'github',
    repo,
    branch,
    commit_messages: {
      create: 'Indhold: opret {{collection}} «{{slug}}»',
      update: 'Indhold: opdater {{collection}} «{{slug}}»',
      delete: 'Indhold: slet {{collection}} «{{slug}}»',
      uploadMedia: 'Indhold: upload «{{path}}»',
      deleteMedia: 'Indhold: slet «{{path}}»',
    },
  };
  if (authBaseUrl) {
    backend.base_url = authBaseUrl;
    if (authType === 'additions') backend.auth_type = 'additions';
  }

  return {
    app_title: title,
    show_preview_links: false,
    backend,
    ...(editorialWorkflow ? { publish_mode: 'editorial_workflow' } : {}),
    // Uploads stay in public/uploads (relative to the repo root).
    media_folder: 'public/uploads',
    public_folder: '/uploads',
    editor: { preview: false },
    output: { omit_empty_optional_fields: true },
    collections: SECTIONS.filter((s) => sections.includes(s)).map((s) => {
      if (s === 'banner') return bannerCollection();
      if (s === 'hours') return hoursCollection();
      return menuCollection(menu);
    }),
  };
}

function bannerCollection() {
  return {
    name: 'banner',
    label: 'Besked / banner',
    label_singular: 'Banner',
    description:
      'En kort meddelelse øverst på siden. Den kan slås fra, eller kun vises i en periode.',
    icon: 'campaign',
    files: [
      {
        name: 'announcement',
        label: 'Banner på siden',
        file: 'src/data/announcement.json',
        format: 'json',
        fields: [
          {
            label: 'Vis banner',
            name: 'active',
            widget: 'boolean',
            default: false,
            hint: 'Slået til betyder, at teksten kommer med næste gang siden bygges.',
          },
          {
            label: 'Tekst',
            name: 'text',
            widget: 'string',
            hint: 'Den sætning gæsterne skal se. Lad feltet stå tomt, hvis banneret er slået fra.',
          },
          {
            label: 'Startdato',
            name: 'start',
            widget: 'datetime',
            type: 'date',
            required: false,
            format: 'YYYY-MM-DD',
            hint: 'Valgfri. Banneret er skjult før denne dato. Datoen tæller med.',
          },
          {
            label: 'Slutdato',
            name: 'end',
            widget: 'datetime',
            type: 'date',
            required: false,
            format: 'YYYY-MM-DD',
            hint: 'Valgfri. Banneret er skjult efter denne dato. Datoen tæller med. Uden datoer vises banneret, så længe det er slået til.',
          },
        ],
      },
    ],
  };
}

function hoursCollection() {
  return {
    name: 'hours',
    label: 'Åbningstider',
    label_singular: 'Åbningstider',
    description: 'Åbningstiderne på siden, med en valgfri note under listen.',
    icon: 'schedule',
    files: [
      {
        name: 'opening-hours',
        label: 'Åbningstider',
        file: 'src/data/opening-hours.json',
        format: 'json',
        fields: [
          {
            label: 'Kort tekst (skilt eller overskrift)',
            name: 'summary',
            widget: 'string',
            hint: 'Den korte linje øverst, for eksempel Alle dage 9:00–19:00 eller Åbent onsdag og fredag.',
          },
          {
            label: 'Note under åbningstiderne',
            name: 'note',
            widget: 'string',
            required: false,
            hint: 'Vises under åbningstiderne. For eksempel Køkkenet lukker kl. 18:00 eller Telefontid mandag–fredag.',
          },
          {
            label: 'Ugedage',
            name: 'days',
            widget: 'list',
            label_singular: 'Dag',
            summary: '{{fields.dayShort}}',
            min: 7,
            max: 7,
            hint: 'Behold alle syv dage. Slå Åbent fra på en lukkedag.',
            fields: [
              { label: 'Dag', name: 'dayShort', widget: 'select', options: WEEKDAY_OPTIONS },
              { label: 'Åbent', name: 'isOpen', widget: 'boolean', default: true },
              {
                label: 'Tider',
                name: 'hours',
                widget: 'string',
                required: false,
                hint: 'Kræves når dagen er åben. For eksempel 09:00 - 19:00.',
              },
              {
                label: 'Note på lukkedag',
                name: 'note',
                widget: 'string',
                required: false,
                hint: 'Valgfri. Vises i stedet for tidspunktet, når dagen er lukket.',
              },
            ],
          },
        ],
      },
    ],
  };
}

function menuCollection({
  label = 'Menukort',
  description = 'Retter og priser. Beskrivelsen er valgfri.',
  duration = false,
} = {}) {
  return {
    name: 'menu',
    label,
    label_singular: label,
    description,
    icon: 'restaurant',
    files: [
      {
        name: 'menu',
        label: 'Menukort',
        file: 'src/data/menu.json',
        format: 'json',
        fields: [
          {
            label: 'Grupper',
            name: 'groups',
            widget: 'list',
            label_singular: 'Gruppe',
            summary: '{{fields.title}}',
            min: 1,
            fields: [
              { label: 'Overskrift', name: 'title', widget: 'string' },
              { label: 'Undertekst', name: 'subtitle', widget: 'string', required: false },
              {
                label: 'Vis gruppen åben',
                name: 'defaultExpanded',
                widget: 'boolean',
                default: true,
                hint: 'Slået fra betyder, at gruppen starter sammenfoldet.',
              },
              {
                label: 'Retter',
                name: 'items',
                widget: 'list',
                label_singular: 'Ret',
                summary: '{{fields.name}} — {{fields.price}}',
                min: 1,
                fields: [
                  { label: 'Navn', name: 'name', widget: 'string' },
                  ...(duration
                    ? [
                        {
                          label: 'Varighed',
                          name: 'duration',
                          widget: 'string',
                          required: false,
                          hint: 'Valgfri. For eksempel 60 min.',
                        },
                      ]
                    : []),
                  {
                    label: 'Pris',
                    name: 'price',
                    widget: 'string',
                    hint: 'Skriv prisen, som den skal stå, for eksempel 145 kr.',
                  },
                  {
                    label: 'Beskrivelse',
                    name: 'description',
                    widget: 'text',
                    required: false,
                    hint: 'Valgfri. Vises under navnet.',
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  };
}
