/**
 * Pre-trained local Q&A knowledge base for NordSecours features +
 * optional Cloudflare Worker AI proxy integration (API keys live ONLY in Cloudflare Secrets).
 */

export const DEFAULT_CLOUDFLARE_WORKER_URL = '';

export const ASSISTANT_FAQ = [
  {
    id: 'map-offline',
    chip: {
      fr: '🗺️ Carte réelle & hors-ligne',
      en: '🗺️ Real & Offline Map',
    },
    keywords: [
      'carte', 'map', 'leaflet', 'openstreetmap', 'osm', 'hors-ligne', 'offline',
      'internet', 'reseau', 'tactique', 'tactical', 'svg', 'api', 'reelle', 'real',
    ],
    question: {
      fr: 'Comment fonctionne la carte réelle et le mode hors-ligne ?',
      en: 'How do the real map and offline mode work?',
    },
    answer: {
      fr: 'Quand vous êtes en ligne, NordSecours utilise OpenStreetMap via Leaflet (gratuit, sans clé API) avec les vraies rues et un thème sombre en Nuit Polaire. Si la connexion coupe, l’application bascule automatiquement sur la Carte Tactique SVG intégrée, mise en cache par le Service Worker (sw.js).',
      en: 'When online, NordSecours displays real streets via OpenStreetMap + Leaflet (free, no API key), with dark tiles in Polar Night mode. If your connection drops, it automatically switches to the built-in SVG Tactical Map cached by the Service Worker (sw.js).',
    },
  },
  {
    id: 'report-pin',
    chip: {
      fr: '📍 Signaler un danger / abri',
      en: '📍 Report incident / shelter',
    },
    keywords: [
      'signaler', 'signalement', 'ajouter', 'creer', 'report', 'pin', 'marqueur',
      'verglas', 'panne', 'electricite', 'abri', 'refuge', 'shelter', 'ice', 'power',
    ],
    question: {
      fr: 'Comment signaler un incident ou un abri chauffé sur la carte ?',
      en: 'How do I report an incident or heated shelter on the map?',
    },
    answer: {
      fr: 'Cliquez sur « + Signaler sur la carte », puis cliquez à l’endroit exact sur la carte. Choisissez le type (Verglas, Panne électrique, Entraide ou Abri chauffé), la gravité et les détails. Si c’est un abri, vous pouvez aussi indiquer sa capacité maximale.',
      en: 'Click "+ Report on Map", then tap the exact spot on the map. Choose the type (Black ice, Power outage, Mutual aid, or Heated shelter), severity, and details. For shelters, you can also enter max capacity.',
    },
  },
  {
    id: 'verify-trust',
    chip: {
      fr: '🛡️ Vérifier un signalement',
      en: '🛡️ Verify a report',
    },
    keywords: [
      'verifier', 'faux', 'fake', 'vrai', 'confirmer', 'confirm', 'fiable', 'confiance',
      'trust', 'signaler erreur', 'flag', 'badge', 'vote', 'abus', 'triche',
    ],
    question: {
      fr: 'Comment savoir si un signalement sur la carte est vrai ?',
      en: 'How can we verify whether a map report is true?',
    },
    answer: {
      fr: 'Trois protections existent : 1) Chaque appareil ne peut confirmer (👍) ou signaler une erreur (🚩) qu’une seule fois par point. 2) Les badges indiquent la fiabilité : ⏳ Non vérifié, 👥 Confirmé Communauté (à partir de 3 👍), ou 🛡️ Vérifié Secouristes. 3) À 3 drapeaux 🚩 sans validation officielle, le point est masqué automatiquement.',
      en: 'Three safeguards apply: 1) Each device can confirm (👍) or flag (🚩) a pin only once. 2) Trust badges show status: ⏳ Unverified, 👥 Community Confirmed (3+ 👍), or 🛡️ Verified by Responders. 3) Reports reaching 3 🚩 flags without official verification are hidden automatically.',
    },
  },
  {
    id: 'responders-hq',
    chip: {
      fr: '🚒 Accès Centre Secouristes',
      en: '🚒 Responders HQ Access',
    },
    keywords: [
      'secouriste', 'secouristes', 'responder', 'responders', 'hq', 'centre', 'code',
      'mot de passe', 'pin', 'verrou', 'citoyen', 'equipe', 'unite', 'alerte', 'bandeau',
    ],
    question: {
      fr: 'Un citoyen peut-il agir dans l’onglet Centre Secouristes ?',
      en: 'Can regular citizens use the Responders HQ tab?',
    },
    answer: {
      fr: 'Non : les commandes du Centre Secouristes sont verrouillées par un code d’accès. Seules les équipes autorisées peuvent déverrouiller le panneau pour valider (🛡️) ou rejeter (🗑️) des signalements, enregistrer des unités réelles, affecter une équipe ou diffuser une alerte officielle en haut de l’écran.',
      en: 'No: Responders HQ controls are locked behind an access code. Only authorized teams can unlock it to officially verify (🛡️) or reject (🗑️) reports, register real teams, assign units, or broadcast an official alert banner.',
    },
  },
  {
    id: 'shelter-capacity',
    chip: {
      fr: '🏠 Places en abris (−1 / +1)',
      en: '🏠 Shelter spots (−1 / +1)',
    },
    keywords: [
      'place', 'places', 'occupation', 'abri', 'abris', 'capacite', 'lits',
      'shelter', 'spots', 'check', 'arrivee', '+1', '-1',
    ],
    question: {
      fr: 'Comment fonctionne le suivi des places dans un abri chauffé ?',
      en: 'How does shelter occupancy tracking work?',
    },
    answer: {
      fr: 'Si un abri indique une capacité maximale, sa fiche affiche une barre d’occupation et le nombre de places libres. Les boutons −1 et +1 permettent d’ajuster en temps réel le nombre d’occupants sur place.',
      en: 'When a shelter has a max capacity, its card displays an occupancy bar and free spots remaining. The −1 and +1 buttons update the live headcount.',
    },
  },
  {
    id: 'country-lang-weather',
    chip: {
      fr: '🌍 Pays, villes, langues & météo',
      en: '🌍 Country, city, language & weather',
    },
    keywords: [
      'pays', 'country', 'ville', 'city', 'langue', 'language', 'meteo', 'weather',
      'temperature', 'vent', 'wind', 'ressenti', 'fahrenheit', 'celsius', 'gps', 'recherche',
    ],
    question: {
      fr: 'Comment fonctionnent le choix de pays/ville, les langues et la météo ?',
      en: 'How do country/city selection, languages, and live weather work?',
    },
    answer: {
      fr: 'Le bouton « Country » permet d’auto-détecter votre pays ou de chercher n’importe quelle ville du monde via Open-Meteo Geocoding : les numéros d’urgence (112, 911, 15, 18…), l’unité (°C/°F) et la langue par défaut s’adaptent automatiquement. Le bouton « Language » permet de changer de langue à tout moment. La météo en direct se synchronise via Open-Meteo et calcule le refroidissement éolien.',
      en: 'The "Country" button auto-detects your country or lets you search any city worldwide via Open-Meteo Geocoding: emergency numbers (911, 112, 999…), °C/°F units, and default language adapt automatically. Use "Language" anytime to switch languages. Live weather syncs via Open-Meteo and computes wind chill.',
    },
  },
  {
    id: 'sos-medical',
    chip: {
      fr: '🆘 Bouton SOS & fiche médicale',
      en: '🆘 SOS button & medical ID',
    },
    keywords: [
      'sos', 'urgence', 'emergency', 'appeler', 'numero', 'sms', 'medical',
      'fiche', 'groupe sanguin', 'allergie', 'localiser', 'coordonnees',
    ],
    question: {
      fr: 'À quoi servent le bouton SOS URGENCE et la fiche médicale ?',
      en: 'How do the Emergency SOS button and Medical ID work?',
    },
    answer: {
      fr: 'Le bouton SOS ouvre les numéros d’urgence directs du pays actif, permet de récupérer votre position GPS pour générer et copier un SMS d’urgence prêt à envoyer, et conserve votre fiche médicale (groupe sanguin, allergies, contact d’urgence) 100 % hors-ligne dans votre navigateur.',
      en: 'The SOS button shows direct emergency call links for your active country, fetches your GPS coordinates to build a ready-to-copy emergency SMS, and stores your Medical ID (blood type, allergies, contact) 100% offline in your browser.',
    },
  },
  {
    id: 'prep-aid',
    chip: {
      fr: '🧰 Checklists, 1ers secours & entraide',
      en: '🧰 Checklists, first aid & mutual aid',
    },
    keywords: [
      'checklist', 'kit', 'survie', 'premier secours', 'secours', 'hypothermie',
      'gelure', 'monoxyde', 'entraide', 'voisin', 'benevole', 'aide', 'mutual', 'aid',
    ],
    question: {
      fr: 'Que trouvent les citoyens dans Préparation et Entraide Locale ?',
      en: 'What is included in Prep & First Aid and Community Aid?',
    },
    answer: {
      fr: 'L’onglet Préparation offre des checklists (maison, véhicule, kit 72h), un simulateur de refroidissement éolien et des fiches de premiers secours hors-ligne (hypothermie, gelures, monoxyde de carbone). L’onglet Entraide Locale permet aux voisins de publier des demandes d’aide ou des offres de matériel/transport et de se coordonner.',
      en: 'Prep & First Aid includes 72h survival checklists, a wind-chill risk calculator, and offline first-aid protocols (hypothermia, frostbite, CO poisoning). Community Aid lets neighbors post urgent help requests or equipment/transport offers and match volunteers.',
    },
  },
  {
    id: 'real-data',
    chip: {
      fr: '📊 Données réelles & stockage',
      en: '📊 Real data & storage',
    },
    keywords: [
      'fictif', 'fictive', 'reel', 'reelle', 'donnee', 'donnees', 'data',
      'stockage', 'sauvegarde', 'localstorage', 'serveur', 'cloudflare', 'worker',
    ],
    question: {
      fr: 'Les données sont-elles fictives et où sont-elles stockées ?',
      en: 'Are the data fictional and where are they stored?',
    },
    answer: {
      fr: 'Aucune donnée fictive n’est affichée au démarrage : la plateforme démarre à zéro et n’affiche que les vrais signalements, abris, équipes et annonces publiés par les utilisateurs et secouristes. Les données sont sauvegardées localement (localStorage) et sur le serveur Python (/api/state) s’il est actif.',
      en: 'No fictional incidents or shelters are shown at startup: the platform starts clean and only displays real reports, shelters, teams, and mutual-aid posts published by users and responders. Data is saved in localStorage and synced to /api/state when running the Python server.',
    },
  },
];

