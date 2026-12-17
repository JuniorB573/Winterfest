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
      center: [45.5017, -73.5673],
      riverName: { en: 'St. Lawrence River', fr: 'Fleuve Saint-Laurent' },
      riverPath: 'M -20 445 Q 250 385 500 420 T 1020 390',
      districts: [
        { x: 100, y: 95, label: { en: 'PLATEAU MONT-ROYAL', fr: 'PLATEAU MONT-ROYAL' } },
        { x: 405, y: 255, label: { en: 'DOWNTOWN', fr: 'CENTRE-VILLE' } },
        { x: 715, y: 105, label: { en: 'ROSEMONT', fr: 'ROSEMONT' } },
        { x: 390, y: 575, label: { en: 'VERDUN / SOUTH', fr: 'VERDUN / SUD' } },
      ],
    },
    numbers: [
      {
        number: '911',
        icon: '🚨',
        label: {
          en: '911 • Police / Fire / EMS',
          fr: '911 • Urgences (Police/Pompiers/SAMU)',
          de: '911 • Polizei / Feuerwehr / Rettung',
          nl: '911 • Politie / Brandweer / Ambulance',
          it: '911 • Polizia / Vigili del Fuoco / Emergenza',
        },
        primary: true,
      },
      {
        number: '811',
        icon: '🩺',
        label: { en: '811 • Health Info', fr: '811 • Info-Santé', de: '811 • Gesundheitsinfo', nl: '811 • Gezondheidsinfo', it: '811 • Info Salute' },
        primary: false,
      },
      {
        number: '211',
        icon: '🏠',
        label: { en: '211 • Cold Shelters', fr: '211 • Abris & Entraide', de: '211 • Wärmeräume', nl: '211 • Koudeopvang', it: '211 • Rifugi Freddo' },
        primary: false,
      },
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
      center: [44.9778, -93.265],
      riverName: { en: 'Mississippi River', fr: 'Fleuve Mississippi' },
      riverPath: 'M -20 390 Q 320 455 560 400 T 1020 430',
      districts: [
        { x: 110, y: 95, label: { en: 'NORTH LOOP' } },
        { x: 420, y: 255, label: { en: 'DOWNTOWN' } },
        { x: 730, y: 105, label: { en: 'NORTHEAST' } },
        { x: 390, y: 575, label: { en: 'UPTOWN / SOUTH' } },
      ],
    },
    numbers: [
      { number: '911', icon: '🚨', label: { en: '911 • Emergency', fr: '911 • Urgences', de: '911 • Notruf', nl: '911 • Noodnummer', it: '911 • Emergenza' }, primary: true },
      { number: '211', icon: '🏠', label: { en: '211 • Warming Centers', fr: '211 • Abris Grand Froid', de: '211 • Wärmezentren', nl: '211 • Warmtecentra', it: '211 • Centri Riscaldati' }, primary: false },
      { number: '988', icon: '💬', label: { en: '988 • Crisis Lifeline', fr: '988 • Ligne d’aide', de: '988 • Krisenhotline', nl: '988 • Hulplijn', it: '988 • Linea di supporto' }, primary: false },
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
      center: [45.764, 4.8357],
      riverName: { en: 'Rhône & Saône', fr: 'Rhône & Saône' },
      riverPath: 'M -20 420 Q 260 365 510 410 T 1020 380',
      districts: [
        { x: 105, y: 95, label: { en: 'CROIX-ROUSSE', fr: 'CROIX-ROUSSE' } },
        { x: 410, y: 255, label: { en: 'PRESQU’ÎLE', fr: 'PRESQU’ÎLE' } },
        { x: 725, y: 105, label: { en: 'PART-DIEU', fr: 'PART-DIEU' } },
        { x: 390, y: 575, label: { en: 'CONFLUENCE', fr: 'CONFLUENCE' } },
      ],
    },
    numbers: [
      { number: '112', icon: '📞', label: { en: '112 • EU Emergency', fr: '112 • Urgences Europe', de: '112 • EU-Notruf', nl: '112 • Europees Noodnummer', it: '112 • Emergenza UE' }, primary: true },
      { number: '15', icon: '🚑', label: { en: '15 • SAMU Medical', fr: '15 • SAMU', de: '15 • Medizinischer Notdienst', nl: '15 • Medische hulp (SAMU)', it: '15 • Emergenza Medica' }, primary: true },
      { number: '18', icon: '🚒', label: { en: '18 • Fire Dept', fr: '18 • Pompiers', de: '18 • Feuerwehr', nl: '18 • Brandweer', it: '18 • Vigili del Fuoco' }, primary: true },
      { number: '17', icon: '🚓', label: { en: '17 • Police', fr: '17 • Police', de: '17 • Polizei', nl: '17 • Politie', it: '17 • Polizia' }, primary: false },
      { number: '115', icon: '🏠', label: { en: '115 • Cold Shelter', fr: '115 • Samu Social', de: '115 • Kältehilfe', nl: '115 • Daklozen- & koudehulp', it: '115 • Accoglienza Freddo' }, primary: false },
      { number: '114', icon: '💬', label: { en: '114 • Emergency SMS', fr: '114 • SMS Urgence', de: '114 • Notfall-SMS', nl: '114 • Nood-SMS', it: '114 • SMS Emergenza' }, sms: true, primary: false },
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
      center: [50.8503, 4.3517],
      riverName: { en: 'Brussels Canal', fr: 'Canal de Bruxelles', nl: 'Kanaal van Brussel' },
      riverPath: 'M 210 -10 Q 280 280 240 650',
      districts: [
        { x: 95, y: 95, label: { en: 'LAEKEN', fr: 'LAEKEN', nl: 'LAKEN' } },
        { x: 420, y: 255, label: { en: 'PENTAGONE', fr: 'PENTAGONE', nl: 'VIJFHOEK' } },
        { x: 725, y: 105, label: { en: 'SCHAERBEEK', fr: 'SCHAERBEEK', nl: 'SCHAARBEEK' } },
        { x: 420, y: 575, label: { en: 'IXELLES / ELSENE', fr: 'IXELLES', nl: 'ELSENE' } },
      ],
    },
    numbers: [
      { number: '112', icon: '🚨', label: { en: '112 • Medical / Fire', fr: '112 • Aide médicale / Pompiers', de: '112 • Notarzt / Feuerwehr', nl: '112 • Medisch / Brandweer', it: '112 • Emergenza / Pompieri' }, primary: true },
      { number: '101', icon: '🚓', label: { en: '101 • Police', fr: '101 • Police', de: '101 • Polizei', nl: '101 • Politie', it: '101 • Polizia' }, primary: true },
      { number: '1733', icon: '🩺', label: { en: '1733 • On-call Doctor', fr: '1733 • Médecin de garde', de: '1733 • Ärztlicher Bereitschaftsdienst', nl: '1733 • Huisarts van wacht', it: '1733 • Guardia Medica' }, primary: false },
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
      center: [47.3769, 8.5417],
      riverName: { en: 'Limmat', fr: 'Limmat', de: 'Limmat', it: 'Limmat' },
      riverPath: 'M -20 430 Q 280 390 540 415 T 1020 385',
      districts: [
        { x: 105, y: 95, label: { en: 'OERLIKON', fr: 'OERLIKON', de: 'OERLIKON', it: 'OERLIKON' } },
        { x: 420, y: 255, label: { en: 'ALTSTADT', fr: 'VIEILLE VILLE', de: 'ALTSTADT', it: 'CENTRO STORICO' } },
        { x: 725, y: 105, label: { en: 'ZÜRICHBERG', fr: 'ZÜRICHBERG', de: 'ZÜRICHBERG', it: 'ZÜRICHBERG' } },
        { x: 410, y: 575, label: { en: 'ENGE / SÜD', fr: 'ENGE / SUD', de: 'ENGE / SÜD', it: 'ENGE / SUD' } },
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
      center: [55.9533, -3.1883],
      riverName: { en: 'Water of Leith' },
      riverPath: 'M -20 435 Q 260 390 520 410 T 1020 380',
      districts: [
        { x: 105, y: 95, label: { en: 'STOCKBRIDGE' } },
        { x: 420, y: 255, label: { en: 'OLD TOWN' } },
        { x: 740, y: 105, label: { en: 'LEITH' } },
        { x: 390, y: 575, label: { en: 'MORNINGSIDE' } },
      ],
    },
    numbers: [
      { number: '999', icon: '🚨', label: { en: '999 • Emergency', fr: '999 • Urgences', de: '999 • Notruf', nl: '999 • Noodnummer', it: '999 • Emergenza' }, primary: true },
      { number: '112', icon: '📞', label: { en: '112 • EU Emergency', fr: '112 • Urgences Europe', de: '112 • EU-Notruf', nl: '112 • Europees Noodnummer', it: '112 • Emergenza UE' }, primary: true },
      { number: '111', icon: '🩺', label: { en: '111 • NHS Medical', fr: '111 • Santé NHS', de: '111 • NHS-Gesundheitsdienst', nl: '111 • NHS Medische lijn', it: '111 • Servizio Medico NHS' }, primary: false },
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
      center: [45.5017, -73.5673],
      riverName: { en: 'Central River', fr: 'Rivière Centrale' },
      riverPath: 'M -20 430 Q 250 370 500 415 T 1020 390',
      districts: [
        { x: 110, y: 95, label: { en: 'NORTH DISTRICT', fr: 'QUARTIER NORD', de: 'NORDVIERTEL', nl: 'NOORD', it: 'QUARTIERE NORD' } },
        { x: 415, y: 255, label: { en: 'DOWNTOWN', fr: 'CENTRE-VILLE', de: 'ZENTRUM', nl: 'CENTRUM', it: 'CENTRO' } },
        { x: 720, y: 105, label: { en: 'EAST PLATEAU', fr: 'PLATEAU EST', de: 'OSTPLATEAU', nl: 'OOST', it: 'ALTOPIANO EST' } },
        { x: 380, y: 575, label: { en: 'SOUTH VALLEY', fr: 'VALLÉE SUD', de: 'SÜDTAL', nl: 'ZUID', it: 'VALLE SUD' } },
      ],
    },
    numbers: [
      { number: '112', icon: '📞', label: { en: '112 • International GSM', fr: '112 • Urgence internationale', de: '112 • Internationaler Notruf', nl: '112 • Internationaal noodnummer', it: '112 • Emergenza internazionale' }, primary: true },
      { number: '911', icon: '🚨', label: { en: '911 • North America', fr: '911 • Amérique du Nord', de: '911 • Nordamerika', nl: '911 • Noord-Amerika', it: '911 • Nord America' }, primary: true },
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
