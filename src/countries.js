export const LANGUAGES = {
  'en-CA': { code: 'en-CA', base: 'en', label: 'English (Canada)', nativeName: 'English (Canada)' },
  'fr-CA': { code: 'fr-CA', base: 'fr', label: 'French (Canada / Québec)', nativeName: 'Français (Canada)' },
  'en-US': { code: 'en-US', base: 'en', label: 'English (United States)', nativeName: 'English (US)' },
  'en-GB': { code: 'en-GB', base: 'en', label: 'English (United Kingdom)', nativeName: 'English (UK)' },
  'fr-FR': { code: 'fr-FR', base: 'fr', label: 'French (France)', nativeName: 'Français (France)' },
  'fr-BE': { code: 'fr-BE', base: 'fr', label: 'French (Belgium)', nativeName: 'Français (Belgique)' },
  'nl-BE': { code: 'nl-BE', base: 'nl', label: 'Dutch (Belgium)', nativeName: 'Nederlands (België)' },
  'de-CH': { code: 'de-CH', base: 'de', label: 'German (Switzerland)', nativeName: 'Deutsch (Schweiz)' },
  'fr-CH': { code: 'fr-CH', base: 'fr', label: 'French (Switzerland)', nativeName: 'Français (Suisse)' },
  'it-CH': { code: 'it-CH', base: 'it', label: 'Italian (Switzerland)', nativeName: 'Italiano (Svizzera)' },
};

