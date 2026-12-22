/* ==========================================================================
   COIR-SHIELD — SINGLE SOURCE OF TRUTH
   Every word, number and provenance tag on the website lives in this file.
   Edit here; never edit the layout files to change a fact.

   RULES WHEN EDITING
   1. Every number still carries ONE source mark in this file, right after it:
        ▲ = our own measurement
        ●  = literature / official source
        ○ = design figure or estimate
      The marks are for the team only: the build strips them, so visitors never
      see them. Because of that, a ○ number must be described honestly in words
      ("designed for", "about", "estimate", "planned").
   2. Leave out anything not yet known. Open items live in internal/open-items.md.
   3. Markup you can use inside any text:
        **bold**
        [[source label|https://link]]   a source link (numbers inside it need no tag)
        [[note]]                        a source note with no link
        {{hi|हिन्दी}}                     Hindi text
   4. Run `npm run build` then `npm run verify` after every edit. The verify
      script fails if a number has no mark here, or if a mark, status label,
      placeholder or banned term reaches the built site.
   5. Never add process recipes (concentrations, times, temperatures, loadings,
      masses). Describe what a zone does, not how it is made.
   ========================================================================== */

export const site = {
  name: 'Coir-Shield',
  nameHi: '{{hi|जाँच शील्ड}}',
  taglineHi: '{{hi|जाँच से भरोसा}}: Trust you can test.',

  // true  -> <meta name="robots" content="noindex"> on every page (hidden from search engines)
  // false -> pages may be indexed
  noindex: true,

  // true  -> show our own carboxyl-density measurement (▲) on Home, How It Works and Evidence
  // false -> hide it everywhere until replicates (n) and ± SD are ready to publish
  showValidatedResult: true,

  // Team email address. Leave empty ('') to hide every contact button and the Contact section.
  contactEmail: '',

  nav: [
    { id: 'index', label: 'Home' },
    { id: 'how-it-works', label: 'How it works' },
    { id: 'customers', label: 'Using it' },
    { id: 'evidence', label: 'Evidence' },
    { id: 'business', label: 'Business' },
    { id: 'team', label: 'Team' },
    { id: 'partners', label: 'Partner with us' },
  ],
  navToggleLabel: 'Menu',
  skipLink: 'Skip to main content',

  disclaimer: 'Coir-Shield is a student research prototype. It is not certified, it has not yet been tested by an independent laboratory, and we make no claim that water passed through it is fit for drinking.',

  footer: {
    blurb: 'A low-cost, zero-electricity, gravity-fed household water filter puck made largely from coconut agricultural waste.',
    school: 'Jayshree Periwal International School (JPIS), Jaipur',
    navTitle: 'Pages',
    contactTitle: 'Contact',
    contactLabel: 'Email the team',
    rights: 'Coir-Shield student team.',
  },
};

/* --------------------------------------------------------------------------
   CHART DATA — charts on the Evidence and Business pages read from here.
   status: 'validated' | 'preliminary' | 'pending'
   -------------------------------------------------------------------------- */
export const charts = {
  carboxylate: {
    title: 'Zone 2 carboxylate site density',
    unit: 'mmol/g',
    axisMax: 1.6, // right-hand edge of the chart, in mmol/g (layout only)
    measured: { label: 'Coir-Shield citrate-coir (our measurement)', value: 1.3, tag: '▲' },
    benchmark: {
      label: 'Citric-acid-esterified lignocellulose (Hoang et al. 2021)',
      low: 1.0,
      high: 1.2,
      tag: '●',
    },
    caption: 'Site density counts the binding sites on the fibre. It is not a lead-removal result: we have not measured lead uptake yet.',
  },

  // Where each rupee of the planned puck price goes. All estimates (○).
  unit: {
    title: 'Where the price of one puck goes',
    price: 99, // ₹, target monthly price with a returned puck
    priceLabel: '₹99 ○',
    items: [
      { label: 'Puck materials', value: 38, tag: '○' },
      { label: 'SHG seller margin and collection', value: 17.85, tag: '○' },
      { label: 'Transport', value: 2, tag: '○' },
      { label: 'Kiln co-processing', value: 5, tag: '○' },
      { label: 'Re-test and refund reserve', value: 15, tag: '○' },
      { label: 'SMS / missed-call swap reminder', value: 0.5, tag: '○' },
      { label: 'Dated swap card and Hindi report-card printing', value: 1, tag: '○' },
      { label: 'Contribution', value: 19.65, tag: '○', highlight: true },
    ],
    caption: 'About ₹19.65 ○ of each ₹99 ○ puck, roughly 20% ○, is left to cover fixed costs. These are our estimates. They do not yet include manufacturing labour, curing and synthesis energy, batch quality control, or the return bag and QR code.',
    footnote: 'Bill of materials priced at industrial commodity rates. The prototype itself was built with retail-sourced material, which costs more.',
  },
};

/* --------------------------------------------------------------------------
   ZONES — shared by Home and How It Works
   `validated` lines appear only when site.showValidatedResult is true.
   -------------------------------------------------------------------------- */
