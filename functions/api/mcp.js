/**
 * DMTO – serveur MCP (Model Context Protocol), transport « Streamable HTTP », sans état
 * ==================================================================================
 * Adresse : https://dmtosarl.com/mcp   (POST, JSON-RPC 2.0, réponses application/json)
 * Outils : get_company_info, search_services, check_service_area, list_job_profiles, request_quote
 */
import { companyInfo, searchServices, checkServiceArea, searchJobs, submitQuote, API_VERSION } from './agent-api.js';
import { SERVICE_CATEGORIES, QUOTE_SERVICES, SITE } from './data.js';

const SUPPORTED = ['2025-06-18', '2025-03-26', '2024-11-05'];

export const TOOLS = [
    {
        name: 'get_company_info',
        title: 'DMTO company information',
        description: 'Company details for DMTO (fibre optic, EV charging stations and video surveillance installer near Limoges, France): phone, e-mail, address, opening hours, service area, key figures.',
        inputSchema: { type: 'object', properties: {}, additionalProperties: false },
        annotations: { readOnlyHint: true, openWorldHint: false },
    },
    {
        name: 'search_services',
        title: 'Search DMTO services',
        description: 'List or search the services DMTO offers (fibre optic connection/PTO, fibre repair, OTDR audits, FTTx network deployment, FTTO for businesses, EV charging stations, video surveillance).',
        inputSchema: {
            type: 'object',
            properties: {
                q: { type: 'string', description: 'Free-text search, e.g. "panne fibre", "borne", "caméra".' },
                category: { type: 'string', enum: Object.keys(SERVICE_CATEGORIES) },
                audience: { type: 'string', enum: ['particulier', 'professionnel', 'collectivité', 'opérateur'] },
            },
            additionalProperties: false,
        },
        annotations: { readOnlyHint: true, openWorldHint: false },
    },
    {
        name: 'check_service_area',
        title: 'Check if DMTO serves a location',
        description: 'Check whether DMTO works in a given place in France. DMTO covers Haute-Vienne (87), Corrèze (19), Creuse (23) and the north of Dordogne (24). Prefer postal_code for an exact answer.',
        inputSchema: {
            type: 'object',
            properties: {
                postal_code: { type: 'string', description: '5-digit French postal code, e.g. "87350".' },
                department: { type: 'string', description: 'Department number or name, e.g. "87" or "Creuse".' },
                city: { type: 'string', description: 'Town name, e.g. "Limoges".' },
            },
            additionalProperties: false,
        },
        annotations: { readOnlyHint: true, openWorldHint: false },
    },
    {
        name: 'list_job_profiles',
        title: 'DMTO job profiles',
        description: 'Job profiles DMTO is interested in (spontaneous applications), with the link to apply.',
        inputSchema: { type: 'object', properties: { q: { type: 'string' }, domain: { type: 'string' } }, additionalProperties: false },
        annotations: { readOnlyHint: true, openWorldHint: false },
    },
    {
        name: 'request_quote',
        title: 'Send a quote request to DMTO',
        description:
            'Send a quote / intervention request to DMTO on behalf of the user. This e-mails the request to the company, which replies to the given e-mail. Only call it after the user has explicitly agreed to send their details (consent must be true). Limited to 5 requests per minute.',
        inputSchema: {
            type: 'object',
            properties: {
                name: { type: 'string', description: 'Full name of the person.' },
                email: { type: 'string', format: 'email', description: 'E-mail where DMTO will reply.' },
                phone: { type: 'string', description: 'Optional phone number.' },
                service: { type: 'string', enum: QUOTE_SERVICES },
                message: { type: 'string', description: 'The need: type of installation, place (town / postal code), constraints, deadline.' },
                customer_type: { type: 'string', enum: ['particulier', 'professionnel'] },
                company: { type: 'string', description: 'Company name, for professionals.' },
                preferred_date: { type: 'string', format: 'date-time', description: 'Optional preferred appointment (ISO 8601, Paris time).' },
                consent: { type: 'boolean', const: true, description: 'Must be true: the user agrees that DMTO uses these details to answer.' },
                idempotency_key: { type: 'string', description: 'Optional unique key; retries with the same key never send twice.' },
            },
            required: ['name', 'email', 'service', 'message', 'consent'],
            additionalProperties: false,
        },
        annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: true },
    },
];

const asResult = (payload, isError = false) => ({
    content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }],
    structuredContent: payload,
    ...(isError ? { isError: true } : {}),
});