export const COUNTRIES = {
  CA: {
    code: 'CA',
    flag: '🇨🇦',
    defaultLang: 'en-CA',
    languages: ['en-CA', 'fr-CA'],
    name: { en: 'Canada', fr: 'Canada', de: 'Kanada', nl: 'Canada', it: 'Canada' },
    tempUnit: 'C',
    sampleCoords: '45.5017, -73.5673',
    sampleSector: { en: 'Downtown Montreal', fr: 'Centre-ville Montréal' },
    mapProfile: {
      city: 'Montréal',
      coords: '45.50°N, 73.57°W',
      riverName: { en: 'St. Lawrence River', fr: 'Fleuve Saint-Laurent' },
      riverPath: 'M -20 445 Q 250 385 500 420 T 1020 390',
      districts: [
        { x: 100, y: 95, label: { en: 'PLATEAU MONT-ROYAL', fr: 'PLATEAU MONT-ROYAL' } },
        { x: 405, y: 255, label: { en: 'DOWNTOWN', fr: 'CENTRE-VILLE' } },
        { x: 715, y: 105, label: { en: 'ROSEMONT', fr: 'ROSEMONT' } },
        { x: 390, y: 575, label: { en: 'VERDUN / SOUTH', fr: 'VERDUN / SUD' } },
      ],
      markers: [
        {
          id: 'ca-1',
          type: 'shelter',
          title: { en: 'Claude-Robillard Warming Center', fr: 'Centre chauffé Claude-Robillard' },
          zone: { en: 'Rosemont • 1000 Émile-Journault', fr: 'Rosemont • 1000 Émile-Journault' },
          x: 750,
          y: 210,
          severity: 'info',
          status: 'open',
          description: {
            en: '24/7 heated shelter, hot meals, backup generator, and family cots.',
            fr: 'Refuge chauffé 24/7, repas chauds, génératrice et lits familiaux.',
          },
          capacityMax: 90,
          capacityUsed: 51,
          amenities: [
            { en: 'Heating', fr: 'Chauffage' },
            { en: 'Generator', fr: 'Génératrice' },
            { en: 'Hot meals', fr: 'Repas chauds' },
          ],
          confirmations: 22,
          updatedAt: { en: '6 min ago', fr: 'Il y a 6 min' },
          assignedUnit: 'Winter Taskforce',
        },
        {
          id: 'ca-2',
          type: 'ice',
          title: { en: 'Black ice — Jacques-Cartier Bridge', fr: 'Verglas — Pont Jacques-Cartier' },
          zone: { en: 'St. Lawrence Crossing • Route 134', fr: 'Traversée Saint-Laurent • Route 134' },
          x: 525,
          y: 415,
          severity: 'critical',
          status: 'in_progress',
          description: {
            en: 'Freezing rain glaze across eastbound lanes. Salt trucks dispatched.',
            fr: 'Verglas sévère voie Est. Épandeurs déployés sur place.',
          },
          confirmations: 31,
          updatedAt: { en: '3 min ago', fr: 'Il y a 3 min' },
          assignedUnit: 'Snowplow North',
        },
        {
          id: 'ca-3',
          type: 'power',
          title: { en: 'Hydro outage — Plateau Sector', fr: 'Panne Hydro — Secteur Plateau' },
          zone: { en: 'Plateau Mont-Royal • St-Denis', fr: 'Plateau Mont-Royal • Saint-Denis' },
          x: 245,
          y: 165,
          severity: 'critical',
          status: 'open',
          description: {
            en: 'Ice-laden branch snapped feeder line. ~410 homes affected.',
            fr: 'Branche givrée sur ligne électrique. ~410 foyers sans chauffage.',
          },
          confirmations: 39,
          updatedAt: { en: '11 min ago', fr: 'Il y a 11 min' },
          assignedUnit: 'Bravo-2 Power',
        },
        {
          id: 'ca-4',
          type: 'shelter',
          title: { en: 'Downtown Metro Warming Hub', fr: 'Halte-Chaleur Centre-Ville' },
          zone: { en: 'Downtown • Sainte-Catherine St', fr: 'Centre-Ville • Rue Sainte-Catherine' },
          x: 470,
          y: 295,
          severity: 'info',
          status: 'open',
          description: {
            en: 'USB charging, hot drinks, accessible entrance, pets welcome.',
            fr: 'Bornes USB, boissons chaudes, accès PMR, animaux acceptés.',
          },
          capacityMax: 65,
          capacityUsed: 34,
          amenities: [
            { en: 'Heating', fr: 'Chauffage' },
            { en: 'Pets allowed', fr: 'Animaux acceptés' },
            { en: 'Accessible', fr: 'Accès PMR' },
          ],
          confirmations: 15,
          updatedAt: { en: '14 min ago', fr: 'Il y a 14 min' },
          assignedUnit: null,
        },
        {
          id: 'ca-5',
          type: 'help',
          title: { en: 'Senior snowed in — Needs medications', fr: 'Aîné isolé — Besoin médicaments' },
          zone: { en: 'Verdun • 4th Avenue', fr: 'Verdun • 4e Avenue' },
          x: 290,
          y: 515,
          severity: 'critical',
          status: 'open',
          description: {
            en: 'Needs urgent snow clearing and pharmacy pickup.',
            fr: 'Besoin de déneigement d’accès et récupération pharmacie.',
          },
          confirmations: 8,
          updatedAt: { en: '5 min ago', fr: 'Il y a 5 min' },
          assignedUnit: 'Alpha-1 Medical',
        },
        {
          id: 'ca-6',
          type: 'responder',
          title: { en: 'Unit Alpha-1 (4x4 Cold Rescue)', fr: 'Unité Alpha-1 (Secours 4x4)' },
          zone: { en: 'Patrolling • René-Lévesque', fr: 'En patrouille • René-Lévesque' },
          x: 390,
          y: 335,
          severity: 'info',
          status: 'in_progress',
          description: {
            en: 'Equipped with thermal blankets, AED, and warming packs.',
            fr: 'Équipée couvertures thermiques, DEA et kits hypothermie.',
          },
          confirmations: 12,
          updatedAt: { en: 'Live', fr: 'En direct' },
          assignedUnit: 'Alpha-1 Medical',
        },
      ],
    },
    numbers: [
      { number: '911', icon: '🚨', label: { en: '911 • Police / Fire / EMS', fr: '911 • Urgences (Police/Pompiers/SAMU)' }, primary: true },
      { number: '811', icon: '🩺', label: { en: '811 • Health Info', fr: '811 • Info-Santé' }, primary: false },
      { number: '211', icon: '🏠', label: { en: '211 • Cold Shelters', fr: '211 • Abris & Entraide' }, primary: false },
    ],
  },

  US: {
    code: 'US',
    flag: '🇺🇸',
    defaultLang: 'en-US',
    languages: ['en-US'],
    name: { en: 'United States', fr: 'États-Unis', de: 'Vereinigte Staaten', nl: 'Verenigde Staten', it: 'Stati Uniti' },
    tempUnit: 'F',
    sampleCoords: '44.9778, -93.2650',
    sampleSector: { en: 'Downtown Minneapolis', fr: 'Centre-ville Minneapolis' },
    mapProfile: {
      city: 'Minneapolis',
      coords: '44.98°N, 93.27°W',
      riverName: { en: 'Mississippi River', fr: 'Fleuve Mississippi' },
      riverPath: 'M -20 390 Q 320 455 560 400 T 1020 430',
      districts: [
        { x: 110, y: 95, label: { en: 'NORTH LOOP' } },
        { x: 420, y: 255, label: { en: 'DOWNTOWN' } },
        { x: 730, y: 105, label: { en: 'NORTHEAST' } },
        { x: 390, y: 575, label: { en: 'UPTOWN / SOUTH' } },
      ],
      markers: [
        {
          id: 'us-1',
          type: 'shelter',
          title: { en: 'Convention Center Warming Shelter' },
          zone: { en: 'Downtown • 1301 2nd Ave S' },
          x: 470,
          y: 290,
          severity: 'info',
          status: 'open',
          description: { en: 'Heated emergency hall, cots, medical triage, and phone charging.' },
          capacityMax: 120,
          capacityUsed: 64,
          amenities: [{ en: 'Heating' }, { en: 'Generator' }, { en: 'Accessible' }],
          confirmations: 25,
          updatedAt: { en: '5 min ago' },
          assignedUnit: 'Winter Taskforce',
        },
        {
          id: 'us-2',
          type: 'ice',
          title: { en: 'Whiteout & Ice — I-35W Bridge' },
          zone: { en: 'Mississippi Crossing • Exit 17' },
          x: 545,
          y: 405,
          severity: 'critical',
          status: 'in_progress',
          description: { en: 'Multi-car spinout blocking northbound lanes. Tow & salt units on scene.' },
          confirmations: 33,
          updatedAt: { en: '2 min ago' },
          assignedUnit: 'Snowplow North',
        },
        {
          id: 'us-3',
          type: 'power',
          title: { en: 'Substation Freeze — North Loop' },
          zone: { en: 'North Loop • Washington Ave' },
          x: 230,
          y: 165,
          severity: 'critical',
          status: 'open',
          description: { en: 'Transformer tripped during -24°F wind chill. ~280 households out.' },
          confirmations: 29,
          updatedAt: { en: '10 min ago' },
          assignedUnit: 'Bravo-2 Power',
        },
        {
          id: 'us-4',
          type: 'shelter',
          title: { en: 'Northeast Library Safe Hub' },
          zone: { en: 'Northeast • Central Ave NE' },
          x: 775,
          y: 205,
          severity: 'info',
          status: 'open',
          description: { en: 'Warm drinks, Wi-Fi, and family space open until 22:00.' },
          capacityMax: 50,
          capacityUsed: 19,
          amenities: [{ en: 'Heating' }, { en: 'Backup Wi-Fi' }],
          confirmations: 9,
          updatedAt: { en: '18 min ago' },
          assignedUnit: null,
        },
        {
          id: 'us-5',
          type: 'help',
          title: { en: 'Family needs space heater & formula' },
          zone: { en: 'Uptown • Lyndale Ave S' },
          x: 310,
          y: 510,
          severity: 'critical',
          status: 'open',
          description: { en: 'Apartment heating failed. Need temporary warm shelter or heater.' },
          confirmations: 7,
          updatedAt: { en: '7 min ago' },
          assignedUnit: 'Alpha-1 Medical',
        },
      ],
    },
    numbers: [
      { number: '911', icon: '🚨', label: { en: '911 • Emergency', fr: '911 • Urgences' }, primary: true },
      { number: '211', icon: '🏠', label: { en: '211 • Warming Centers', fr: '211 • Abris Grand Froid' }, primary: false },
      { number: '988', icon: '💬', label: { en: '988 • Crisis Lifeline', fr: '988 • Ligne d’aide' }, primary: false },
    ],
  },

  FR: {
    code: 'FR',
    flag: '🇫🇷',
    defaultLang: 'fr-FR',
    languages: ['fr-FR'],
    name: { en: 'France', fr: 'France', de: 'Frankreich', nl: 'Frankrijk', it: 'Francia' },
    tempUnit: 'C',
    sampleCoords: '45.7640, 4.8357',
    sampleSector: { en: 'Lyon Downtown', fr: 'Centre-Ville Lyon' },
    mapProfile: {
      city: 'Lyon',
      coords: '45.76°N, 4.84°E',
      riverName: { en: 'Rhône & Saône', fr: 'Rhône & Saône' },
      riverPath: 'M -20 420 Q 260 365 510 410 T 1020 380',
      districts: [
        { x: 105, y: 95, label: { en: 'CROIX-ROUSSE', fr: 'CROIX-ROUSSE' } },
        { x: 410, y: 255, label: { en: 'PRESQU’ÎLE', fr: 'PRESQU’ÎLE' } },
        { x: 725, y: 105, label: { en: 'PART-DIEU', fr: 'PART-DIEU' } },
        { x: 390, y: 575, label: { en: 'CONFLUENCE', fr: 'CONFLUENCE' } },
      ],
      markers: [
        {
          id: 'fr-1',
          type: 'shelter',
          title: { en: 'Jean-Moulin Gym — Warming Center', fr: 'Gymnase Jean-Moulin — Centre Chauffé' },
          zone: { en: 'Presqu’île • 14 Rue de la Gare', fr: 'Presqu’île • 14 Rue de la Gare' },
          x: 470,
          y: 295,
          severity: 'info',
          status: 'open',
          description: {
            en: 'Backup heating active, hot drinks, USB charging, emergency beds.',
            fr: 'Chauffage de secours actif, boissons chaudes, prises USB et lits de camp.',
          },
          capacityMax: 80,
          capacityUsed: 42,
          amenities: [
            { en: 'Heating', fr: 'Chauffage' },
            { en: 'Generator', fr: 'Générateur' },
            { en: 'Accessible', fr: 'Accès PMR' },
          ],
          confirmations: 19,
          updatedAt: { en: '8 min ago', fr: 'Il y a 8 min' },
          assignedUnit: 'Winter Taskforce',
        },
        {
          id: 'fr-2',
          type: 'ice',
          title: { en: 'Critical black ice — Wilson Bridge', fr: 'Verglas critique — Pont Wilson' },
          zone: { en: 'Rhône Crossing • Axe D383', fr: 'Traversée du Rhône • Axe D383' },
          x: 525,
          y: 410,
          severity: 'critical',
          status: 'in_progress',
          description: {
            en: 'Black ice across both lanes. Detour via South Ring Road.',
            fr: 'Chaussée glacée sur les deux voies. Déviation par le périphérique Sud.',
          },
          confirmations: 27,
          updatedAt: { en: '4 min ago', fr: 'Il y a 4 min' },
          assignedUnit: 'Snowplow North',
        },
        {
          id: 'fr-3',
          type: 'power',
          title: { en: 'Enedis outage — Croix-Rousse', fr: 'Coupure Enedis — Croix-Rousse' },
          zone: { en: 'Croix-Rousse • Secteur Nord', fr: 'Croix-Rousse • Secteur Nord' },
          x: 245,
          y: 165,
          severity: 'critical',
          status: 'open',
          description: {
            en: 'Iced cable fell on transformer. ~320 homes without heat.',
            fr: 'Chute de câble givré sur transformateur. ~320 foyers sans chauffage.',
          },
          confirmations: 34,
          updatedAt: { en: '12 min ago', fr: 'Il y a 12 min' },
          assignedUnit: 'Bravo-2 Power',
        },
        {
          id: 'fr-4',
          type: 'shelter',
          title: { en: 'Part-Dieu Community Shelter', fr: 'Maison de Quartier Part-Dieu' },
          zone: { en: 'Part-Dieu • 88 Avenue Vivier', fr: 'Part-Dieu • 88 Avenue Vivier' },
          x: 775,
          y: 210,
          severity: 'info',
          status: 'open',
          description: {
            en: 'Family warming hall, pets accepted, hot meals served.',
            fr: 'Accueil familial chauffé, animaux acceptés, repas chauds.',
          },
          capacityMax: 45,
          capacityUsed: 31,
          amenities: [
            { en: 'Heating', fr: 'Chauffage' },
            { en: 'Pets allowed', fr: 'Animaux acceptés' },
          ],
          confirmations: 11,
          updatedAt: { en: '15 min ago', fr: 'Il y a 15 min' },
          assignedUnit: null,
        },
        {
          id: 'fr-5',
          type: 'help',
          title: { en: 'Isolated senior — Needs heat', fr: 'Personne âgée isolée — Besoin chauffage' },
          zone: { en: 'Croix-Rousse • Impasse des Lilas', fr: 'Croix-Rousse • Impasse des Lilas' },
          x: 185,
          y: 255,
          severity: 'critical',
          status: 'open',
          description: {
            en: 'Mr. Bernard (82) stranded without auxiliary heat.',
            fr: 'M. Bernard (82 ans) bloqué sans chauffage d’appoint ni traitement.',
          },
          confirmations: 6,
          updatedAt: { en: '6 min ago', fr: 'Il y a 6 min' },
          assignedUnit: 'Alpha-1 Medical',
        },
        {
          id: 'fr-6',
          type: 'responder',
          title: { en: 'SAMU / Pompiers Alpha-1', fr: 'Unité Mobile Alpha-1 (SAMU / Grand Froid)' },
          zone: { en: 'On patrol • Avenue Jean-Jaurès', fr: 'En patrouille • Avenue Jean-Jaurès' },
          x: 390,
          y: 335,
          severity: 'info',
          status: 'in_progress',
          description: {
            en: '4x4 rescue unit with thermal blankets and hypothermia kit.',
            fr: 'Équipe 4x4 avec couvertures chauffantes et kit hypothermie.',
          },
          confirmations: 14,
          updatedAt: { en: 'Live', fr: 'En direct' },
          assignedUnit: 'Alpha-1 Medical',
        },
      ],
    },
    numbers: [
      { number: '112', icon: '📞', label: { en: '112 • EU Emergency', fr: '112 • Urgences Europe' }, primary: true },
      { number: '15', icon: '🚑', label: { en: '15 • SAMU Medical', fr: '15 • SAMU' }, primary: true },
      { number: '18', icon: '🚒', label: { en: '18 • Fire Dept', fr: '18 • Pompiers' }, primary: true },
      { number: '17', icon: '🚓', label: { en: '17 • Police', fr: '17 • Police' }, primary: false },
      { number: '115', icon: '🏠', label: { en: '115 • Cold Shelter', fr: '115 • Samu Social' }, primary: false },
      { number: '114', icon: '💬', label: { en: '114 • Emergency SMS', fr: '114 • SMS Urgence' }, sms: true, primary: false },
    ],
  },

  BE: {
    code: 'BE',
    flag: '🇧🇪',
    defaultLang: 'fr-BE',
    languages: ['fr-BE', 'nl-BE', 'de-CH'],
    name: { en: 'Belgium', fr: 'Belgique', de: 'Belgien', nl: 'België', it: 'Belgio' },
    tempUnit: 'C',
    sampleCoords: '50.8503, 4.3517',
    sampleSector: { en: 'Brussels Center', fr: 'Bruxelles Centre', nl: 'Brussel Centrum' },
    mapProfile: {
      city: 'Bruxelles / Brussel',
      coords: '50.85°N, 4.35°E',
      riverName: { en: 'Brussels Canal', fr: 'Canal de Bruxelles', nl: 'Kanaal van Brussel' },
      riverPath: 'M 210 -10 Q 280 280 240 650',
      districts: [
        { x: 95, y: 95, label: { en: 'LAEKEN', fr: 'LAEKEN', nl: 'LAKEN' } },
        { x: 420, y: 255, label: { en: 'PENTAGONE', fr: 'PENTAGONE', nl: 'VIJFHOEK' } },
        { x: 725, y: 105, label: { en: 'SCHAERBEEK', fr: 'SCHAERBEEK', nl: 'SCHAARBEEK' } },
        { x: 420, y: 575, label: { en: 'IXELLES / ELSENE', fr: 'IXELLES', nl: 'ELSENE' } },
      ],
      markers: [
        {
          id: 'be-1',
          type: 'shelter',
          title: { en: 'Palais du Midi Warming Shelter', fr: 'Abri Chauffé Palais du Midi', nl: 'Verwarmde Opvang Zuidpaleis' },
          zone: { en: 'Pentagone • Rue Roger van der Weyden', fr: 'Pentagone • Rue Roger van der Weyden', nl: 'Vijfhoek • Zuidstraat' },
          x: 470,
          y: 295,
          severity: 'info',
          status: 'open',
          description: {
            en: 'Heated shelter open 24/7 with warm soup and medical team.',
            fr: 'Refuge chauffé 24h/24 avec soupe chaude et équipe médicale.',
            nl: '24/7 verwarmde opvang met warme soep en medisch team.',
          },
          capacityMax: 75,
          capacityUsed: 38,
          amenities: [
            { en: 'Heating', fr: 'Chauffage', nl: 'Verwarming' },
            { en: 'Hot meals', fr: 'Repas chauds', nl: 'Warme maaltijden' },
          ],
          confirmations: 16,
          updatedAt: { en: '9 min ago', fr: 'Il y a 9 min', nl: '9 min geleden' },
          assignedUnit: 'Winter Taskforce',
        },
        {
          id: 'be-2',
          type: 'ice',
          title: { en: 'Black ice — Van Praet Bridge', fr: 'Verglas — Pont Van Praet', nl: 'IJzel — Van Praetbrug' },
          zone: { en: 'Laeken • Canal Axis', fr: 'Laeken • Axe du Canal', nl: 'Laken • Kanaalas' },
          x: 250,
          y: 170,
          severity: 'critical',
          status: 'in_progress',
          description: {
            en: 'Freezing mist on bridge deck. Salt spreading active.',
            fr: 'Brouillard givrant sur le tablier. Salage en cours.',
            nl: 'Aanvriezende mist op brugdek. Strooiwagen actief.',
          },
          confirmations: 21,
          updatedAt: { en: '5 min ago', fr: 'Il y a 5 min', nl: '5 min geleden' },
          assignedUnit: 'Snowplow North',
        },
        {
          id: 'be-3',
          type: 'power',
          title: { en: 'Grid outage — Schaerbeek', fr: 'Panne Sibelga — Schaerbeek', nl: 'Stroomuitval — Schaarbeek' },
          zone: { en: 'Schaerbeek • Josaphat', fr: 'Schaerbeek • Josaphat', nl: 'Schaarbeek • Josaphat' },
          x: 760,
          y: 195,
          severity: 'critical',
          status: 'open',
          description: {
            en: 'Feeder fault affecting 210 apartments.',
            fr: 'Panne de poste affectant 210 logements.',
            nl: 'Stroomstoring bij 210 woningen.',
          },
          confirmations: 18,
          updatedAt: { en: '14 min ago', fr: 'Il y a 14 min', nl: '14 min geleden' },
          assignedUnit: 'Bravo-2 Power',
        },
      ],
    },
    numbers: [
      { number: '112', icon: '🚨', label: { en: '112 • Medical / Fire', fr: '112 • Aide médicale / Pompiers', nl: '112 • Medisch / Brandweer' }, primary: true },
      { number: '101', icon: '🚓', label: { en: '101 • Police', fr: '101 • Police', nl: '101 • Politie' }, primary: true },
      { number: '1733', icon: '🩺', label: { en: '1733 • On-call Doctor', fr: '1733 • Médecin de garde', nl: '1733 • Huisarts van wacht' }, primary: false },
    ],
  },

  CH: {
    code: 'CH',
    flag: '🇨🇭',
    defaultLang: 'de-CH',
    languages: ['de-CH', 'fr-CH', 'it-CH'],
    name: { en: 'Switzerland', fr: 'Suisse', de: 'Schweiz', nl: 'Zwitserland', it: 'Svizzera' },
    tempUnit: 'C',
    sampleCoords: '47.3769, 8.5417',
    sampleSector: { en: 'Zurich Center', fr: 'Zurich Centre', de: 'Zürich Zentrum', it: 'Zurigo Centro' },
    mapProfile: {
      city: 'Zürich / Genève',
      coords: '47.38°N, 8.54°E',
      riverName: { en: 'Limmat', fr: 'Limmat', de: 'Limmat', it: 'Limmat' },
      riverPath: 'M -20 430 Q 280 390 540 415 T 1020 385',
      districts: [
        { x: 105, y: 95, label: { en: 'OERLIKON', fr: 'OERLIKON', de: 'OERLIKON', it: 'OERLIKON' } },
        { x: 420, y: 255, label: { en: 'ALTSTADT', fr: 'VIEILLE VILLE', de: 'ALTSTADT', it: 'CENTRO STORICO' } },
        { x: 725, y: 105, label: { en: 'ZÜRICHBERG', fr: 'ZÜRICHBERG', de: 'ZÜRICHBERG', it: 'ZÜRICHBERG' } },
        { x: 410, y: 575, label: { en: 'ENGE / SÜD', fr: 'ENGE / SUD', de: 'ENGE / SÜD', it: 'ENGE / SUD' } },
      ],
      markers: [
        {
          id: 'ch-1',
          type: 'shelter',
          title: { en: 'Civil Protection Bunker Shelter', fr: 'Abri Protection Civile Chauffé', de: 'Zivilschutzanlage Wärmeraum', it: 'Rifugio Protezione Civile' },
          zone: { en: 'Altstadt • Bahnhofquai', fr: 'Vieille Ville • Bahnhofquai', de: 'Altstadt • Bahnhofquai', it: 'Centro • Bahnhofquai' },
          x: 470,
          y: 295,
          severity: 'info',
          status: 'open',
          description: {
            en: 'Heated civil defense shelter with cots, tea, and emergency power.',
            fr: 'Abri PC chauffé avec lits, thé chaud et alimentation de secours.',
            de: 'Beheizte Zivilschutzanlage mit Feldbetten, Tee und Notstrom.',
            it: 'Rifugio riscaldato con brande, tè caldo e generatore.',
          },
          capacityMax: 100,
          capacityUsed: 36,
          amenities: [
            { en: 'Heating', fr: 'Chauffage', de: 'Heizung', it: 'Riscaldamento' },
            { en: 'Generator', fr: 'Générateur', de: 'Notstrom', it: 'Generatore' },
          ],
          confirmations: 18,
          updatedAt: { en: '7 min ago', fr: 'Il y a 7 min', de: 'vor 7 Min.', it: '7 min fa' },
          assignedUnit: 'Winter Taskforce',
        },
        {
          id: 'ch-2',
          type: 'ice',
          title: { en: 'Heavy snowdrift — Hardbrücke', fr: 'Congères & verglas — Hardbrücke', de: 'Schneeverwehung — Hardbrücke', it: 'Ghiaccio critico — Hardbrücke' },
          zone: { en: 'Limmat Crossing • Route 1', fr: 'Traversée Limmat • Route 1', de: 'Limmat-Übergang • Route 1', it: 'Ponte Limmat • Strada 1' },
          x: 525,
          y: 410,
          severity: 'critical',
          status: 'in_progress',
          description: {
            en: 'Slippery ramp, snowplows clearing both lanes.',
            fr: 'Rampe glissante, chasse-neige en action.',
            de: 'Rutschige Rampe, Räumfahrzeuge im Einsatz.',
            it: 'Rampa ghiacciata, spazzaneve in azione.',
          },
          confirmations: 24,
          updatedAt: { en: '3 min ago', fr: 'Il y a 3 min', de: 'vor 3 Min.', it: '3 min fa' },
          assignedUnit: 'Snowplow North',
        },
        {
          id: 'ch-3',
          type: 'responder',
          title: { en: 'Rega / Alpine Rescue Team', fr: 'Équipe Rega / Secours Alpin', de: 'Rega / Alpine Rettungseinheit', it: 'Squadra Rega / Soccorso Alpino' },
          zone: { en: 'Zürichberg Helipad', fr: 'Héliport Zürichberg', de: 'Zürichberg Helipad', it: 'Eliporto Zürichberg' },
          x: 755,
          y: 190,
          severity: 'info',
          status: 'in_progress',
          description: {
            en: 'Ready for cold-weather medical evacuation.',
            fr: 'Prête pour évacuation médicale grand froid.',
            de: 'Bereit für medizinische Winterevakuierung.',
            it: 'Pronta per evacuazione medica invernale.',
          },
          confirmations: 11,
          updatedAt: { en: 'Live', fr: 'En direct', de: 'Live', it: 'In diretta' },
          assignedUnit: 'Alpha-1 Medical',
        },
      ],
    },
    numbers: [
      { number: '112', icon: '📞', label: { en: '112 • Emergency', fr: '112 • Urgences', de: '112 • Notruf', it: '112 • Emergenza' }, primary: true },
      { number: '144', icon: '🚑', label: { en: '144 • Ambulance', fr: '144 • Ambulance', de: '144 • Sanität', it: '144 • Ambulanza' }, primary: true },
      { number: '118', icon: '🚒', label: { en: '118 • Fire Dept', fr: '118 • Pompiers', de: '118 • Feuerwehr', it: '118 • Pompieri' }, primary: true },
      { number: '117', icon: '🚓', label: { en: '117 • Police', fr: '117 • Police', de: '117 • Polizei', it: '117 • Polizia' }, primary: false },
      { number: '1414', icon: '🚁', label: { en: '1414 • Rega Rescue', fr: '1414 • Rega Secours', de: '1414 • Rega Bergrettung', it: '1414 • Rega Soccorso' }, primary: false },
    ],
  },

  GB: {
    code: 'GB',
    flag: '🇬🇧',
    defaultLang: 'en-GB',
    languages: ['en-GB'],
    name: { en: 'United Kingdom', fr: 'Royaume-Uni', de: 'Vereinigtes Königreich', nl: 'Verenigd Koninkrijk', it: 'Regno Unito' },
    tempUnit: 'C',
    sampleCoords: '55.9533, -3.1883',
    sampleSector: { en: 'Edinburgh Center', fr: 'Centre Édimbourg' },
    mapProfile: {
      city: 'Edinburgh',
      coords: '55.95°N, 3.19°W',
      riverName: { en: 'Water of Leith' },
      riverPath: 'M -20 435 Q 260 390 520 410 T 1020 380',
      districts: [
        { x: 105, y: 95, label: { en: 'STOCKBRIDGE' } },
        { x: 420, y: 255, label: { en: 'OLD TOWN' } },
        { x: 740, y: 105, label: { en: 'LEITH' } },
        { x: 390, y: 575, label: { en: 'MORNINGSIDE' } },
      ],
      markers: [
        {
          id: 'gb-1',
          type: 'shelter',
          title: { en: 'Meadowbank Warm Hub' },
          zone: { en: 'Leith • London Road' },
          x: 750,
          y: 210,
          severity: 'info',
          status: 'open',
          description: { en: 'Heated community hall with hot tea, charging points, and blankets.' },
          capacityMax: 70,
          capacityUsed: 29,
          amenities: [{ en: 'Heating' }, { en: 'Hot water' }, { en: 'Accessible' }],
          confirmations: 14,
          updatedAt: { en: '10 min ago' },
          assignedUnit: 'Winter Taskforce',
        },
        {
          id: 'gb-2',
          type: 'ice',
          title: { en: 'Severe sheet ice — North Bridge' },
          zone: { en: 'Old Town • A7' },
          x: 525,
          y: 410,
          severity: 'critical',
          status: 'in_progress',
          description: { en: 'Gritters deployed; buses diverted via Waverley.' },
          confirmations: 22,
          updatedAt: { en: '4 min ago' },
          assignedUnit: 'Snowplow North',
        },
        {
          id: 'gb-3',
          type: 'power',
          title: { en: 'Power outage — Stockbridge' },
          zone: { en: 'Stockbridge • Raeburn Pl' },
          x: 245,
          y: 165,
          severity: 'critical',
          status: 'open',
          description: { en: 'Overhead line fault in freezing gale; 190 homes affected.' },
          confirmations: 17,
          updatedAt: { en: '13 min ago' },
          assignedUnit: 'Bravo-2 Power',
        },
      ],
    },
    numbers: [
      { number: '999', icon: '🚨', label: { en: '999 • Emergency', fr: '999 • Urgences' }, primary: true },
      { number: '112', icon: '📞', label: { en: '112 • EU Emergency', fr: '112 • Urgences Europe' }, primary: true },
      { number: '111', icon: '🩺', label: { en: '111 • NHS Medical', fr: '111 • Santé NHS' }, primary: false },
    ],
  },

  INTL: {
    code: 'INTL',
    flag: '🌍',
    defaultLang: 'en-GB',
    languages: ['en-CA', 'en-US', 'en-GB', 'fr-FR', 'fr-CA', 'fr-BE', 'fr-CH', 'de-CH', 'nl-BE', 'it-CH'],
    name: { en: 'International / Other', fr: 'International / Autre', de: 'International / Andere', nl: 'Internationaal / Overige', it: 'Internazionale / Altro' },
    tempUnit: 'C',
    sampleCoords: '45.5017, -73.5673',
    sampleSector: { en: 'Downtown Sector', fr: 'Secteur Centre-Ville' },
    mapProfile: {
      city: 'Global Winter Grid',
      coords: 'Standard Grid',
      riverName: { en: 'Central River', fr: 'Rivière Centrale' },
      riverPath: 'M -20 430 Q 250 370 500 415 T 1020 390',
      districts: [
        { x: 110, y: 95, label: { en: 'NORTH DISTRICT', fr: 'QUARTIER NORD', de: 'NORDVIERTEL', nl: 'NOORD', it: 'QUARTIERE NORD' } },
        { x: 415, y: 255, label: { en: 'DOWNTOWN', fr: 'CENTRE-VILLE', de: 'ZENTRUM', nl: 'CENTRUM', it: 'CENTRO' } },
        { x: 720, y: 105, label: { en: 'EAST PLATEAU', fr: 'PLATEAU EST', de: 'OSTPLATEAU', nl: 'OOST', it: 'ALTOPIANO EST' } },
        { x: 380, y: 575, label: { en: 'SOUTH VALLEY', fr: 'VALLÉE SUD', de: 'SÜDTAL', nl: 'ZUID', it: 'VALLE SUD' } },
      ],
      markers: null, // Uses INITIAL_MARKERS fallback
    },
    numbers: [
      { number: '112', icon: '📞', label: { en: '112 • International GSM', fr: '112 • Urgence internationale' }, primary: true },
      { number: '911', icon: '🚨', label: { en: '911 • North America', fr: '911 • Amérique du Nord' }, primary: true },
    ],
  },
};