export const zones = [
  {
    id: 'zone0',
    label: 'Zone 0',
    name: 'Iron pre-removal',
    short: 'Iron guard',
    head: 'Iron stops first.',
    material: 'Iron-removal granules',
    stops: 'Iron stops here', // label on the 3D puck
    detail: 'Groundwater here carries far more dissolved iron than arsenic. Left in the water, the iron would use up the next layer before the arsenic got to it. So these granules take it out first, as rust that stays on the grain.',
    note: 'Iron-removal granules. Designed to take out about 98% ○ of the dissolved iron.',
    tag: 'Dissolved iron turns to rust and stays on the grains.', // hover label on the 3D puck
    atoms: {
      scene: 'iron',
      title: 'Up close: iron turns to rust',
      steps: [
        { title: 'It arrives dissolved', text: 'Each iron ion, Fe²⁺, travels wrapped in water molecules. You can’t see it, and a sieve can’t catch it.' },
        { title: 'Oxygen takes an electron', text: 'The splash plate mixes air into the water. Oxygen pulls an electron off the iron, and Fe²⁺ becomes Fe³⁺.' },
        { title: 'It turns solid', text: 'Fe³⁺ barely dissolves in water like this. It comes out as solid iron hydroxide and coats the grain.' },
      ],
      equation: '4Fe²⁺ + O₂ + 10H₂O → 4Fe(OH)₃ + 8H⁺',
      alt: 'Animated model of a dissolved iron ion losing an electron to oxygen, then settling on the surface of a grain as solid iron hydroxide.',
      key: [['Fe2', 'Dissolved iron, Fe²⁺'], ['Fe3', 'Iron, Fe³⁺'], ['O', 'Oxygen'], ['H', 'Hydrogen']],
    },
    plain: 'Takes dissolved iron out of the water first, so it cannot use up the arsenic chemistry in the next zone.',
    target: 'Designed to take out about 98% ○ of dissolved iron (Fe²⁺) before the water reaches Zone 1. That protects the arsenic zone; we do not claim it as a health benefit.',
    chemistryTitle: 'The chemistry',
    chemistry: [
      'This is the gating requirement for the whole puck. Groundwater in the field carries far more dissolved iron (Fe²⁺) than arsenic.',
      'Left alone, field-level Fe²⁺ would use up ~65× ○ more MnO₂ in Zone 1 than As(III) does (a stoichiometric estimate), and would release Mn²⁺ far above the WHO limit of 0.08 mg/L ●.',
      'Removing iron first protects the oxidant in Zone 1 and keeps manganese release in check. Our bench tests are set up to check both.',
    ],
  },
  {
    id: 'zone1',
    label: 'Zone 1',
    name: 'Fe-Mn coconut-shell biochar',
    short: 'Arsenic zone',
    head: 'Then arsenic.',
    material: 'Coconut-shell biochar',
    stops: 'Arsenic stops here', // label on the 3D puck
    detail: 'Arsenic is the hard one. In this groundwater most of it carries no electric charge, so there is little for a filter to grab. The biochar holds two minerals side by side. Manganese oxide turns the arsenic into a charged form, and iron oxide locks that form in place.',
    note: 'Coconut-shell biochar. The only layer designed to capture arsenic.',
    tag: 'Manganese oxide changes the arsenic, iron oxide holds it.',
    atoms: {
      scene: 'arsenic',
      title: 'Up close: arsenic gets a handle',
      steps: [
        { title: 'It drifts in with no charge', text: 'Arsenic arrives as As(III), one arsenic atom holding three OH groups. With no charge, nothing pulls it to a surface.' },
        { title: 'Manganese oxide takes two electrons', text: 'As(III) becomes As(V), called arsenate, which does carry a charge. A little manganese is let go as Mn²⁺.' },
        { title: 'Iron oxide locks it in', text: 'The arsenate binds to two iron atoms at once, through oxygen atoms they share.' },
      ],
      equation: ['H₃AsO₃ + MnO₂ + H⁺ → H₂AsO₄⁻ + Mn²⁺ + H₂O', '2 ≡Fe–OH + H₂AsO₄⁻ → (≡Fe–O)₂AsO₂⁻ + 2H₂O'],
      alt: 'Animated model of an uncharged arsenic molecule giving two electrons to manganese oxide, then bonding to two iron atoms on the iron oxide beside it.',
      key: [['As3', 'Arsenic, As(III)'], ['As5', 'Arsenic, As(V)'], ['Mn4', 'Manganese'], ['Fe3', 'Iron'], ['O', 'Oxygen'], ['H', 'Hydrogen']],
    },
    plain: 'Changes arsenic into a form that sticks, then holds on to it, all on one surface.',
    target: 'The only zone designed to capture arsenic.',
    chemistryTitle: 'The chemistry',
    chemistry: [
      'In the reducing aquifers of the Indo-Gangetic Plain, arsenic is mostly As(III), which is uncharged at drinking-water pH and hard to adsorb.',
      'MnO₂ on the biochar oxidises As(III) to As(V) (arsenate). The arsenate is then adsorbed on the iron-bearing surface of the same biochar.',
      'That is why the oxidation step exists: without it, most of the arsenic would pass straight through.',
    ],
  },
  {
    id: 'zone2',
    label: 'Zone 2',
    name: 'Citrate-coir with silver',
    short: 'Lead zone',
    head: 'Lead goes last.',
    material: 'Treated coconut coir',
    stops: 'Lead stops here', // label on the 3D puck
    detail: 'Lead carries a positive charge. The coconut fibre is treated so that its surface carries negative ones, so the lead is pulled in and held. The same sites catch manganese let go by the layer above, and a little silver stops slime growing inside the puck.',
    note: 'Treated coconut coir. Designed to capture lead.',
    tag: 'Negative sites on the fibre pull in positive lead.',
    atoms: {
      scene: 'lead',
      title: 'Up close: opposites attract',
      steps: [
        { title: 'The fibre is lined with negative sites', text: 'Treating the coir gives it carboxylate groups, –COO⁻. Each is a carbon with two oxygens and one negative charge.' },
        { title: 'Lead is pulled in', text: 'Pb²⁺ carries two positive charges. As it nears the fibre it sheds the water around it.' },
        { title: 'Two sites hold it', text: 'It takes two –COO⁻ groups to balance one Pb²⁺. Nearby sites catch manganese, Mn²⁺, in the same way.' },
      ],
      equation: '2 R–COO⁻ + Pb²⁺ → (R–COO)₂Pb',
      alt: 'Animated model of a lead ion drawn towards two negatively charged groups on a coconut fibre, which close around it and hold it.',
      key: [['Pb', 'Lead, Pb²⁺'], ['Mn2', 'Manganese, Mn²⁺'], ['C', 'Carbon'], ['O', 'Oxygen'], ['H', 'Hydrogen']],
    },
    plain: 'Coconut fibre with negatively charged sites captures lead last, and mops up any manganese released upstream. A little silver stops slime growing inside the puck.',
    target: 'Designed to capture lead (Pb²⁺).',
    validatedTarget: 'We measured 1.3 mmol/g ▲ of binding sites on the fibre.',
    chemistryTitle: 'The chemistry',
    chemistry: [
      'Citric-acid treatment gives the alkali-pretreated coir carboxylate groups. At drinking-water pH these carry a negative charge and capture metal cations such as Pb²⁺.',
      'Silver nanoparticles on the fibre suppress biofilm inside the puck only. The coir is not an arsenic adsorbent: arsenate is negatively charged, so arsenic is handled in Zone 1.',
    ],
    validatedChemistry: 'We measured 1.3 mmol/g ▲ of carboxylate sites, against a literature benchmark of 1.0–1.2 mmol/g ● for citric-acid-esterified lignocellulose (Hoang et al. 2021).',
  },
];

/* --------------------------------------------------------------------------
   JOURNEY — the life of one puck (How It Works, Business)
   icon names: factory, flask, users, drop, return, box, flame
   -------------------------------------------------------------------------- */
