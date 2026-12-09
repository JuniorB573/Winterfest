export const MARKER_TYPES = {
  shelter: {
    id: 'shelter',
    label: { en: 'Heated shelter', fr: 'Abri chauffé' },
    icon: '🏠',
    color: '#059669',
    badgeClass: 'badge--success',
  },
  ice: {
    id: 'ice',
    label: { en: 'Black ice / Blocked road', fr: 'Verglas / Route bloquée' },
    icon: '🧊',
    color: '#d97706',
    badgeClass: 'badge--warning',
  },
  power: {
    id: 'power',
    label: { en: 'Power outage', fr: 'Coupure électrique' },
    icon: '⚡',
    color: '#dc2626',
    badgeClass: 'badge--danger',
  },
  help: {
    id: 'help',
    label: { en: 'Mutual aid needed', fr: "Besoin d'entraide" },
    icon: '🤝',
    color: '#7c3aed',
    badgeClass: 'badge--purple',
  },
  responder: {
    id: 'responder',
    label: { en: 'Responder unit', fr: 'Équipe de secours' },
    icon: '🚒',
    color: '#0284c7',
    badgeClass: 'badge--info',
  },
};

export const INITIAL_MARKERS = [
  {
    id: 'm-1',
    type: 'shelter',
    title: {
      en: 'Jean-Moulin Gym — Warming Center',
      fr: 'Gymnase Jean-Moulin — Centre Chauffé',
    },
    zone: {
      en: 'Downtown • 14 Station St',
      fr: 'Centre-Ville • 14 Rue de la Gare',
    },
    x: 470,
    y: 295,
    severity: 'info',
    status: 'open',
    description: {
      en: 'Backup heating active, hot drinks, USB charging stations, and emergency cots.',
      fr: 'Chauffage de secours actif, boissons chaudes, prises de recharge USB et lits de camp.',
    },
    capacityMax: 80,
    capacityUsed: 42,
    amenities: [
      { en: 'Heating', fr: 'Chauffage' },
      { en: 'Generator', fr: 'Générateur' },
      { en: 'Hot water', fr: 'Eau chaude' },
      { en: 'Accessible', fr: 'Accès PMR' },
      { en: 'Phone charging', fr: 'Recharge téléphone' },
    ],
    confirmations: 19,
    updatedAt: { en: '8 min ago', fr: 'Il y a 8 min' },
    assignedUnit: 'Winter Taskforce',
  },
  {
    id: 'm-2',
    type: 'shelter',
    title: {
      en: 'East Plateau Community Center',
      fr: 'Maison de Quartier Plateau Est',
    },
    zone: {
      en: 'East Plateau • 88 Pine Ave',
      fr: 'Plateau Est • 88 Avenue des Sapins',
    },
    x: 780,
    y: 210,
    severity: 'info',
    status: 'open',
    description: {
      en: 'Heated family shelter. Pets welcome in carriers or on a leash.',
      fr: 'Point d’accueil familial chauffé. Animaux de compagnie acceptés en cage/laisse.',
    },
    capacityMax: 45,
    capacityUsed: 31,
    amenities: [
      { en: 'Heating', fr: 'Chauffage' },
      { en: 'Pets allowed', fr: 'Animaux acceptés' },
      { en: 'Hot meals', fr: 'Repas chauds' },
      { en: 'First aid post', fr: 'Infirmerie' },
    ],
    confirmations: 11,
    updatedAt: { en: '15 min ago', fr: 'Il y a 15 min' },
    assignedUnit: null,
  },
  {
    id: 'm-3',
    type: 'ice',
    title: {
      en: 'Critical black ice — St-Laurent Bridge',
      fr: 'Verglas critique — Pont Saint-Laurent',
    },
    zone: {
      en: 'St-Laurent Bridge • Highway D14',
      fr: 'Pont Saint-Laurent • Axe D14',
    },
    x: 525,
    y: 410,
    severity: 'critical',
    status: 'in_progress',
    description: {
      en: 'Sheet ice across both lanes. 2 vehicles stranded; detour via South Bypass.',
      fr: 'Chaussée totalement glacée sur les deux voies. 2 véhicules immobilisés, déviation par la rocade Sud.',
    },
    confirmations: 27,
    updatedAt: { en: '4 min ago', fr: 'Il y a 4 min' },
    assignedUnit: 'Snowplow North',
  },
  {
    id: 'm-4',
    type: 'power',
    title: {
      en: 'Grid power outage — North District',
      fr: 'Panne réseau électrique — Quartier Nord',
    },
    zone: {
      en: 'North District • Maple Sector',
      fr: 'Quartier Nord • Secteur Les Érables',
    },
    x: 245,
    y: 165,
    severity: 'critical',
    status: 'open',
    description: {
      en: 'Iced cable fell on transformer. ~320 homes without heating since 03:40.',
      fr: 'Chute de câble givré sur transformateur. Environ 320 foyers sans chauffage depuis 03h40.',
    },
    confirmations: 34,
    updatedAt: { en: '12 min ago', fr: 'Il y a 12 min' },
    assignedUnit: 'Bravo-2 Power',
  },
  {
    id: 'm-5',
    type: 'ice',
    title: {
      en: 'Tree downed by heavy snow',
      fr: 'Arbre tombé sous le poids de la neige',
    },
    zone: {
      en: 'South Valley • Mill Road',
      fr: 'Vallée Sud • Chemin du Moulin',
    },
    x: 310,
    y: 515,
    severity: 'moderate',
    status: 'open',
    description: {
      en: 'Road blocked uphill toward clinic. Impassable for standard vehicles.',
      fr: 'Voie bloquée sur la montée vers la clinique. Passage impossible pour véhicules légers.',
    },
    confirmations: 9,
    updatedAt: { en: '22 min ago', fr: 'Il y a 22 min' },
    assignedUnit: null,
  },
  {
    id: 'm-6',
    type: 'help',
    title: {
      en: 'Isolated senior — Needs heat & meds',
      fr: 'Personne âgée isolée — Besoin chauffage/courses',
    },
    zone: {
      en: 'North District • Lilac Lane',
      fr: 'Quartier Nord • Impasse des Lilas',
    },
    x: 185,
    y: 255,
    severity: 'critical',
    status: 'open',
    description: {
      en: 'Mr. Bernard (82) stranded with no backup heat or prescription refill. Snowed-in driveway.',
      fr: 'M. Bernard (82 ans) bloqué sans chauffage d’appoint ni traitement renouvelé. Allée enneigée.',
    },
    confirmations: 6,
    updatedAt: { en: '6 min ago', fr: 'Il y a 6 min' },
    assignedUnit: 'Alpha-1 Medical',
  },
  {
    id: 'm-7',
    type: 'responder',
    title: {
      en: 'Mobile Unit Alpha-1 (Medical & Cold)',
      fr: 'Unité Mobile Alpha-1 (Médical & Grand Froid)',
    },
    zone: {
      en: 'On patrol • Central Ave',
      fr: 'En patrouille • Avenue Centrale',
    },
    x: 390,
    y: 335,
    severity: 'info',
    status: 'in_progress',
    description: {
      en: '4x4 team equipped with thermal blankets, AED, and hypothermia stabilization kit.',
      fr: 'Équipe équipée 4x4, couvertures chauffantes, défibrillateur et kit hypothermie.',
    },
    confirmations: 14,
    updatedAt: { en: 'Live', fr: 'En direct' },
    assignedUnit: 'Alpha-1 Medical',
  },
  {
    id: 'm-8',
    type: 'shelter',
    title: {
      en: 'Public Library & South Warm Hub',
      fr: 'Médiathèque & Relais Chaud Sud',
    },
    zone: {
      en: 'South Valley • City Hall Square',
      fr: 'Vallée Sud • Place de la Mairie',
    },
    x: 685,
    y: 500,
    severity: 'info',
    status: 'open',
    description: {
      en: 'Heated hall with backup satellite Wi-Fi and family area.',
      fr: 'Salle chauffée avec Wi-Fi de secours par satellite et espace enfants.',
    },
    capacityMax: 60,
    capacityUsed: 18,
    amenities: [
      { en: 'Heating', fr: 'Chauffage' },
      { en: 'Backup Wi-Fi', fr: 'Wi-Fi secours' },
      { en: 'Drinking water', fr: 'Eau potable' },
      { en: 'Accessible', fr: 'Accès PMR' },
    ],
    confirmations: 8,
    updatedAt: { en: '30 min ago', fr: 'Il y a 30 min' },
    assignedUnit: null,
  },
];

