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