export const lifecycle = {
  centre: ['Life of', 'one puck'],
  alt: 'Diagram of the life of one Coir-Shield puck: made from coconut waste, offered after a free water test, delivered to the door by a self-help group, used at home, returned in a sealed bag, aggregated at block level, and co-processed in a cement kiln.',
  steps: [
    { short: 'Made', title: 'Made', text: 'The puck is made largely from coconut agricultural waste: shell for the biochar, coir fibre for the lead zone.' },
    { short: 'Tested', title: 'Water tested first', text: 'A partner NGO runs free water-testing camps and refers households whose water is above the limit.' },
    { short: 'Delivered', title: 'Sold and swapped at the door', text: 'Women’s self-help groups (SHGs, NRLM) sell the puck and swap it at the door each month. Kirana stores are refill points for walk-ins.' },
    { short: 'Used', title: 'Used at home', text: 'Water runs through the puck by gravity. No electricity, no plumbing, no dosing.' },
    { short: 'Returned', title: 'Returned in a sealed bag', text: 'The spent puck is sealed in its return bag and collected on the same visit. Its QR code is scanned.' },
    { short: 'Aggregated', title: 'Aggregated at block level', text: 'SHGs bring spent pucks to a block or district aggregation point, where they are dried and shredded.' },
    { short: 'Kiln', title: 'Co-processed in a cement kiln', text: 'The plan is to co-process the shredded material in a cement kiln at more than 1,400 °C ●, where the metals are bound into clinker. We do not have a kiln partner yet.' },
  ],
};

/* ==========================================================================
   PAGES
   ========================================================================== */