export const INITIAL_CHECKLISTS = {
  home: {
    label: { en: 'Home & Power Outage', fr: 'Maison & Panne électrique' },
    icon: '🏡',
    items: [
      {
        id: 'h1',
        text: {
          en: 'Drinking water stored (3 L / person / day for 72h)',
          fr: 'Eau potable stockée (3 L / personne / jour pour 72h)',
        },
        checked: true,
      },
      {
        id: 'h2',
        text: {
          en: 'Power banks charged to 100% for phones',
          fr: 'Batteries externes chargées à 100 % pour téléphones',
        },
        checked: true,
      },
      {
        id: 'h3',
        text: {
          en: 'Headlamps / crank flashlights and spare batteries',
          fr: 'Lampes frontales / dynamo et piles de rechange',
        },
        checked: false,
      },
      {
        id: 'h4',
        text: {
          en: 'Emergency thermal blankets & layered winter clothing',
          fr: 'Couvertures de survie & vêtements thermiques en couches',
        },
        checked: true,
      },
      {
        id: 'h5',
        text: {
          en: 'Carbon monoxide (CO) detector tested',
          fr: 'Détecteur de monoxyde de carbone (CO) testé',
        },
        checked: false,
      },
      {
        id: 'h6',
        text: {
          en: 'No-cook food supply (canned food, nuts, energy bars)',
          fr: 'Aliments sans cuisson (conserves, fruits secs, barres)',
        },
        checked: false,
      },
      {
        id: 'h7',
        text: {
          en: 'Designated warm room sealed against drafts',
          fr: 'Pièce refuge identifiée et calfeutrée contre les courants d’air',
        },
        checked: false,
      },
    ],
  },
  car: {
    label: { en: 'Winter Vehicle', fr: 'Véhicule en hiver' },
    icon: '🚗',
    items: [
      {
        id: 'c1',
        text: {
          en: 'Fuel tank above 50% (prevents freezing & keeps cabin heat)',
          fr: 'Réservoir plein à plus de 50 % (évite le gel & garde le chauffage)',
        },
        checked: true,
      },
      {
        id: 'c2',
        text: {
          en: 'Folding shovel + bag of sand or kitty litter for traction',
          fr: 'Pelle pliable + sac de sable ou litière pour adhérence',
        },
        checked: false,
      },
      {
        id: 'c3',
        text: {
          en: 'Jumper cables & ice scraper / de-icer',
          fr: 'Câbles de démarrage & grattoir dégivrant',
        },
        checked: true,
      },
      {
        id: 'c4',
        text: {
          en: 'Warm blanket, dry gloves, and winter hat in trunk',
          fr: 'Couverture chaude, gants secs et bonnet dans le coffre',
        },
        checked: false,
      },
      {
        id: 'c5',
        text: {
          en: 'Reflective vest, warning triangle, and strobe beacon',
          fr: 'Gilet réfléchissant, triangle et lampe clignotante',
        },
        checked: true,
      },
      {
        id: 'c6',
        text: {
          en: 'Bottled water + high-calorie snacks',
          fr: 'Bouteille d’eau + snacks énergétiques',
        },
        checked: false,
      },
    ],
  },
  bag: {
    label: { en: '72h Go-Bag', fr: "Sac d'évacuation 72h" },
    icon: '🎒',
    items: [
      {
        id: 'b1',
        text: {
          en: 'Paper copies of IDs and medical prescriptions',
          fr: 'Copies papier des pièces d’identité et ordonnances',
        },
        checked: false,
      },
      {
        id: 'b2',
        text: {
          en: 'First aid kit + 7-day essential medications',
          fr: 'Trousse de premiers secours + médicaments essentiels (7 jours)',
        },
        checked: true,
      },
      {
        id: 'b3',
        text: {
          en: 'Emergency whistle + chemical hand/foot warmers',
          fr: 'Sifflet de détresse + chaufferettes chimiques mains/pieds',
        },
        checked: false,
      },
      {
        id: 'b4',
        text: {
          en: 'Small cash bills (card terminals often go offline)',
          fr: 'Espèces en petites coupures (terminaux CB souvent hors service)',
        },
        checked: false,
      },
      {
        id: 'b5',
        text: {
          en: 'Battery or hand-crank weather radio',
          fr: 'Radio portative à piles ou manivelle (fréquences locales)',
        },
        checked: false,
      },
    ],
  },
};