export function detectCountryFromBrowser() {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    const lang = (navigator.language || '').toUpperCase();

    if (tz.includes('Paris')) return 'FR';
    if (tz.includes('Brussels')) return 'BE';
    if (tz.includes('Zurich') || tz.includes('Geneva')) return 'CH';
    if (tz.includes('London')) return 'GB';
    if (
      tz.includes('Toronto') ||
      tz.includes('Montreal') ||
      tz.includes('Vancouver') ||
      tz.includes('Winnipeg') ||
      tz.includes('Edmonton') ||
      tz.includes('Halifax')
    ) {
      return 'CA';
    }
    if (tz.startsWith('America/') && (lang.includes('-US') || tz.includes('New_York') || tz.includes('Chicago') || tz.includes('Denver') || tz.includes('Los_Angeles'))) {
      return 'US';
    }

    const parts = lang.split('-');
    const region = parts[1];
    if (region && COUNTRIES[region]) return region;
    if (parts[0] === 'FR') return 'FR';
    if (parts[0] === 'DE') return 'CH';
  } catch {
    // Fallback below
  }
  return 'CA';
}

export function guessCountryFromCoords(lat, lon) {
  if (lat >= 41.5 && lat <= 83 && lon >= -141 && lon <= -52) {
    return lat >= 45 || (lat >= 41.7 && lon >= -83 && lon <= -74) ? 'CA' : 'US';
  }
  if (lat >= 24 && lat <= 49.5 && lon >= -125 && lon <= -66) return 'US';
  if (lat >= 49.5 && lat <= 51.6 && lon >= 2.5 && lon <= 6.4) return 'BE';
  if (lat >= 45.8 && lat <= 47.9 && lon >= 5.9 && lon <= 10.5) return 'CH';
  if (lat >= 41.3 && lat <= 51.1 && lon >= -5.2 && lon <= 9.6) return 'FR';
  if (lat >= 49.8 && lat <= 60.9 && lon >= -8.6 && lon <= 1.8) return 'GB';
  return 'INTL';
}

export function formatTemp(tempC, countryCode) {
  const country = COUNTRIES[countryCode] || COUNTRIES.CA;
  if (country.tempUnit === 'F') {
    const tempF = Math.round((tempC * 9) / 5 + 32);
    return `${tempF}°F (${tempC}°C)`;
  }
  return `${tempC}°C`;
}
