/**
 * DMTO – WebMCP : outils exposés aux agents IA qui naviguent sur le site
 * (navigator.modelContext, quand le navigateur le propose). Sans effet sinon.
 * Mêmes outils que le serveur MCP (https://dmtosarl.com/mcp) ; ils appellent l'API /api.
 */
(() => {
    const mc = typeof navigator !== 'undefined' && navigator.modelContext;
    if (!mc) return;

    const text = (data) => ({ content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] });
    const getJson = async (path) => {
        const r = await fetch(path, { headers: { Accept: 'application/json' } });
        return r.json();
    };

    const tools = [
        {
            name: 'get_company_info',
            description: 'DMTO company details: phone, e-mail, address (Panazol, near Limoges), opening hours, service area, key figures.',
            inputSchema: { type: 'object', properties: {} },
            annotations: { readOnlyHint: true },
            execute: async () => text(await getJson('/api/company')),
        },
        {
            name: 'search_services',
            description: 'Search DMTO services (fibre optic FTTH/FTTO, repair, OTDR audits, EV charging stations, video surveillance).',
            inputSchema: {
                type: 'object',
                properties: {
                    q: { type: 'string', description: 'Free-text search, e.g. "panne fibre".' },
                    category: { type: 'string', enum: ['fibre-optique', 'bornes-recharge', 'videosurveillance'] },
                },
            },
            annotations: { readOnlyHint: true },
            execute: async (p = {}) => text(await getJson('/api/services?' + new URLSearchParams(Object.entries(p).filter(([, v]) => v)))),
        },
        {
            name: 'check_service_area',
            description: 'Check whether DMTO works in a place: Haute-Vienne (87), Corrèze (19), Creuse (23), north Dordogne (24). Prefer postal_code.',
            inputSchema: { type: 'object', properties: { postal_code: { type: 'string' }, department: { type: 'string' }, city: { type: 'string' } } },
            annotations: { readOnlyHint: true },
            execute: async (p = {}) => text(await getJson('/api/service-area?' + new URLSearchParams(Object.entries(p).filter(([, v]) => v)))),
        },
        {
            name: 'list_job_profiles',
            description: 'Job profiles DMTO is interested in (spontaneous applications) and how to apply.',
            inputSchema: { type: 'object', properties: {} },
            annotations: { readOnlyHint: true },
            execute: async () => text(await getJson('/api/jobs')),
        },
        {
            name: 'request_quote',
            description: 'Send a quote request to DMTO for the user. Only call after the user explicitly agreed to share their details (consent: true). DMTO replies by e-mail.',
            inputSchema: {
                type: 'object',
                properties: {
                    name: { type: 'string' },
                    email: { type: 'string', format: 'email' },
                    phone: { type: 'string' },
                    service: { type: 'string', enum: ['Fibre optique', 'Bornes électriques', 'Vidéosurveillance', 'Autre'] },
                    message: { type: 'string', description: 'The need, with the town or postal code.' },
                    customer_type: { type: 'string', enum: ['particulier', 'professionnel'] },
                    company: { type: 'string' },
                    preferred_date: { type: 'string', format: 'date-time' },
                    consent: { type: 'boolean', const: true },
                },
                required: ['name', 'email', 'service', 'message', 'consent'],
            },
            annotations: { readOnlyHint: false },
            execute: async (p = {}) => {
                const r = await fetch('/api/quote-requests', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'Idempotency-Key': (crypto.randomUUID && crypto.randomUUID()) || String(Date.now()) },
                    body: JSON.stringify(p),
                });
                return text(await r.json());
            },
        },
    ];

    try {
        if (typeof mc.provideContext === 'function') mc.provideContext({ tools });
        else if (typeof mc.registerTool === 'function') tools.forEach((t) => mc.registerTool(t));
    } catch (e) {
        console.warn('WebMCP', e);
    }
})();
