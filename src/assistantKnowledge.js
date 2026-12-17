/**
 * Pre-trained local Q&A knowledge base for NordSecours features +
 * Cloudflare Worker backend (set DEFAULT_CLOUDFLARE_WORKER_URL below).
 */

export const DEFAULT_CLOUDFLARE_WORKER_URL = 'https://winterfest.mariejunior564.workers.dev/';

export const ASSISTANT_FAQ = [
  {
    id: 'map-offline',
    chip: {
      fr: '🗺️ Carte réelle & hors-ligne',
      en: '🗺️ Real & Offline Map',
      de: '🗺️ Echt- & Offline-Karte',
      nl: '🗺️ Echte & Offline Kaart',
      it: '🗺️ Mappa Reale & Offline',
    },
    keywords: [
      'carte', 'map', 'karte', 'kaart', 'mappa', 'leaflet', 'openstreetmap', 'osm',
      'hors-ligne', 'offline', 'internet', 'reseau', 'tactique', 'tactical', 'taktisch',
      'tattica', 'svg', 'api', 'reelle', 'real', 'echt',
    ],
    question: {
      fr: 'Comment fonctionne la carte réelle et le mode hors-ligne ?',
      en: 'How do the real map and offline mode work?',
      de: 'Wie funktionieren die echte Karte und der Offline-Modus?',
      nl: 'Hoe werken de echte kaart en de offline modus?',
      it: 'Come funzionano la mappa reale e la modalità offline?',
    },
    answer: {
      fr: 'Quand vous êtes en ligne, NordSecours utilise OpenStreetMap via Leaflet (gratuit, sans clé API) avec les vraies rues et un filtre sombre en Nuit Polaire. Si la connexion coupe, l’application bascule automatiquement sur la Carte Tactique SVG intégrée, mise en cache par le Service Worker (sw.js).',
      en: 'When online, NordSecours displays real streets via OpenStreetMap + Leaflet (free, no API key), with a dark filter in Polar Night mode. If your connection drops, it automatically switches to the built-in SVG Tactical Map cached by the Service Worker (sw.js).',
      de: 'Online zeigt NordSecours echte Straßen über OpenStreetMap + Leaflet (kostenlos, ohne API-Schlüssel), mit dunklem Filter in der Polarnacht. Bei Verbindungsabbruch wechselt die App automatisch zur integrierten SVG-Taktikkarte im Service-Worker-Cache (sw.js).',
      nl: 'Online toont NordSecours echte straten via OpenStreetMap + Leaflet (gratis, zonder API-sleutel), met een donker filter in Poolnacht. Valt de verbinding weg, dan schakelt de app automatisch over op de ingebouwde tactische SVG-kaart in de Service Worker-cache (sw.js).',
      it: 'Quando sei online, NordSecours mostra le strade reali tramite OpenStreetMap + Leaflet (gratuito, senza chiave API), con filtro scuro in Notte Polare. Senza connessione, passa automaticamente alla mappa tattica SVG integrata salvata dal Service Worker (sw.js).',
    },
  },
  {
    id: 'report-pin',
    chip: {
      fr: '📍 Signaler un danger / abri',
      en: '📍 Report incident / shelter',
      de: '📍 Gefahr / Schutzraum melden',
      nl: '📍 Gevaar / opvang melden',
      it: '📍 Segnala pericolo / rifugio',
    },
    keywords: [
      'signaler', 'signalement', 'ajouter', 'creer', 'report', 'pin', 'marqueur',
      'melden', 'meldung', 'schaden', 'verglas', 'glatteis', 'ijzel', 'ghiaccio',
      'panne', 'stromausfall', 'stroomuitval', 'blackout', 'abri', 'refuge', 'shelter',
      'schutzraum', 'opvang', 'rifugio',
    ],
    question: {
      fr: 'Comment signaler un incident ou un abri chauffé sur la carte ?',
      en: 'How do I report an incident or heated shelter on the map?',
      de: 'Wie melde ich einen Vorfall oder beheizten Schutzraum auf der Karte?',
      nl: 'Hoe meld ik een incident of verwarmde opvang op de kaart?',
      it: 'Come segnalo un incidente o un rifugio riscaldato sulla mappa?',
    },
    answer: {
      fr: 'Cliquez sur « + Signaler sur la carte », puis cliquez à l’endroit exact sur la carte. Choisissez le type (Verglas, Panne électrique, Entraide ou Abri chauffé), la gravité et les détails. Si c’est un abri, vous pouvez aussi indiquer sa capacité maximale.',
      en: 'Click "+ Report on Map", then tap the exact spot on the map. Choose the type (Black ice, Power outage, Mutual aid, or Heated shelter), severity, and details. For shelters, you can also enter max capacity.',
      de: 'Klicken Sie auf „+ Auf Karte melden“ und dann auf den genauen Ort auf der Karte. Wählen Sie Typ (Glatteis, Stromausfall, Nachbarschaftshilfe oder Wärmeraum), Schweregrad und Details. Bei Schutzräumen können Sie auch die maximale Kapazität angeben.',
      nl: 'Klik op "+ Melden op kaart" en daarna op de exacte plek op de kaart. Kies het type (IJzel, Stroomuitval, Burenhulp of Verwarmde opvang), de ernst en de details. Voor opvanglocaties kunt u ook de maximale capaciteit invullen.',
      it: 'Clicca su "+ Segnala sulla mappa" e poi sul punto esatto sulla mappa. Scegli il tipo (Ghiaccio, Blackout, Aiuto locale o Rifugio riscaldato), gravità e dettagli. Per i rifugi puoi anche inserire la capienza massima.',
    },
  },
  {
    id: 'verify-trust',
    chip: {
      fr: '🛡️ Vérifier un signalement',
      en: '🛡️ Verify a report',
      de: '🛡️ Meldung prüfen',
      nl: '🛡️ Melding verifiëren',
      it: '🛡️ Verifica segnalazione',
    },
    keywords: [
      'verifier', 'verifizieren', 'controleren', 'verifica', 'faux', 'fake', 'falsch',
      'vals', 'falso', 'vrai', 'confirmer', 'confirm', 'bestatigen', 'bevestigen',
      'conferma', 'fiable', 'confiance', 'trust', 'flag', 'badge', 'vote', 'abus',
    ],
    question: {
      fr: 'Comment savoir si un signalement sur la carte est vrai ?',
      en: 'How can we verify whether a map report is true?',
      de: 'Wie lässt sich prüfen, ob eine Kartenmeldung wahr ist?',
      nl: 'Hoe controleren we of een melding op de kaart echt is?',
      it: 'Come possiamo verificare se una segnalazione sulla mappa è vera?',
    },
    answer: {
      fr: 'Trois protections existent : 1) Chaque appareil ne peut confirmer (👍) ou signaler une erreur (🚩) qu’une seule fois par point. 2) Les badges indiquent la fiabilité : ⏳ Non vérifié, 👥 Confirmé Communauté (à partir de 3 👍), ou 🛡️ Vérifié Secouristes. 3) À 3 drapeaux 🚩 sans validation officielle, le point est masqué automatiquement.',
      en: 'Three safeguards apply: 1) Each device can confirm (👍) or flag (🚩) a pin only once. 2) Trust badges show status: ⏳ Unverified, 👥 Community Confirmed (3+ 👍), or 🛡️ Verified by Responders. 3) Reports reaching 3 🚩 flags without official verification are hidden automatically.',
      de: 'Es gibt drei Schutzmechanismen: 1) Jedes Gerät kann pro Punkt nur einmal bestätigen (👍) oder als falsch melden (🚩). 2) Vertrauens-Badges zeigen den Status: ⏳ Ungeprüft, 👥 Durch Community bestätigt (ab 3 👍) oder 🛡️ Durch Einsatzkräfte bestätigt. 3) Meldungen mit 3 🚩-Flaggen ohne offizielle Freigabe werden automatisch ausgeblendet.',
      nl: 'Er zijn drie beveiligingen: 1) Elk apparaat kan per punt maar één keer bevestigen (👍) of als foutief melden (🚩). 2) Vertrouwenslabels tonen de status: ⏳ Niet geverifieerd, 👥 Bevestigd door gemeenschap (3+ 👍) of 🛡️ Geverifieerd door hulpdiensten. 3) Meldingen met 3 🚩-vlaggen zonder officiële goedkeuring worden automatisch verborgen.',
      it: 'Esistono tre tutele: 1) Ogni dispositivo può confermare (👍) o segnalare come errato (🚩) un punto una sola volta. 2) I badge mostrano l’affidabilità: ⏳ Non verificato, 👥 Confermato dalla comunità (3+ 👍) o 🛡️ Verificato dai soccorritori. 3) Con 3 bandiere 🚩 senza convalida ufficiale, il punto viene nascosto automaticamente.',
    },
  },
  {
    id: 'responders-hq',
    chip: {
      fr: '🚒 Accès Centre Secouristes',
      en: '🚒 Responders HQ Access',
      de: '🚒 Zugang Einsatzzentrale',
      nl: '🚒 Toegang Hulpcentrale',
      it: '🚒 Accesso Centrale Soccorsi',
    },
    keywords: [
      'secouriste', 'secouristes', 'responder', 'responders', 'hq', 'centre',
      'einsatzkrafte', 'einsatzzentrale', 'hulpdiensten', 'hulpcentrale', 'soccorritori',
      'centrale', 'code', 'pin', 'verrou', 'citoyen', 'equipe', 'unite', 'alerte',
    ],
    question: {
      fr: 'Un citoyen peut-il agir dans l’onglet Centre Secouristes ?',
      en: 'Can regular citizens use the Responders HQ tab?',
      de: 'Können normale Bürger den Tab Einsatzzentrale nutzen?',
      nl: 'Kunnen burgers het tabblad Hulpcentrale gebruiken?',
      it: 'I cittadini comuni possono operare nella scheda Centrale Soccorsi?',
    },
    answer: {
      fr: 'Non : les commandes du Centre Secouristes sont verrouillées côté serveur par un code secret. Seules les équipes autorisées peuvent déverrouiller le panneau pour valider (🛡️) ou rejeter (🗑️) des signalements, enregistrer des unités réelles, affecter une équipe ou diffuser une alerte officielle en haut de l’écran.',
      en: 'No: Responders HQ controls are protected server-side behind a secret access code. Only authorized teams can unlock it to officially verify (🛡️) or reject (🗑️) reports, register real teams, assign units, or broadcast an official alert banner.',
      de: 'Nein: Die Steuerung der Einsatzzentrale ist serverseitig durch einen geheimen Zugangscode geschützt. Nur autorisierte Einsatzkräfte können Meldungen offiziell bestätigen (🛡️) oder ablehnen (🗑️), echte Einheiten registrieren, Teams zuweisen oder offizielle Warnungen senden.',
      nl: 'Nee: de bediening van de Hulpcentrale is server-side beveiligd met een geheime toegangscode. Alleen geautoriseerde teams kunnen meldingen officieel verifiëren (🛡️) of afwijzen (🗑️), echte eenheden registreren, teams toewijzen of officiële waarschuwingen uitzenden.',
      it: 'No: i comandi della Centrale Soccorsi sono protetti lato server da un codice di accesso segreto. Solo il personale autorizzato può convalidare (🛡️) o respingere (🗑️) segnalazioni, registrare squadre reali, assegnare unità o diffondere allerte ufficiali.',
    },
  },
  {
    id: 'shelter-capacity',
    chip: {
      fr: '🏠 Places en abris (−1 / +1)',
      en: '🏠 Shelter spots (−1 / +1)',
      de: '🏠 Schutzraum-Plätze (−1 / +1)',
      nl: '🏠 Opvangplaatsen (−1 / +1)',
      it: '🏠 Posti nei rifugi (−1 / +1)',
    },
    keywords: [
      'place', 'places', 'occupation', 'abri', 'abris', 'capacite', 'lits',
      'shelter', 'spots', 'belegung', 'platze', 'kapazitat', 'bezetting', 'plaatsen',
      'capienza', 'posti', '+1', '-1',
    ],
    question: {
      fr: 'Comment fonctionne le suivi des places dans un abri chauffé ?',
      en: 'How does shelter occupancy tracking work?',
      de: 'Wie funktioniert die Belegungsanzeige in einem Schutzraum?',
      nl: 'Hoe werkt het bijhouden van vrije plaatsen in een opvanglocatie?',
      it: 'Come funziona il conteggio dei posti in un rifugio riscaldato?',
    },
    answer: {
      fr: 'Si un abri indique une capacité maximale, sa fiche affiche une barre d’occupation et le nombre de places libres. Les boutons −1 et +1 permettent d’ajuster en temps réel le nombre d’occupants sur place.',
      en: 'When a shelter has a max capacity, its card displays an occupancy bar and free spots remaining. The −1 and +1 buttons update the live headcount.',
      de: 'Wenn ein Schutzraum eine maximale Kapazität hat, zeigt seine Karte einen Belegungsbalken und freie Plätze. Die Tasten −1 und +1 aktualisieren die Personenzahl live.',
      nl: 'Als een opvanglocatie een maximale capaciteit heeft, toont de kaart een bezettingsbalk en vrije plaatsen. Met −1 en +1 werkt u het aantal aanwezigen live bij.',
      it: 'Quando un rifugio indica la capienza massima, la scheda mostra la barra di occupazione e i posti liberi. I pulsanti −1 e +1 aggiornano le presenze in tempo reale.',
    },
  },
  {
    id: 'country-lang-weather',
    chip: {
      fr: '🌍 Pays, villes, langues & météo',
      en: '🌍 Country, city, language & weather',
      de: '🌍 Land, Stadt, Sprache & Wetter',
      nl: '🌍 Land, stad, taal & weer',
      it: '🌍 Paese, città, lingua & meteo',
    },
    keywords: [
      'pays', 'country', 'land', 'paese', 'ville', 'city', 'stadt', 'stad', 'citta',
      'langue', 'language', 'sprache', 'taal', 'lingua', 'meteo', 'weather', 'wetter',
      'weer', 'temperature', 'temperatur', 'vent', 'wind', 'ressenti', 'gps', 'recherche',
    ],
    question: {
      fr: 'Comment fonctionnent le choix de pays/ville, les langues et la météo ?',
      en: 'How do country/city selection, languages, and live weather work?',
      de: 'Wie funktionieren Länder-/Stadtwahl, Sprachen und Live-Wetter?',
      nl: 'Hoe werken land-/stadkeuze, talen en live weer?',
      it: 'Come funzionano scelta di paese/città, lingue e meteo in tempo reale?',
    },
    answer: {
      fr: 'Le bouton Pays permet d’auto-détecter votre pays ou de chercher n’importe quelle ville du monde : les numéros d’urgence, l’unité (°C/°F) et la langue par défaut s’adaptent automatiquement. Le bouton Langue permet de changer de langue à tout moment. La météo en direct se synchronise via Open-Meteo et calcule le refroidissement éolien.',
      en: 'The Country button auto-detects your country or lets you search any city worldwide: emergency numbers, °C/°F units, and default language adapt automatically. Use the Language button anytime to switch languages. Live weather syncs via Open-Meteo and computes wind chill.',
      de: 'Die Schaltfläche Land erkennt Ihr Land automatisch oder sucht weltweit jede Stadt: Notrufnummern, °C/°F und Standardsprache passen sich automatisch an. Über Sprache können Sie jederzeit wechseln. Das Live-Wetter synchronisiert via Open-Meteo und berechnet den Windchill.',
      nl: 'De knop Land detecteert uw land automatisch of laat u wereldwijd elke stad zoeken: alarmnummers, °C/°F en standaardtaal passen zich automatisch aan. Via Taal wisselt u op elk moment. Live weer synchroniseert via Open-Meteo en berekent de gevoelstemperatuur.',
      it: 'Il pulsante Paese rileva automaticamente il tuo paese o cerca qualsiasi città nel mondo: numeri di emergenza, unità °C/°F e lingua predefinita si adattano automaticamente. Con Lingua puoi cambiare lingua in qualsiasi momento. Il meteo live si sincronizza tramite Open-Meteo e calcola il wind chill.',
    },
  },
  {
    id: 'sos-medical',
    chip: {
      fr: '🆘 Bouton SOS & fiche médicale',
      en: '🆘 SOS button & medical ID',
      de: '🆘 SOS-Taste & Notfallpass',
      nl: '🆘 SOS-knop & medische ID',
      it: '🆘 Pulsante SOS & scheda medica',
    },
    keywords: [
      'sos', 'urgence', 'emergency', 'notruf', 'nood', 'emergenza', 'appeler',
      'numero', 'sms', 'medical', 'medisch', 'medico', 'fiche', 'notfallpass',
      'allergie', 'localiser', 'coordonnees',
    ],
    question: {
      fr: 'À quoi servent le bouton SOS URGENCE et la fiche médicale ?',
      en: 'How do the Emergency SOS button and Medical ID work?',
      de: 'Wofür sind die SOS-Notruftaste und der medizinische Notfallpass?',
      nl: 'Waarvoor dienen de Nood-SOS-knop en de medische ID?',
      it: 'A cosa servono il pulsante Emergenza SOS e la scheda medica?',
    },
    answer: {
      fr: 'Le bouton SOS ouvre les numéros d’urgence directs du pays actif, récupère votre position GPS pour générer et copier un SMS d’urgence prêt à envoyer, et conserve votre fiche médicale (groupe sanguin, allergies, contact) 100 % hors-ligne dans votre navigateur.',
      en: 'The SOS button shows direct emergency call links for your active country, fetches your GPS coordinates to build a ready-to-copy emergency SMS, and stores your Medical ID (blood type, allergies, contact) 100% offline in your browser.',
      de: 'Die SOS-Taste zeigt direkte Notrufnummern des aktiven Landes, ruft Ihre GPS-Position für eine kopierfertige Notfall-SMS ab und speichert Ihren Notfallpass (Blutgruppe, Allergien, Kontakt) 100 % offline im Browser.',
      nl: 'De SOS-knop toont directe alarmnummers voor het gekozen land, haalt uw GPS-positie op voor een kant-en-klare nood-sms en bewaart uw medische ID (bloedgroep, allergieën, contact) 100% offline in uw browser.',
      it: 'Il pulsante SOS mostra i numeri di emergenza diretti del paese attivo, recupera la posizione GPS per generare un SMS di emergenza pronto da copiare e salva la scheda medica (gruppo sanguigno, allergie, contatto) 100% offline nel browser.',
    },
  },
  {
    id: 'prep-aid',
    chip: {
      fr: '🧰 Checklists, 1ers secours & entraide',
      en: '🧰 Checklists, first aid & mutual aid',
      de: '🧰 Checklisten, Erste Hilfe & Nachbarschaft',
      nl: '🧰 Checklists, EHBO & burenhulp',
      it: '🧰 Checklist, primo soccorso & aiuto',
    },
    keywords: [
      'checklist', 'checklisten', 'kit', 'survie', 'premier secours', 'erste hilfe',
      'ehbo', 'primo soccorso', 'hypothermie', 'gelure', 'monoxyde', 'entraide',
      'nachbarschaft', 'burenhulp', 'voisin', 'aide', 'mutual', 'aid', 'aiuto',
    ],
    question: {
      fr: 'Que trouvent les citoyens dans Préparation et Entraide Locale ?',
      en: 'What is included in Prep & First Aid and Community Aid?',
      de: 'Was bieten die Bereiche Vorsorge & Erste Hilfe sowie Nachbarschaftshilfe?',
      nl: 'Wat bieden Voorbereiding & EHBO en Burenhulp?',
      it: 'Cosa offrono Preparazione & Primo Soccorso e Aiuto Locale?',
    },
    answer: {
      fr: 'L’onglet Préparation offre des checklists 72h, un calculateur de refroidissement éolien et des fiches de premiers secours hors-ligne (hypothermie, gelures, CO). L’onglet Entraide Locale permet aux voisins de publier des demandes ou offres de matériel/transport.',
      en: 'Prep & First Aid includes 72h survival checklists, a wind-chill risk calculator, and offline first-aid protocols (hypothermia, frostbite, CO). Community Aid lets neighbors post urgent requests or equipment/transport offers.',
      de: 'Vorsorge & Erste Hilfe bietet 72h-Checklisten, einen Windchill-Rechner und Offline-Notfallprotokolle (Unterkühlung, Erfrierungen, CO). In der Nachbarschaftshilfe koordinieren Nachbarn Hilfsgesuche und Angebote.',
      nl: 'Voorbereiding & EHBO bevat 72-uurschecklists, een gevoelstemperatuurcalculator en offline EHBO-protocollen (onderkoeling, bevriezing, CO). Bij Burenhulp plaatsen buren hulpvragen en aanbiedingen.',
      it: 'Preparazione & Primo Soccorso include checklist 72h, calcolatore wind chill e protocolli offline (ipotermia, congelamento, CO). In Aiuto Locale i vicini pubblicano richieste urgenti o offerte di aiuto.',
    },
  },
  {
    id: 'real-data',
    chip: {
      fr: '📊 Données réelles & voix',
      en: '📊 Real data & voice mode',
      de: '📊 Echte Daten & Sprachausgabe',
      nl: '📊 Echte gegevens & spraak',
      it: '📊 Dati reali & voce',
    },
    keywords: [
      'fictif', 'reel', 'donnee', 'data', 'daten', 'gegevens', 'dati', 'stockage',
      'localstorage', 'serveur', 'voix', 'vocal', 'ecouter', 'listen', 'horen',
      'voorlezen', 'ascolta', 'voce',
    ],
    question: {
      fr: 'Les données sont-elles réelles et comment fonctionne le mode vocal ?',
      en: 'Are the data real and how does voice readout work?',
      de: 'Sind die Daten echt und wie funktioniert die Sprachausgabe?',
      nl: 'Zijn de gegevens echt en hoe werkt de voorleesfunctie?',
      it: 'I dati sono reali e come funziona la lettura vocale?',
    },
    answer: {
      fr: 'Aucune donnée fictive n’est affichée au démarrage : tous les points et annonces proviennent de vrais utilisateurs et sont synchronisés en ligne. Les boutons « Écouter » (et l’icône 🔊 du chat) lisent les informations à voix haute directement dans la langue sélectionnée.',
      en: 'No fictional data is shown at startup: all pins and posts come from real users and sync online. The "Listen" buttons (and chat 🔊 icon) read alerts, reports, guides, and chat replies aloud in the selected language.',
      de: 'Beim Start werden keine fiktiven Daten angezeigt: Alle Meldungen stammen von echten Nutzern und werden online synchronisiert. Die „Anhören“-Schaltflächen (und 🔊 im Chat) lesen Inhalte direkt in der gewählten Sprache vor.',
      nl: 'Bij het opstarten worden geen fictieve gegevens getoond: alle meldingen komen van echte gebruikers en worden online gesynchroniseerd. De knoppen "Luisteren" (en 🔊 in de chat) lezen alles voor in de gekozen taal.',
      it: 'All’avvio non vengono mostrati dati fittizi: tutte le segnalazioni provengono da utenti reali e sono sincronizzate online. I pulsanti "Ascolta" (e 🔊 nella chat) leggono le informazioni ad alta voce nella lingua selezionata.',
    },
  },
];