export const FIRST_AID_GUIDES = [
  {
    id: 'hypothermie',
    title: { en: 'Hypothermia', fr: 'Hypothermie' },
    urgency: { en: 'CRITICAL', fr: 'CRITIQUE' },
    badgeClass: 'badge--danger',
    summary: {
      en: 'Core temp < 35°C (95°F): violent shivering, confusion, slurred speech, drowsiness.',
      fr: 'Température corporelle < 35°C : frissons intenses, confusion, parole lente, somnolence.',
    },
    steps: [
      {
        en: 'Move the person out of wind and cold gently without sudden movements.',
        fr: 'Mettre la personne à l’abri du vent et du froid sans mouvements brusques.',
      },
      {
        en: 'Carefully remove wet clothes and insulate from the ground (blankets, cardboard).',
        fr: 'Retirer délicatement les vêtements mouillés et isoler du sol (couvertures, carton).',
      },
      {
        en: 'Warm the core gradually (blankets, warm compresses under armpits/neck).',
        fr: 'Réchauffer progressivement le tronc (couvertures, bouillottes tièdes sous les aisselles).',
      },
      {
        en: 'If conscious and not vomiting: give warm sweet drinks (never alcohol).',
        fr: 'Si consciente et sans vomissements : boisson chaude sucrée (jamais d’alcool).',
      },
      {
        en: 'Call emergency services immediately if confused or unconscious.',
        fr: 'Appeler les secours immédiatement si confusion ou perte de conscience.',
      },
    ],
    donts: [
      {
        en: 'NEVER rub or massage limbs (risk of cardiac arrest).',
        fr: 'Ne JAMAIS frictionner ou masser les membres (risque d’arrêt cardiaque).',
      },
      {
        en: 'Do not immerse abruptly in a hot bath.',
        fr: 'Ne pas plonger dans un bain chaud brutalement.',
      },
      {
        en: 'Do not give alcohol or caffeine.',
        fr: 'Ne pas donner d’alcool ni de caféine.',
      },
    ],
  },
  {
    id: 'gelures',
    title: { en: 'Frostbite (fingers, toes, nose)', fr: 'Gelures (doigts, orteils, nez)' },
    urgency: { en: 'URGENT', fr: 'URGENT' },
    badgeClass: 'badge--warning',
    summary: {
      en: 'White or waxy skin, numbness, loss of sensation, or pins-and-needles.',
      fr: 'Peau blanche ou cireuse, engourdissement, perte de sensibilité ou picotements.',
    },
    steps: [
      {
        en: 'Get indoors before rewarming (avoid refreezing afterwards).',
        fr: 'Rentrer au chaud avant de débuter le réchauffement (éviter un regel ensuite).',
      },
      {
        en: 'Remove rings, watches, and tight boots before swelling begins.',
        fr: 'Retirer bagues, montres et chaussures serrées avant que la zone ne gonfle.',
      },
      {
        en: 'Soak in lukewarm water (37–39°C / 98–102°F) for 20 to 30 minutes.',
        fr: 'Plonger la zone dans de l’eau tiède (37–39°C) pendant 20 à 30 minutes.',
      },
      {
        en: 'Protect with dry sterile gauze placed between fingers or toes.',
        fr: 'Protéger avec des compresses stériles sèches entre les doigts ou orteils.',
      },
    ],
    donts: [
      {
        en: 'NEVER rub with snow or bare hands.',
        fr: 'Ne JAMAIS frotter avec de la neige ou les mains.',
      },
      {
        en: 'Do not hold near direct radiator heat or open flames.',
        fr: 'Ne pas exposer directement devant un radiateur ou une flamme.',
      },
      {
        en: 'Do not pop any blisters.',
        fr: 'Ne pas percer les cloques éventuelles.',
      },
    ],
  },
  {
    id: 'co',
    title: { en: 'Carbon Monoxide (CO) Poisoning', fr: 'Intoxication au Monoxyde de Carbone (CO)' },
    urgency: { en: 'LETHAL', fr: 'MORTEL' },
    badgeClass: 'badge--danger',
    summary: {
      en: 'Headache, dizziness, nausea, sudden fatigue while running space heaters or generators.',
      fr: 'Maux de tête, vertiges, nausées, fatigue soudaine lors d’un chauffage d’appoint ou groupe électrogène.',
    },
    steps: [
      {
        en: 'Open all windows and doors wide immediately.',
        fr: 'Ouvrir immédiatement toutes les fenêtres et portes en grand.',
      },
      {
        en: 'Turn off the suspected appliance (space heater, stove, generator).',
        fr: 'Couper l’appareil suspect (chauffage mobile, poêle, groupe électrogène).',
      },
      {
        en: 'Evacuate everyone outdoors at once, even if symptoms feel mild.',
        fr: 'Évacuer tout le monde à l’extérieur, même si les symptômes semblent légers.',
      },
      {
        en: 'Call Fire / Emergency services from outside the building.',
        fr: 'Appeler les secours depuis l’extérieur.',
      },
    ],
    donts: [
      {
        en: 'NEVER run a generator, grill, or camp stove indoors (not even in a garage).',
        fr: 'Ne JAMAIS utiliser un groupe électrogène, barbecue ou brasero à l’intérieur (même garage).',
      },
      {
        en: 'Do not re-enter until cleared by emergency responders.',
        fr: 'Ne pas réintégrer le logement sans avis des pompiers.',
      },
    ],
  },
  {
    id: 'vehicule',
    title: { en: 'Stranded in a Vehicle in Snow', fr: 'Bloqué dans un véhicule sous la neige' },
    urgency: { en: 'ADVISORY', fr: 'VIGILANCE' },
    badgeClass: 'badge--info',
    summary: {
      en: 'Heavy snowfall or closed road preventing safe vehicle travel.',
      fr: 'Neige abondante ou route coupée empêchant toute progression en sécurité.',
    },
    steps: [
      {
        en: 'Stay inside the vehicle: it shields you from wind and helps rescuers spot you.',
        fr: 'Rester dans le véhicule : il protège du vent et facilite le repérage par les secours.',
      },
      {
        en: 'Clear snow from the exhaust pipe regularly before starting the engine.',
        fr: 'Dégager régulièrement le tuyau d’échappement de la neige avant d’allumer le moteur.',
      },
      {
        en: 'Run the engine 10 min per hour for heat, cracking one window 1 cm for airflow.',
        fr: 'Faire tourner le moteur 10 min par heure pour chauffer, en entrebâillant une vitre de 1 cm.',
      },
      {
        en: 'Turn on hazard lights or tie bright cloth to your antenna/mirror.',
        fr: 'Allumer les feux de détresse ou attacher un tissu vif à l’antenne/rétroviseur.',
      },
    ],
    donts: [
      {
        en: 'Do not walk away in whiteout blizzard conditions.',
        fr: 'Ne pas quitter la voiture à pied dans le blizzard sans visibilité.',
      },
      {
        en: 'Never run the engine if the tailpipe is blocked by snow (CO hazard).',
        fr: 'Ne pas laisser le moteur tourner si le pot d’échappement est obstrué (risque CO).',
      },
    ],
  },
];