export const pages = {
  /* ------------------------------------------------------------------ HOME */
  home: {
    title: 'Coir-Shield — arsenic and lead filtration from coconut waste',
    description: 'A low-cost, gravity-fed household water filter puck made from coconut waste, designed for arsenic and lead in Indo-Gangetic Plain groundwater. Student prototype.',

    // The pinned 3D scene: hero, three zones (from `zones` above), then the closing beat.
    stage: {
      title: ['Clear water', 'can still be', 'poisoned.'], // one entry per line, keep lines short
      sub: 'Arsenic and lead have no colour, taste or smell. Coir-Shield is a filter puck made from coconut waste, designed to catch both. No electricity, no plumbing.',
      primary: { label: 'How it works', href: 'how-it-works' },
      secondary: { label: 'See the evidence', href: 'evidence' },
      open: 'Look inside',
      close: 'Close the puck',
      alt: 'The Coir-Shield puck: a deep green ribbed shell with a perforated lid. It opens to show three layers: brown iron-removal granules on top, black coconut-shell biochar in the middle and golden coconut coir at the bottom.',
      mesh: {
        name: 'Mesh', // hover label
        tag: 'Keeps the layers apart and lets the water through.',
        title: 'A mesh keeps them apart.',
        text: 'There is one between each pair of layers. Water passes through it, the grains don’t.',
        points: [
          { title: 'It keeps the order', text: 'If the layers mixed, iron would reach the arsenic layer. The mesh keeps each one in its place.' },
          { title: 'It spreads the water', text: 'Water leaves each layer across the whole width, not down one channel.' },
          { title: 'It holds the grains back', text: 'Loose bits of biochar stay in the puck and out of the water below.' },
        ],
      },
      steps: ['Iron', 'Mesh', 'Arsenic', 'Lead'], // jump buttons under the scene
      stepsLabel: 'Jump to a layer',
      modelNote: 'A model, not to scale.',
      end: {
        title: 'One puck. The order is the invention.',
        text: 'Take the iron out first, or it uses up the arsenic chemistry. Catch lead last, where the coir also mops up any manganese released upstream. The puck is 9 cm ○ across, and water finds its own way through, at a designed 3–4 litres an hour ○.',
      },
    },

    glasses: {
      title: 'Which one would you drink?',
      text: 'One of these glasses is over the World Health Organization guideline of 10 µg/L ● for arsenic. Pick one.',
      alt: 'A clear glass tumbler of water. It looks the same as the other one.',
      labels: ['A', 'B'],
      pick: 'Glass',
      results: ['Under the limit', 'Over the limit'],
      picked: [
        'You picked A, the one under the limit. But nothing you could see told you that.',
        'You picked B, the one over the limit. Nothing about it gave it away.',
      ],
      after: 'That is why we begin with a free test of each household’s own water.',
      staticText: 'It is B. Nothing about it gives it away, which is why we begin with a free test of each household’s own water.', // shown when scripts are off
      lens: ['Water', 'Water with arsenic in it'],
      lensAlt: ['Magnified model: only water molecules.', 'Magnified model: arsenic molecules among the water molecules.'],
      resetButton: 'Start again',
      note: 'An illustration, not a real test result. The arsenic is drawn far more crowded than it would really be.',
    },

    problem: {
      big: {
        value: '46.5% ●',
        text: 'of 4,780 ● tubewells surveyed across Ballia, Varanasi and Ghazipur were over 10 µg/L ● for arsenic. One in ten was over 300 µg/L ●.',
        source: '[[Chakraborti et al., Sci. Total Environ. 2006|https://doi.org/10.1016/j.scitotenv.2006.06.015]]',
      },
      // over / severe are percentages used for drawing only.
      grid: {
        over: 46.5,
        severe: 10,
        alt: 'A grid of one hundred dots, one for each hundredth of the tubewells surveyed. Just under half are filled in for above the arsenic guideline, and a tenth of all dots are darkest for above the much higher level.',
        key: [
          { cls: 'severe', label: 'Over 300 µg/L ●' },
          { cls: 'over', label: 'Over 10 µg/L ●' },
          { cls: 'ok', label: '10 µg/L ● or less' },
        ],
      },
      facts: [
        { label: 'India', value: 'Arsenic above the permissible limit reported in pockets of 230 ● districts across 25 ● states and UTs.', source: '[[Ministry of Jal Shakti, Rajya Sabha Q. 136, 2024|https://rsdebate.nic.in/bitstream/123456789/751713/1/PQ_266_09122024_S136_p1_p5.pdf]]' },
        { label: 'Uttar Pradesh', value: '29 ● districts affected in this one state.', source: '[[CGWB 2024, via Toxics Link|https://toxicslink.org/?p=9236]]' },
        { label: 'Ballia', value: '32% ● of 195 ● samples from nine blocks were above the WHO limit in a 2024 study.', source: '[[Environmental Sustainability, 2024|https://doi.org/10.1007/s42398-024-00303-1]]' },
        { label: 'Lead, nationally', value: 'Found in groundwater in parts of 92 ● districts in 14 ● states. We will measure lead in the pilot block at our testing camps.', source: '[[Lok Sabha Q. 407, 2022|https://eparlib.nic.in/bitstream/123456789/979283/1/AU4827.pdf]]' },
      ],
    },

    journey: {
      title: 'It starts with a test, and it ends with the puck coming back.',
      steps: [
        { title: 'Test', text: 'A partner NGO tests handpump water for free and refers homes above the limit.' },
        { title: 'Swap', text: 'A woman from the local self-help group brings a new puck to the door each month.' },
        { title: 'Return', text: 'She takes the used one away in a sealed bag, so the metals leave the village.' },
      ],
      cta: { label: 'How you would use it', href: 'customers' },
    },

    honest: 'It is built for arsenic and lead, and only those. Keep boiling or treating your water for germs.',

    cta: {
      title: 'Go deeper',
      links: [
        { label: 'How it works', note: 'The filter, the puck and the chemistry', href: 'how-it-works' },
        { label: 'Using it', note: 'Guides for homes, sellers and shops', href: 'customers' },
        { label: 'Evidence', note: 'What we have measured and what we test next', href: 'evidence' },
        { label: 'Business', note: 'Prices, costs and competition', href: 'business' },
        { label: 'Team', note: 'Four students in Jaipur', href: 'team' },
        { label: 'Partner with us', note: 'For NGOs in affected districts', href: 'partners' },
      ],
    },
  },

  /* ---------------------------------------------------------- HOW IT WORKS */
  how: {
    title: 'How It Works — Coir-Shield',
    description: 'The Coir-Shield model: the two-chamber gravity filter, a cross-section of the three-zone puck, the chemistry of each zone, the life of one puck, and what we deliberately do not target.',

    hero: {
      title: 'How Coir-Shield works',
      lead: 'Pour borewell or handpump water into the upper chamber. Gravity pulls it down through the three zones of the puck. Draw treated water from the tap in the lower chamber. No electricity, no plumbing, no dosing.',
    },

    device: {
      title: 'A two-chamber gravity filter',
      lead: 'The puck twists into a bayonet collar between the two chambers, so all the water has to pass through it.',
      alt: 'Cross-section of the Coir-Shield filter. A lid covers an upper chamber that holds raw water, with a splash plate under the lid. The puck sits in a bayonet collar with a gasket between the upper and lower chambers, above a perforated support plate. Treated water collects in the lower chamber and is drawn from a tap.',
      labels: { raw: 'Raw water', treated: 'Treated water', puck: 'Puck' },
      partsTitle: 'Parts of the filter',
      parts: [
        { key: 'A', name: 'Upper chamber', text: 'Holds the raw water. Food-grade HDPE, about 5–10 L ○.' },
        { key: 'B', name: 'Splash plate', text: 'Aerates the water as it is poured in.' },
        { key: 'C', name: 'Bayonet collar and silicone gasket', text: 'Seals the puck in place so all of the flow goes through it.' },
        { key: 'D', name: 'Perforated support plate', text: 'Holds the puck up and lets treated water drip through.' },
        { key: 'E', name: 'Lower chamber and tap', text: 'Stores treated water until you draw it.' },
        { key: 'F', name: 'Lid', text: 'Keeps dust and insects out.' },
      ],
      facts: [
        { label: 'Puck size', value: '9.0 cm across, about 5.5 cm ○ tall' },
        { label: 'Flow', value: 'Designed for 3–4 L an hour ○' },
        { label: 'Daily use', value: 'About 15 L ○, from two fills of the upper chamber' },
      ],
    },

    model: {
      title: 'Inside the puck',
      figureCaption: 'Cross-section, not to scale. Iron is stopped in Zone 0, arsenic in Zone 1, lead in Zone 2.',
      order: {
        title: 'Why this order',
        text: 'Iron is removed first so it cannot use up the arsenic chemistry. Arsenic is oxidised and captured on one surface. Lead is captured last, where the coir also mops up any manganese released upstream. The order of the zones is the innovation, not any single reaction.',
      },
      window: {
        title: 'Working pH',
        value: 'pH 6.5–8.0 ○',
        text: 'This is a design decision, not a literature optimum. It is bounded by the Indian drinking-water standard BIS IS 10500:2012 and by arsenate adsorption chemistry (Dixit & Hering 2003; Jang et al. 2006).',
      },
      capacity: {
        title: 'Designed capacity',
        value: '~450 L ○',
        text: 'The puck is designed to treat about 450 L ○ of water carrying 50 µg/L ○ of arsenic before the outlet reaches 10 µg/L ●. Thirty days is the longest we would leave one in. Column tests will set the real interval, and one model suggests it could be as short as 9 days ○.',
      },
      influent: {
        title: 'The water we will test with',
        text: 'Chosen from Ballia data and the NSF/ANSI 53 challenge tiers.',
        rows: [
          { label: 'Arsenic, standard tier', value: '50 µg/L ○' },
          { label: 'Arsenic, high tier', value: '300 µg/L ○. About 10% ● of tubewells in the regional survey exceed it, and the 450 L ○ design figure does not apply here.' },
          { label: 'Lead', value: '150 µg/L ○' },
          { label: 'Calcium', value: '70 mg/L ● (Ballia median, NIH Roorkee study)' },
          { label: 'Iron (Fe²⁺)', value: '5 mg/L ○, as in test V6' },
          { label: 'pH', value: '6.5 and 8.0 ○' },
        ],
        source: 'NSF/ANSI 53 tiers: [[WWD magazine, arsenic|https://www.wwdmag.com/arsenic]] · [[Pentek US-1000 manual, p. 7|https://www.manualslib.com/manual/499157/Pentek-Us-1000.html?page=7]]',
      },
    },

    svg: {
      alt: 'Cross-section of the Coir-Shield puck. Raw groundwater carrying iron, arsenic and lead enters at the top. Zone 0 stops iron. Zone 1, an iron-manganese coconut-shell biochar, oxidises and captures arsenic. Zone 2, citrate-coir with silver, captures lead. Filtered water leaves at the bottom.',
      inlet: 'Raw groundwater in',
      outlet: 'Filtered water out',
      stops: { zone0: 'Fe stops here', zone1: 'As stops here', zone2: 'Pb stops here' },
    },

    monitoring: {
      title: 'An optional monitoring layer',
      lead: 'If the electronics fail, the puck still works. Sensors can only shorten the replacement cycle, never extend it.',
      items: [
        { title: 'Two level sensors', text: 'Track how much water has flowed through the puck.' },
        { title: 'One hardness sensor', text: 'An early warning: calcium breaks through the coir zone before lead does. It is a breakthrough proxy only. It never tells a household that its water is unsafe.' },
        { title: 'ESP32 and a household app', text: 'A small controller sends readings to an app, which may ask for an earlier puck change.' },
        { title: 'What the sensors do not do', text: 'The sensors do not measure arsenic or lead.' },
      ],
    },

    lifecycle: {
      title: 'From coconut waste to the kiln',
      lead: 'A filter that traps toxic metals has to be taken back. Every puck is tracked from the day it is issued to the day it is returned.',
    },

    scope: {
      title: 'What it doesn’t do, and why',
      lead: 'Coir-Shield targets arsenic and lead only. Saying no to the rest is part of the design.',
      items: [
        { name: 'Chromium (Cr)', reason: 'The hazardous form, chromate Cr(VI), is anionic and repelled by the coir’s negative sites. Worse, the manganese oxide in Zone 1 can oxidise Cr(III) to carcinogenic Cr(VI). So chromium is out of scope, and target districts should have low chromium.' },
        { name: 'Mercury (Hg)', reason: 'Hg²⁺ is a soft acid; the coir’s carboxylate oxygen is a hard base, so binding is weak (HSAB).' },
        { name: 'Cadmium (Cd)', reason: 'Cadmium exceedances in the IGP are mostly industrial, not geogenic, and calcium in hard water would crowd it off the sites.' },
        { name: 'Fluoride', reason: 'Dropped; it would need an aluminium-oxide stage.' },
        { name: 'Microbes', reason: 'Not claimed. Silver only stops biofilm inside the puck; Coir-Shield is not a disinfection device.' },
        { name: 'Iron', reason: 'Removed to protect the arsenic zone, but not claimed as a health benefit.' },
        { name: 'Hardness (calcium)', reason: 'Left alone. Hardness has no WHO health-based guideline. In the optional sensor kit it is used only as an early-warning signal.' },
        { name: 'Arsenic on the coir', reason: 'The coir zone is for lead. Arsenic is handled by the biochar in Zone 1.' },
      ],
    },
  },

  /* --------------------------------------------------------- FOR CUSTOMERS */
  customers: {
    title: 'For Customers — Coir-Shield',
    description: 'How households, self-help group sellers and kirana refill points would use Coir-Shield: water testing, setup, daily use, monthly swap, returns and prices. Prototype, not yet on sale.',

    hero: {
      title: 'How you would use Coir-Shield',
      lead: 'Pick your guide. Each one is a few short steps.',
      notice: 'Coir-Shield is not on sale yet. This is how the service is planned to work.',
    },

    tabsLabel: 'Choose your guide',
    tabs: [
      {
        id: 'household',
        label: 'I use water at home',
        title: 'For households',
        intro: 'No power. No plumbing. It starts with a free test of your own water.',
        steps: [
          { title: 'Get your water tested', text: 'A partner NGO tests your handpump water for free. If it is above the safe limit, you are offered Coir-Shield.' },
          { title: 'Set it up', text: 'Twist the puck into the collar (under a minute, no tools). Before first use, pour two full upper chambers (about 5 L ○) through and throw that water away. This washes out the first-flush silver, tannins and fine particles.' },
          { title: 'Use it every day', text: 'Fill the top chamber twice a day. Drink from the tap. Keep boiling or treating your water for germs as you do now.' },
          { title: 'Change the puck on time', text: 'Replace every 30 days ○ at most. Your SHG didi brings the new puck to your door on the date printed on your swap card. If you use the optional sensor kit, the app may ask you to replace it sooner, never later.' },
          { title: 'Hand back the old puck', text: 'Seal the old puck in the return bag. The SHG collector takes it on the same visit; the QR code is scanned.' },
        ],
        pricesTitle: 'Planned prices',
        pricesNote: 'We will confirm these after final costing.',
        prices: [
          { title: 'Filter unit', price: 'Free', note: 'For NGO-referred households in the pilot (CSR-funded).' },
          { title: 'First puck', price: '₹99 ○', note: 'Paid once, when you start.' },
          { title: 'Monthly puck, old one returned', price: '₹99 ○', note: 'The usual price each month.', good: true },
          { title: 'Monthly puck, no return', price: '₹149 ○', note: 'A higher price applies when no spent puck comes back.' },
        ],
        notesTitle: 'Good to know',
        notes: [
          '**Planned guarantee** (only once laboratory and column tests exist): free re-test of your filtered water near the end of your first month. If a puck within its replacement date fails to bring arsenic below the limit, that month’s ₹99 ○ is refunded.',
          'Storage: keep new pucks sealed in their pouch, dry and out of direct sun.',
          'Shelf life: being tested.',
          'Do not throw a used puck away or burn it. It holds the metals it has trapped. Always return it in the sealed bag.',
          'The puck is designed for arsenic and lead. It is not designed to remove germs or to soften hard water.',
        ],
      },
      {
        id: 'shg',
        label: 'I am an SHG seller',
        title: 'For self-help group sellers',
        intro: 'Sell, deliver and collect. You earn on every puck and every return.',
        steps: [
          { title: 'Meet referred households', text: 'The partner NGO passes on households whose water tested above the limit.' },
          { title: 'Sell and deliver at the door', text: 'Bring the puck to the household, collect payment, and scan the QR code when you issue it.' },
          { title: 'Swap every month', text: 'Return on the date printed on the swap card with a new puck.' },
          { title: 'Collect the spent puck', text: 'Take the old puck in its sealed return bag on the same visit and scan its QR code. Do not open spent pucks.' },
          { title: 'Bring pucks to the aggregation point', text: 'Spent pucks are collected at the monthly doorstep swap and taken to the block aggregation point once a month.' },
        ],
        earnTitle: 'What you earn',
        earn: [
          { title: 'Seller margin', price: '₹14.85 ○', note: '15% ○ of MRP on each ₹99 ○ puck.', good: true },
          { title: 'Return bonus', price: '₹3 ○', note: 'For every spent puck you bring back.' },
        ],
        notesTitle: 'Good to know',
        notes: [
          'The model is designed to create income for rural women entrepreneurs.',
          'You never open, clean or treat spent pucks. You only collect them.',
        ],
      },
      {
        id: 'kirana',
        label: 'I run a kirana store',
        title: 'For kirana refill points',
        intro: 'A small shelf of refills for customers who walk in.',
        steps: [
          { title: 'Hold a small stock', text: 'Keep a case of 12 ○ sealed pucks for walk-in refills. Store them dry and out of direct sun.' },
          { title: 'Sell refills', text: 'Sell a sealed puck to a customer who needs one between doorstep visits.' },
          { title: 'Keep the return bin', text: 'Keep a sealed, labelled return bin. Write one register line for each returned puck. Do not open spent pucks.' },
          { title: 'Hand over to the SHG', text: 'The SHG collector takes the bin’s contents to the aggregation point.' },
        ],
        earnTitle: 'What you earn',
        earn: [{ title: 'Refill-point margin', price: '₹14.85 ○', note: '15% ○ of MRP on each ₹99 ○ puck, the same as SHG sellers.', good: true }],
        notesTitle: 'Good to know',
        notes: ['Used pucks stay sealed in the return bin until they are collected.'],
      },
    ],

    help: {
      title: 'Still have a question?',
      text: 'Write to the team and we will answer.',
    },
  },

  /* --------------------------------------------------------------- EVIDENCE */
  evidence: {
    title: 'Evidence — Coir-Shield',
    description: 'Coir-Shield evidence base: what is measured so far, the validation plan, what decides the replacement interval, and WHO and BIS regulatory anchors. Prototype, not yet certified.',

    hero: {
      title: 'What we have measured, and what comes next',
      lead: 'One result from our own bench so far. After it, the tests that decide whether the puck works, and the limits we hold ourselves to.',
    },

    validated: {
      title: 'Binding sites on our citrate-coir',
      paras: [
        'Zone 2 depends on carboxylate groups: they are the sites that hold lead. We measured how many there are per gram of our citrate-coir.',
        'Result: 1.3 mmol/g ▲. The literature benchmark for citric-acid-esterified lignocellulose is 1.0–1.2 mmol/g ● (Hoang et al. 2021).',
      ],
      methodTitle: 'How we measured it',
      method: [
        'NaOH back-titration, against HCl that we standardised with Na₂CO₃.',
        'Corroborated gravimetrically, as an independent cross-check.',
      ],
      limitsTitle: 'What this result does not show',
      limits: 'Site density is a capacity indicator. It does not tell us how many litres a puck treats before lead breaks through. That needs the column tests listed below.',
    },
    interval: {
      title: 'How long will a puck last?',
      paras: [
        'We designed for about 450 L ○: 15 L a day for 30 days ○, with 50 µg/L ○ of arsenic going in and no more than 10 µg/L ● coming out.',
        'Thirty days is the longest we would leave a puck in. Column tests will set the real interval.',
        'One service-life model suggested arsenic capacity could run out in about 9 days ○ under its default inputs. We show that number because it is the one that could change the product most.',
      ],
    },

    bench: {
      title: 'How we test',
      lead: 'Performance will be reported as bed volumes or litres to breakthrough at a stated influent concentration. We do not report a bare removal percentage.',
      items: [
        { title: 'Dissolved oxygen (DO) sensor', text: 'Tracks oxygen in the test water. Oxygen affects how iron and arsenic behave, so we log it during runs.' },
        { title: 'Oxidation-reduction potential (ORP) sensor', text: 'Shows whether the water is reducing or oxidising. IGP aquifers are reducing, which is why As(III) dominates there.' },
        { title: 'Silver nanoparticle check', text: 'Quality check by spectrophotometer: a surface plasmon resonance peak at 400–420 nm ●.' },
        { title: 'Independent laboratory', text: 'Not yet tested by an independent lab. To be tested at a NABL-accredited laboratory before any field pilot: arsenic by IS 3025 (Part 37), lead by IS 3025 (Part 47). ' },
      ],
    },

    plan: {
      title: 'What we test next',
      lead: 'Bench tests first, then columns, then an independent laboratory, then the field.',
      columns: ['Test', 'How', 'Pass mark'],
      rows: [
        ['V1 · Carboxyl density', 'NaOH back-titration', 'Done: 1.3 mmol/g ▲ against a benchmark of 1.0–1.2 mmol/g ●'],
        ['V2 · Oxidant capacity', 'Iodometric titration of Zone 1', 'Set before the run'],
        ['V3 · Anion capture', 'Phosphate as an arsenate stand-in, molybdenum blue read at 880 nm ●', 'Fe–Mn-loaded biochar must remove more phosphate than unloaded biochar at the same spike, with triplicate means ± SD not overlapping. The spike and acceptance threshold are fixed before the run.'],
        ['V4 · Lead uptake', 'Raw coir against treated coir against esterified coir', 'Set before the run'],
        ['V5 · Silver release', 'Silver in the treated water', 'Below 0.1 mg/L ●'],
        ['V6 · Manganese release', 'With and without Zone 0, which is designed to take out about 98% ○ of the iron', 'Below 0.08 mg/L ● (WHO)'],
        ['V7 · Flow decline', 'Flow rate as the puck ages', 'Stays near the designed 3–4 L an hour ○'],
        ['“What we add” panel', 'Everything the puck could add to the water', 'Set before the run'],
        ['Container blank', 'The same test with no puck, to rule out the housing', 'No change from blank'],
        ['Column breakthrough', 'Litres treated before the outlet reaches 10 µg/L ●, across pH 6.5–8.0 ○', 'About 450 L ○ with 50 µg/L ○ of arsenic going in. A second run uses 300 µg/L ○.'],
        ['Ester stability', 'Do the binding sites last for 30 days ○ in water', 'Set before the run'],
        ['TCLP leaching', 'Do spent pucks hold on to their metals', 'Set before the run'],
        ['Independent lab verification', 'To be tested at a NABL-accredited laboratory: arsenic by IS 3025 (Part 37), lead by IS 3025 (Part 47).', 'Before any field pilot'],
        ['NGO field pilot', 'Real households, real water', 'After the laboratory results'],
      ],
    },

    regulatory: {
      title: 'The limits we work to',
      lead: 'We design against two documents: the WHO Guidelines for Drinking-water Quality (GDWQ), 4th edition, with its 2021 manganese addendum, and the Indian standard BIS IS 10500:2012.',
      columns: ['Parameter', 'WHO GDWQ', 'IS 10500:2012 acceptable limit', 'IS 10500:2012 table', 'Role in Coir-Shield'],
      rows: [
        ['Arsenic', '10 µg/L ● (provisional)', '0.01 mg/L ●', 'Table 3 (toxic)', 'Captured by the puck'],
        ['Lead', '10 µg/L ● (provisional)', '0.01 mg/L ●, no relaxation', 'Table 3 (toxic)', 'Captured by the puck'],
        ['Manganese', '0.08 mg/L ● (2021)', '0.1 mg/L ● (permissible 0.3 mg/L ●)', 'Table 2 (undesirable)', 'Must not be released from Zone 1'],
        ['Silver', 'No guideline value. WHO notes that up to about 0.1 mg/L ● could be tolerated without risk to health', '0.1 mg/L ●, no relaxation', 'Table 2 (undesirable)', 'Must not be released from Zone 2'],
        ['Hardness', 'No health-based guideline', 'Not a Coir-Shield parameter', 'Not applicable', 'Left alone'],
      ],
      framing: 'The two contaminants Coir-Shield targets, arsenic and lead, are in IS 10500’s toxic table (Table 3). Iron, which Zone 0 removes only to protect the arsenic zone, is in the “undesirable in excess” table (Table 2), as are silver and manganese, which the puck could add and must keep below their limits.',
      note: 'These are the yardsticks for the tests above. We have not yet shown that the puck meets them.',
      source: 'Sources: [[BIS IS 10500:2012|https://consumerhelpline.gov.in/public/assets/docs/bis/IS10500-2012.pdf]] · [[WHO silver fact sheet, 2022|https://cdn.who.int/media/docs/default-source/wash-documents/water-safety-and-quality/chemical-fact-sheets-2022/silver-fact-sheet-2022.pdf]]',
    },
  },

  /* --------------------------------------------------------------- BUSINESS */
  business: {
    title: 'Business & Impact — Coir-Shield',
    description: 'The Coir-Shield business model: NGO testing camps, self-help group doorstep swaps, kirana refill points, planned prices, unit economics, end-of-life plan and competition.',

    hero: {
      title: 'Test first. Then earn the sale.',
      lead: 'We expect trust to be the main barrier, because nobody can see arsenic or lead. So the model starts with a free test of the household’s own water, and puts a neighbour, not an advert, at the door.',
    },

    market: {
      title: 'Who it is for',
      paras: [
        'Our first market is households in the Indo-Gangetic Plain that drink groundwater and face arsenic or lead exposure.',
        'They need something that works without electricity, costs little each month, and comes from someone they already trust.',
      ],
      facts: [
        { label: 'Everyone we could serve', value: 'About 35.4M ○ households' },
        { label: 'Within reach of the model', value: 'About 12M ○ households' },
        { label: 'First goal', value: 'About 360,000 ○ households' },
        { label: 'Pilot location', value: 'An arsenic-hotspot block such as Ballia, UP, reached through an existing SHG federation and a partner NGO already testing water there.' },
      ],
    },

    research: {
      title: 'What households and SHG members told us',
      // One entry per real conversation: { who: 'Household, Ballia block', when: 'Dec 2026', said: 'Short paraphrase', learned: 'What it changed' }
      conversations: [],
    },

    gtm: {
      title: 'From a water test to a monthly swap',
      lead: 'No paid ads. Each step hands the household to someone it already knows.',
      steps: [
        { title: 'NGO testing camps', text: 'A partner NGO runs free water-testing camps.' },
        { title: 'Referral', text: 'Households above the limit are referred.' },
        { title: 'SHG doorstep sale and monthly swap', text: 'Women’s self-help groups (SHGs, NRLM) sell the puck and swap it at the door, collecting the spent puck on the same visit.' },
        { title: 'Kirana refill points', text: 'Kirana stores hold a small stock for walk-in refills.' },
        { title: 'CSR and state programmes', text: 'CSR and state programmes (JJM, state water missions) for bulk orders and subsidised units for the poorest households.' },
      ],
    },

    pricing: {
      title: 'Return the puck, pay less',
      lead: 'Planned prices. We will confirm them after final costing.',
      options: [
        { title: 'Monthly puck, old one returned', price: '₹99 ○', note: 'Also the price of the first puck.', good: true },
        { title: 'Monthly puck, no return', price: '₹149 ○', note: 'The gap is the reason to bring the spent puck back.' },
        { title: 'Filter unit', price: 'Free in the pilot', note: 'For NGO-referred households, CSR-funded. It costs us an estimated ₹104–223 ○, once.' },
      ],
      streamsTitle: 'Revenue streams',
      streams: ['Recurring monthly pucks (the core).', 'One-time filter-unit sales.', 'Subsidised bulk contracts.'],
    },

    unit: {
      title: 'Where the money goes',
      paras: [
        'We estimate that the materials for one puck cost about ₹38 ○. Silver is around ₹11 ○ of that, and at our current bench loading it would be ₹14–28 ○. Bringing it down is the biggest single saving available.',
        'In a pilot of 300 ○ homes, a year of pucks would leave about ₹70,740 ○ towards fixed costs. Grants and CSR would pay for the filter units, an estimated ₹66,900 ○.',
      ],
    },

    eol: {
      title: 'What happens to a spent puck',
      paras: [
        'Spent pucks are sealed in a return bag, QR-scanned, and aggregated at block level.',
        'The plan is to dry and shred them, then co-process them in a cement kiln at more than 1,400 °C ●, where the metals are bound into clinker.',
        'We do not have a kiln partner yet, and leaching tests on spent pucks are still to come. Our next step is a letter of interest from a cement company that already co-processes waste.',
      ],
      link: 'See the life of one puck',
    },

    advantage: {
      title: 'Know-how and network, not secret chemistry',
      text: 'The ordered-zone design, our grafting and loading process parameters, field data from Indian groundwater, and an SHG collection network that takes years to build.',
      note: 'Intellectual property: planned patent.',
    },

    competition: {
      title: 'How we compare',
      lead: 'Competitor prices are published retail figures. [[Checked 10 Nov 2026]]',
      columns: ['Option', 'Cost', 'What to know', 'Source'],
      rows: [
        ['Coir-Shield', 'Planned at ₹99 ○ a month; filter unit free in the pilot', 'Gravity-fed, no electricity. Designed for arsenic and lead. Doorstep swap and take-back.', 'This site'],
        ['Tata Swach gravity', '₹2,499–4,599 ●', 'Targets microbes, not arsenic.', '[[Smartprix|https://www.smartprix.com/water_purifiers/tata_swach-brand/price-2000_to_5000]]'],
        ['Electric RO (e.g. KENT Grand)', '₹11,899–12,499 ● plus about ₹5,000 ● a year for service', 'Needs power and pressure, wastes water.', '[[PriceBefore|https://www.pricebefore.com/kent-grand-ro-water-purifier-11119-ro-uv-uf-tds-m11903.html]]'],
        ['Community plants / AMRIT', 'A few paise per litre where a working plant exists', '25% ● of 577 ● West Bengal plants surveyed were defunct.', '[[VIT research publication|https://research.vit.ac.in/publication/million-dollar-arsenic-removal-plants-in-west-bengal-india-useful]]'],
      ],
      signal: 'Demand signal: KENT launched a non-electric gravity purifier (Gold Plus) in June 2025. [[Expert Market Research|https://www.expertmarketresearch.com/reports/india-water-purifier-market]]',
    },

    impact: {
      title: 'Beyond the water',
      items: [
        { title: 'Social', text: 'Income for SHG women who sell, deliver and collect.' },
        { title: 'Climate', text: 'No grid demand, and an agricultural-waste feedstock.' },
        { title: 'Cost per household', text: 'A year of pucks would cost a home ₹1,188 ○ at the planned price. That is about ₹0.22 ○ a litre if a puck treats its designed 450 L ○.' },
      ],
    },

    risks: {
      title: 'What could stop us, and what we are doing about it',
      items: [
        { title: 'Replacement interval', text: 'Thirty days is a maximum, not a proven capacity. Column breakthrough tests decide it, and a shorter interval would change the price.' },
        { title: 'Silver cost', text: 'Silver is the largest material cost. The loading is still being settled, so prices may still move.' },
        { title: 'Iron in field water', text: 'Zone 0 has to do its job, or Zone 1 is exhausted early and manganese can be released.' },
        { title: 'Trust', text: 'Households have no way to see the result. That is why the model starts with a test and plans a re-test guarantee.' },
      ],
    },
  },

  /* ------------------------------------------------------------------ TEAM */
  team: {
    title: 'Team — Coir-Shield',
    description: 'The Coir-Shield team from Jayshree Periwal International School, Jaipur: our story, mission, vision, values and members.',

    hero: {
      title: 'Four students and a stubborn problem',
      lead: 'We are a student team from Jayshree Periwal International School (JPIS), Jaipur.',
    },

    story: {
      title: 'Why we started',
      paras: [
        'We chose arsenic and lead in Indo-Gangetic Plain groundwater because the threat is invisible, and because the households facing it are the least likely to have power or money for a conventional purifier.',
        'We build and test the puck ourselves, and we link our sources so that readers can check us.',
      ],
    },

    // Drafts. Rewrite in the team's own words.
    mvv: {
      mission: {
        title: 'Mission',
        text: 'To put affordable, electricity-free arsenic and lead filtration within reach of households in the Indo-Gangetic Plain, using coconut waste and the people they already trust.',
      },
      vision: {
        title: 'Vision',
        text: 'A future in which no family has to choose between the water it can reach and the water it can trust.',
      },
      valuesTitle: 'Values',
      values: [
        { title: 'Evidence before claims', text: 'We say what we measured, what we read and what we are still guessing.' },
        { title: 'Honest scope', text: 'We name what the puck does not do, and why.' },
        { title: 'Design for the last mile', text: 'If it needs power, plumbing or a paid advert, it is not our design.' },
        { title: 'Finish the job', text: 'A filter is not finished until the spent puck is safely dealt with.' },
      ],
    },

    members: {
      title: 'Who we are',
      list: [
        // Optional per member: resp: '…' (responsibilities) and bio: '…'
        { name: 'Vardaan Potdar', role: 'Founder & CEO' },
        { name: 'Aradhya Tibrewalla', role: 'CTO' },
        { name: 'Swarit Garg', role: 'CFO' },
        { name: 'Ayush Agarwal', role: 'COO' },
      ],
      coachLabel: 'Mentor / teacher adviser',
      // Set to null to hide the card.
      coach: null,
      schoolLabel: 'School',
      school: 'Jayshree Periwal International School (JPIS), Jaipur',
    },

    contact: {
      title: 'Talk to us',
      text: 'Judges, mentors, SHG federations, NGOs and curious households are all welcome to write.',
      button: 'Email the team',
    },
  },

  /* -------------------------------------------------------------- PARTNERS */
  partners: {
    title: 'Partner With Us — Coir-Shield',
    description: 'NGOs can register their interest in becoming a Coir-Shield distribution partner: running water-testing camps, referring households and working with self-help groups. Prototype, not yet on sale.',

    hero: {
      title: 'Bring Coir-Shield to your district',
      lead: 'If your NGO works on water, health or livelihoods in an arsenic-affected area, we would like to hear from you.',
      notice: 'Coir-Shield is not on sale yet. Registering records your interest in a future pilot; it is not an order or a contract.',
    },

    role: {
      title: 'Where an NGO fits',
      items: [
        { title: 'Run water-testing camps', text: 'Test handpump and borewell water for free, so households learn what is in their own water.' },
        { title: 'Refer households', text: 'Offer Coir-Shield to households whose water tests above the limit.' },
        { title: 'Work with self-help groups', text: 'Connect us with SHGs who sell the puck, swap it at the door each month and collect the spent one.' },
        { title: 'Help close the loop', text: 'Support the return of spent pucks to the block aggregation point.' },
      ],
    },

    form: {
      title: 'Tell us about your organisation',
      lead: 'Fill in the form and press the button. Your email app opens with the details filled in; press send there.',
      // Optional: paste the link of an online form (for example a Google Form) to send people there instead of email.
      externalFormUrl: '',
      externalFormLabel: 'Open the registration form',
      subject: 'NGO distribution partner registration',
      fields: [
        { name: 'organisation', label: 'Organisation name', type: 'text', required: true, autocomplete: 'organization' },
        { name: 'contact', label: 'Contact person', type: 'text', required: true, autocomplete: 'name' },
        { name: 'email', label: 'Email', type: 'email', required: true, autocomplete: 'email' },
        { name: 'phone', label: 'Phone', type: 'tel', required: false, autocomplete: 'tel' },
        { name: 'area', label: 'State and districts where you work', type: 'text', required: true },
        { name: 'households', label: 'Roughly how many households you reach', type: 'text', required: false },
      ],
      rolesLabel: 'How you could take part (tick all that apply)',
      roles: ['Water-testing camps', 'Referring households', 'Linking us to SHGs', 'Puck distribution', 'Collecting spent pucks'],
      messageLabel: 'Anything else we should know',
      submit: 'Create registration email',
      requiredNote: 'Fields marked * are required.',
      privacy: 'This website does not store or send your details. They go only into the email you choose to send.',
      noEmail: 'Our address is not published yet, so your email will open without a recipient.',
    },

    next: {
      title: 'After you register',
      steps: [
        { title: 'We reply', text: 'A team member writes back to arrange a call.' },
        { title: 'We talk', text: 'We learn about your area and you see where the prototype stands, including what is not yet proven.' },
        { title: 'We plan a pilot together', text: 'Only after laboratory and column tests are done. Until then nothing is sold or distributed.' },
      ],
    },
  },
};