const EMPTY_PROMPT_REPLY = {
  fr: 'Posez-moi une question sur NordSecours ou cliquez sur une question rapide ci-dessus.',
  en: 'Ask me any question about NordSecours or tap a quick question above.',
  de: 'Stellen Sie mir eine Frage zu NordSecours oder tippen Sie oben auf eine Schnellfrage.',
  nl: 'Stel mij een vraag over NordSecours of tik hierboven op een snelle vraag.',
  it: 'Fammi una domanda su NordSecours o tocca una domanda rapida qui sopra.',
};

const FALLBACK_REPLY = {
  fr: 'Je suis entraîné sur toutes les fonctionnalités de NordSecours : Carte réelle & hors-ligne, Signalements & vérification (👍/🚩/🛡️), Abris (−1/+1), Centre Secouristes, Pays/Villes/Langues, SOS & Fiche médicale, Préparation et Entraide locale. Cliquez sur un sujet ci-dessus ou précisez votre question !',
  en: 'I am trained on all NordSecours features: Real & offline map, Reporting & verification (👍/🚩/🛡️), Shelters (−1/+1), Responders HQ, Country/City/Language, SOS & Medical ID, Preparedness, and Community Aid. Tap a topic above or clarify your question!',
  de: 'Ich bin auf alle Funktionen von NordSecours trainiert: Echt- & Offline-Karte, Meldungen & Prüfung (👍/🚩/🛡️), Schutzräume (−1/+1), Einsatzzentrale, Land/Stadt/Sprache, SOS & Notfallpass, Vorsorge und Nachbarschaftshilfe. Tippen Sie oben auf ein Thema!',
  nl: 'Ik ben getraind op alle functies van NordSecours: Echte & offline kaart, Meldingen & verificatie (👍/🚩/🛡️), Opvang (−1/+1), Hulpcentrale, Land/Stad/Taal, SOS & Medische ID, Voorbereiding en Burenhulp. Tik hierboven op een onderwerp!',
  it: 'Sono addestrato su tutte le funzioni di NordSecours: Mappa reale & offline, Segnalazioni & verifica (👍/🚩/🛡️), Rifugi (−1/+1), Centrale Soccorsi, Paese/Città/Lingua, SOS & Scheda medica, Preparazione e Aiuto locale. Tocca un argomento qui sopra!',
};

function resolveBaseLang(lang) {
  const base = String(lang || 'en').split('-')[0].toLowerCase();
  return ['fr', 'en', 'de', 'nl', 'it'].includes(base) ? base : 'en';
}

function normalizeText(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ');
}

export function answerFromKnowledge(question, lang = 'en') {
  const baseLang = resolveBaseLang(lang);
  const cleanQ = normalizeText(question).trim();
  const tokens = cleanQ.split(/\s+/).filter((w) => w.length >= 2);

  if (!tokens.length) {
    return EMPTY_PROMPT_REPLY[baseLang];
  }

  let best = null;
  let bestScore = 0;

  for (const item of ASSISTANT_FAQ) {
    let score = 0;
    const kwNormalized = item.keywords.map(normalizeText);
    const qText = normalizeText(Object.values(item.question).join(' '));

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
    return best.answer[baseLang] || best.answer.en;
  }

  return FALLBACK_REPLY[baseLang];
}

export async function askAssistant({ question, lang, langName, context }) {
  const endpoint = String(DEFAULT_CLOUDFLARE_WORKER_URL || '').trim();
  if (endpoint && navigator.onLine !== false) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 18000);
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({ question, lang, langName, context }),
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