function normalizeText(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ');
}

export function answerFromKnowledge(question, lang = 'fr') {
  const baseLang = String(lang || 'fr').startsWith('fr') ? 'fr' : 'en';
  const cleanQ = normalizeText(question).trim();
  const tokens = cleanQ.split(/\s+/).filter((w) => w.length >= 2);

  if (!tokens.length) {
    return baseLang === 'fr'
      ? 'Posez-moi une question sur NordSecours (carte réelle/hors-ligne, signalements, vérification, abris, SOS ou accès secouristes) ou cliquez sur une question rapide ci-dessus.'
      : 'Ask me any question about NordSecours (real/offline map, reporting, verification, shelters, SOS, or responder access) or tap a quick question above.';
  }

  let best = null;
  let bestScore = 0;

  for (const item of ASSISTANT_FAQ) {
    let score = 0;
    const kwNormalized = item.keywords.map(normalizeText);
    const qText = normalizeText(`${item.question.fr} ${item.question.en}`);

    for (const token of tokens) {
      if (kwNormalized.some((k) => k === token || k.includes(token) || token.includes(k))) {
        score += 3;
      } else if (qText.includes(token)) {
        score += 1;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      best = item;
    }
  }

  if (best && bestScore >= 2) {
    return best.answer[baseLang] || best.answer.fr;
  }

  return baseLang === 'fr'
    ? 'Je suis entraîné sur toutes les fonctionnalités de NordSecours : Carte réelle & hors-ligne, Signalements & vérification anti-abus (👍/🚩/🛡️), Abris (−1/+1), Centre Secouristes, Pays/Villes/Langues, SOS & Fiche médicale, Préparation et Entraide locale. Cliquez sur un sujet rapide ci-dessus ou précisez votre question !'
    : 'I am trained on all NordSecours features: Real & offline map, Reporting & anti-fake verification (👍/🚩/🛡️), Shelters (−1/+1), Responders HQ, Country/City/Language switching, SOS & Medical ID, Preparedness, and Community Aid. Tap a quick topic above or clarify your question!';
}

export async function askAssistant({ question, lang, workerUrl, context }) {
  const endpoint = String(workerUrl || DEFAULT_CLOUDFLARE_WORKER_URL || '').trim();
  if (endpoint && navigator.onLine !== false) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({ question, lang, context }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data && typeof data.answer === 'string' && data.answer.trim()) {
          return { answer: data.answer.trim(), source: 'cloudflare' };
        }
      }
    } catch {
      // Fallback transparently to local pre-trained knowledge base
    } finally {
      clearTimeout(timer);
    }
  }

  return {
    answer: answerFromKnowledge(question, lang),
    source: 'local',
  };
}
