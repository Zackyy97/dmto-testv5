/**
 * DMTO – données publiques de l'entreprise (une seule source de vérité)
 * =====================================================================
 * Utilisées par l'API publique (/api/...), le serveur MCP (/mcp), l'agent A2A
 * et la fiche agent (/.well-known/agent.json).
 * Si une information change (téléphone, horaires, services…), modifiez-la ici
 * ET sur les pages HTML / llms.txt.
 */

export const SITE = 'https://dmtosarl.com';

export const COMPANY = {
    name: 'DMTO',
    legal_name: 'DMTO SARL',
    description:
        'Entreprise spécialisée dans les réseaux de fibre optique (FTTH/FTTO) et les infrastructures télécoms : raccordement, dépannage (SAV), audits OTDR, déploiement de réseaux, ainsi que l’installation de bornes de recharge et de vidéosurveillance, près de Limoges.',
    founded: 2020,
    siren: '884189945',
    vat_id: 'FR87884189945',
    website: SITE,
    phone: '+33674772487',
    phone_display: '06 74 77 24 87',
    email: 'dmto87@outlook.fr',
    whatsapp: 'https://wa.me/33674772487',
    address: { locality: 'Panazol', postal_code: '87350', department: 'Haute-Vienne (87)', region: 'Nouvelle-Aquitaine', country: 'FR' },
    geo: { latitude: 45.8394, longitude: 1.3106 },
    opening_hours: [
        { days: ['Mo', 'Tu', 'We', 'Th', 'Fr'], opens: '09:00', closes: '12:00' },
        { days: ['Mo', 'Tu', 'We', 'Th', 'Fr'], opens: '13:00', closes: '16:00' },
    ],
    opening_hours_text: 'Lundi au vendredi, 9h – 12h et 13h – 16h (heure de Paris)',
    key_figures: {
        optical_cable_km_deployed: '900+',
        homes_made_fibre_eligible: '4000+',
        optical_line_assessments: '1500+',
        manager_ftth_experience_years: '15+',
    },
    languages: ['fr'],
    links: {
        services: `${SITE}/services.html`,
        quote_form: `${SITE}/devis.html`,
        jobs: `${SITE}/recrutement.html`,
        contact: `${SITE}/#contact`,
        llms_txt: `${SITE}/llms.txt`,
        openapi: `${SITE}/openapi.json`,
        mcp: `${SITE}/mcp`,
    },
};

// Zone d'intervention : départements desservis
export const SERVICE_AREA = [
    { code: '87', name: 'Haute-Vienne', coverage: 'full' },
    { code: '19', name: 'Corrèze', coverage: 'full' },
    { code: '23', name: 'Creuse', coverage: 'full' },
    { code: '24', name: 'Dordogne', coverage: 'partial', note: 'Nord de la Dordogne uniquement : à confirmer selon la commune.' },
];

// Quelques villes courantes, pour répondre à « intervenez-vous à … ? »
export const KNOWN_TOWNS = {
    limoges: '87', panazol: '87', 'saint-junien': '87', 'saint-yrieix-la-perche': '87', 'bellac': '87', 'ambazac': '87', 'couzeix': '87', 'isle': '87', 'feytiat': '87', 'le palais-sur-vienne': '87', 'aixe-sur-vienne': '87',
    brive: '19', 'brive-la-gaillarde': '19', tulle: '19', ussel: '19',
    gueret: '23', 'guéret': '23', aubusson: '23', 'la souterraine': '23',
    nontron: '24', 'thiviers': '24', 'excideuil': '24', 'perigueux': '24', 'périgueux': '24', 'bergerac': '24', 'sarlat': '24', 'sarlat-la-canéda': '24',
};

export const SERVICE_CATEGORIES = {
    'fibre-optique': 'Fibre optique',
    'bornes-recharge': 'Bornes électriques non communicantes',
    videosurveillance: 'Vidéosurveillance',
};