export const INITIAL_MUTUAL_AID = [
  {
    id: 'a-1',
    kind: 'request',
    urgent: true,
    title: {
      en: 'Urgent snow clearing for senior home',
      fr: 'Déneigement urgent devant domicile senior',
    },
    zone: {
      en: 'North District • Lilac Lane',
      fr: 'Quartier Nord • Impasse des Lilas',
    },
    author: 'Claire D.',
    details: {
      en: 'Need 2 people with shovels to clear ambulance access in front of #4.',
      fr: 'Besoin de 2 personnes avec pelles pour dégager l’accès ambulance devant le n°4.',
    },
    status: 'open',
    helper: null,
    time: { en: '9 min ago', fr: 'Il y a 9 min' },
  },
  {
    id: 'a-2',
    kind: 'offer',
    urgent: false,
    title: {
      en: 'Lending 2500W generator + extension cords',
      fr: 'Prêt de groupe électrogène + rallonges (2500W)',
    },
    zone: {
      en: 'Downtown • Pasteur St',
      fr: 'Centre-Ville • Rue Pasteur',
    },
    author: 'Karim B.',
    details: {
      en: 'Available until tomorrow night to power medical devices or freezers.',
      fr: 'Disponible jusqu’à demain soir pour alimenter appareil médical ou congélateur.',
    },
    status: 'open',
    helper: null,
    time: { en: '18 min ago', fr: 'Il y a 18 min' },
  },
  {
    id: 'a-3',
    kind: 'offer',
    urgent: false,
    title: {
      en: '4x4 shuttle with chains to pharmacy & shelters',
      fr: 'Navette 4x4 chaîné vers pharmacie & abris',
    },
    zone: {
      en: 'East Plateau → Downtown',
      fr: 'Plateau Est → Centre-Ville',
    },
    author: 'Lucie M.',
    details: {
      en: '3 seats available every hour for mobility-impaired neighbors or urgent runs.',
      fr: '3 places disponibles toutes les heures pour personnes à mobilité réduite ou urgences.',
    },
    status: 'open',
    helper: null,
    time: { en: '26 min ago', fr: 'Il y a 26 min' },
  },
  {
    id: 'a-4',
    kind: 'request',
    urgent: true,
    title: {
      en: 'Warm blankets & infant formula needed',
      fr: 'Couvertures chaudes & lait infantile',
    },
    zone: {
      en: 'North District • Oak Residences',
      fr: 'Quartier Nord • Résidence Chênes',
    },
    author: 'Moreau Family',
    details: {
      en: 'Without power since last night with a 7-month-old baby. Seeking hot water thermos or warm host.',
      fr: 'Sans électricité depuis cette nuit avec un bébé de 7 mois. Cherchons thermos eau chaude ou accueil.',
    },
    status: 'matched',
    helper: 'Thomas R.',
    time: { en: '35 min ago', fr: 'Il y a 35 min' },
  },
];

export const RESPONDER_UNITS = [
  {
    id: 'u1',
    name: 'Alpha-1 Medical',
    type: { en: '4x4 Ambulance', fr: 'Ambulance 4x4' },
    statusKey: 'statusInIntervention',
    zone: { en: 'North District', fr: 'Quartier Nord' },
  },
  {
    id: 'u2',
    name: 'Snowplow North',
    type: { en: 'Plowing / Salting', fr: 'Déneigement / Salage' },
    statusKey: 'statusInIntervention',
    zone: { en: 'St-Laurent Bridge', fr: 'Pont Saint-Laurent' },
  },
  {
    id: 'u3',
    name: 'Bravo-2 Power',
    type: { en: 'Grid Maintenance', fr: 'Maintenance Réseau' },
    statusKey: 'statusDeployed',
    zone: { en: 'Maple Sector', fr: 'Secteur Les Érables' },
  },
  {
    id: 'u4',
    name: 'Winter Taskforce',
    type: { en: 'Outreach & Logistics', fr: 'Maraude & Logistique' },
    statusKey: 'statusAvailable',
    zone: { en: 'Downtown', fr: 'Centre-Ville' },
  },
];