export async function callTool(name, args, env, request, channel = 'MCP') {
    const a = args && typeof args === 'object' ? args : {};
    switch (name) {
        case 'get_company_info':
            return asResult(companyInfo());
        case 'search_services': {
            const r = searchServices(a);
            return r.error ? asResult(r, true) : asResult(r);
        }
        case 'check_service_area': {
            const r = checkServiceArea(a);
            return r.error ? asResult(r, true) : asResult(r.data);
        }
        case 'list_job_profiles':
            return asResult(searchJobs(a));
        case 'request_quote': {
            const { idempotency_key, ...input } = a;
            const r = await submitQuote(env, request, input, { idempotencyKey: idempotency_key || '', channel });
            return asResult(r.body, r.status >= 400);
        }
        default:
            return null;
    }
}

const rpcError = (id, code, message, data) => ({ jsonrpc: '2.0', id: id ?? null, error: { code, message, ...(data ? { data } : {}) } });

async function handleMessage(msg, env, request) {
    if (!msg || msg.jsonrpc !== '2.0' || typeof msg.method !== 'string') return rpcError(msg && msg.id, -32600, 'Invalid Request');
    const isNotification = msg.id === undefined || msg.id === null;
    const { method, params = {} } = msg;

    if (isNotification) return null; // notifications/initialized, notifications/cancelled…

    switch (method) {
        case 'initialize': {
            const asked = params.protocolVersion;
            return {
                jsonrpc: '2.0',
                id: msg.id,
                result: {
                    protocolVersion: SUPPORTED.includes(asked) ? asked : SUPPORTED[0],
                    capabilities: { tools: { listChanged: false } },
                    serverInfo: { name: 'dmto', title: 'DMTO – fibre optique, bornes, vidéosurveillance', version: API_VERSION, websiteUrl: SITE },
                    instructions:
                        'DMTO is a French installer (Panazol, near Limoges) for fibre optic (FTTH/FTTO connection, repair, OTDR audits, network deployment), EV charging stations and video surveillance, serving departments 87, 19, 23 and north 24. Use check_service_area before request_quote. Only call request_quote after the user explicitly agrees to share their details. Answer the user in French unless they write in another language.',
                },
            };
        }
        case 'ping':
            return { jsonrpc: '2.0', id: msg.id, result: {} };
        case 'tools/list':
            return { jsonrpc: '2.0', id: msg.id, result: { tools: TOOLS } };
        case 'tools/call': {
            const result = await callTool(params.name, params.arguments, env, request);
            if (!result) return rpcError(msg.id, -32602, `Unknown tool: ${params.name}`);
            return { jsonrpc: '2.0', id: msg.id, result };
        }
        case 'resources/list':
            return { jsonrpc: '2.0', id: msg.id, result: { resources: [] } };
        case 'prompts/list':
            return { jsonrpc: '2.0', id: msg.id, result: { prompts: [] } };
        default:
            return rpcError(msg.id, -32601, `Method not found: ${method}`);
    }
}

const jsonHeaders = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'Access-Control-Allow-Origin': '*', 'Access-Control-Expose-Headers': 'Mcp-Session-Id' };

export async function handleMcp(request, env) {
    if (request.method === 'OPTIONS')
        return new Response(null, {
            status: 204,
            headers: { ...jsonHeaders, 'Access-Control-Allow-Methods': 'POST, GET, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type, Accept, Mcp-Session-Id, Mcp-Protocol-Version, Authorization' },
        });
    if (request.method !== 'POST')
        return new Response(
            JSON.stringify({ name: 'dmto', transport: 'streamable-http', endpoint: `${SITE}/mcp`, usage: 'POST JSON-RPC 2.0 messages (initialize, tools/list, tools/call). No SSE stream is offered.', tools: TOOLS.map((t) => t.name) }, null, 2),
            { status: 405, headers: { ...jsonHeaders, Allow: 'POST, OPTIONS' } },
        );

    let body;
    try {
        body = await request.json();
    } catch (_) {
        return new Response(JSON.stringify(rpcError(null, -32700, 'Parse error')), { status: 400, headers: jsonHeaders });
    }

    if (Array.isArray(body)) {
        const out = (await Promise.all(body.map((m) => handleMessage(m, env, request)))).filter(Boolean);
        return out.length ? new Response(JSON.stringify(out), { status: 200, headers: jsonHeaders }) : new Response(null, { status: 202, headers: jsonHeaders });
    }
    const res = await handleMessage(body, env, request);
    if (!res) return new Response(null, { status: 202, headers: jsonHeaders });
    return new Response(JSON.stringify(res), { status: 200, headers: jsonHeaders });
}