export const SERVICES = [
    {
        id: 'raccordement-fibre-pto',
        category: 'fibre-optique',
        name: 'Pose et raccordement de prise optique (PTO)',
        summary: 'Pose et raccordement de la prise terminale optique chez les particuliers et les professionnels, dans les règles de l’art.',
        audience: ['particulier', 'professionnel'],
        keywords: ['ftth', 'pto', 'raccordement', 'prise fibre', 'box', 'installation fibre'],
    },
    {
        id: 'sav-depannage-fibre',
        category: 'fibre-optique',
        name: 'SAV et dépannage fibre',
        summary: 'Recherche de panne de l’armoire optique jusqu’à la prise terminale du client, et réparation à la source.',
        audience: ['particulier', 'professionnel'],
        keywords: ['panne', 'coupure', 'sav', 'dépannage', 'perte de signal', 'fibre coupée'],
    },
    {
        id: 'audit-otdr',
        category: 'fibre-optique',
        name: 'Audits FTTH et tests de liens optiques (OTDR)',
        summary: 'Diagnostics par réflectométrie (OTDR) pour détecter, localiser et analyser les défauts, reconstruction du tracé optique, tests de performance et préconisations correctives.',
        audience: ['professionnel', 'collectivité', 'opérateur'],
        keywords: ['otdr', 'réflectométrie', 'audit', 'diagnostic', 'mesure', 'expertise'],
    },
    {
        id: 'deploiement-reseaux-ftth-ftto',
        category: 'fibre-optique',
        name: 'Déploiement et maintenance de réseaux FTTx',
        summary: 'Déploiement, tirage et raccordement de câbles optiques (y compris sur domaine public, chantier balisé), soudure par fusion, maintenance et expertise de liaisons en zone rurale.',
        audience: ['opérateur', 'collectivité', 'professionnel'],
        keywords: ['ftth', 'ftto', 'déploiement', 'tirage de câble', 'soudure', 'épissure', 'zone rurale', 'sous-traitance'],
    },
    {
        id: 'raccordement-ftto-entreprise',
        category: 'fibre-optique',
        name: 'Raccordement FTTO en entreprise',
        summary: 'Brassage et mise en service des liens fibre jusqu’à la baie informatique.',
        audience: ['professionnel'],
        keywords: ['ftto', 'entreprise', 'baie', 'brassage', 'lien fibre'],
    },
    {
        id: 'reseaux-prives-immeuble',
        category: 'fibre-optique',
        name: 'Création de réseaux privés en immeuble',
        summary: 'Conception et réalisation de réseaux optiques privés à l’intérieur des immeubles.',
        audience: ['professionnel', 'bailleur', 'syndic'],
        keywords: ['immeuble', 'réseau privé', 'colonne montante'],
    },
    {
        id: 'bornes-recharge',
        category: 'bornes-recharge',
        name: 'Bornes de recharge (non communicantes)',
        summary: 'Étude du site et du besoin, installation et mise en service de bornes de recharge pour véhicules électriques en maison individuelle, maintenance et dépannage.',
        audience: ['particulier'],
        keywords: ['borne', 'recharge', 'véhicule électrique', 'voiture électrique', 'irve', 'wallbox'],
    },
    {
        id: 'videosurveillance',
        category: 'videosurveillance',
        name: 'Vidéosurveillance',
        summary: 'Étude et implantation des caméras, installation et paramétrage (y compris consultation à distance), maintenance et évolutions, pour maisons, commerces et locaux professionnels.',
        audience: ['particulier', 'professionnel'],
        keywords: ['caméra', 'vidéosurveillance', 'sécurité', 'surveillance', 'enregistrement'],
    },
];

export const JOB_PROFILES = [
    {
        id: 'technicien-fibre',
        title: 'Technicien·ne fibre optique',
        domain: 'Fibre optique',
        location: 'Panazol (87)',
        status: 'spontaneous_applications_welcome',
        apply_url: `${SITE}/recrutement.html#candidature`,
    },
    {
        id: 'installateur',
        title: 'Installateur·rice',
        domain: 'Bornes électriques / vidéosurveillance',
        location: 'Panazol (87)',
        status: 'spontaneous_applications_welcome',
        apply_url: `${SITE}/recrutement.html#candidature`,
    },
];

// Valeurs acceptées pour « service » dans une demande de devis
export const QUOTE_SERVICES = ['Fibre optique', 'Bornes électriques', 'Vidéosurveillance', 'Autre'];

export const RATE_LIMIT = { requests: 5, period_seconds: 60, scope: 'per IP address, on write operations (POST)' };
