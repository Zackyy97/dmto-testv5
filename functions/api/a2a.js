/**
 * DMTO – agent A2A (Agent2Agent) : fiche agent + point d'entrée JSON-RPC
 * ======================================================================
 * Fiche :   /.well-known/agent-card.json  (et /.well-known/agent.json)
 * Entrée :  POST /a2a   méthode « message/send »
 *
 * Un message peut contenir :
 *   - une partie « data » : { "skill": "check_service_area", "input": { "postal_code": "87350" } }
 *   - ou du texte libre : l'agent reconnaît un code postal, une demande de services ou d'emploi.
 */
import { callTool, TOOLS } from './mcp.js';
import { API_VERSION } from './agent-api.js';
import { COMPANY, SITE } from './data.js';

export const agentCard = () => ({
    protocolVersion: '0.3.0',
    name: 'DMTO',
    description: COMPANY.description,
    url: `${SITE}/a2a`,
    preferredTransport: 'JSONRPC',
    version: API_VERSION,
    provider: { organization: COMPANY.legal_name, url: SITE },
    iconUrl: `${SITE}/assets/icons/icon-512.png`,
    documentationUrl: `${SITE}/llms.txt`,
    capabilities: { streaming: false, pushNotifications: false, stateTransitionHistory: false },
    defaultInputModes: ['application/json', 'text/plain'],
    defaultOutputModes: ['application/json', 'text/plain'],
    skills: TOOLS.map((t) => ({
        id: t.name,
        name: t.title,
        description: t.description,
        tags: ['fibre optique', 'FTTH', 'bornes de recharge', 'vidéosurveillance', 'Limoges', 'Haute-Vienne'],
        examples:
            {
                get_company_info: ['Quels sont les horaires et le téléphone de DMTO ?'],
                search_services: ['Intervenez-vous pour une panne de fibre ?', '{"skill":"search_services","input":{"category":"fibre-optique"}}'],
                check_service_area: ['Intervenez-vous à 87350 ?', '{"skill":"check_service_area","input":{"postal_code":"19100"}}'],
                list_job_profiles: ['Recrutez-vous des techniciens fibre ?'],
                request_quote: ['{"skill":"request_quote","input":{"name":"…","email":"…","service":"Fibre optique","message":"…","consent":true}}'],
            }[t.name] || [],
        inputModes: ['application/json', 'text/plain'],
        outputModes: ['application/json'],
    })),
    additionalInterfaces: [
        { url: `${SITE}/a2a`, transport: 'JSONRPC' },
        { url: `${SITE}/mcp`, transport: 'MCP (streamable HTTP)' },
        { url: `${SITE}/api`, transport: 'HTTP+JSON (REST)' },
    ],
});

const headers = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'Access-Control-Allow-Origin': '*' };
const rpc = (id, payload) => new Response(JSON.stringify({ jsonrpc: '2.0', id: id ?? null, ...payload }), { status: 200, headers });
const err = (id, code, message) => rpc(id, { error: { code, message } });

function pickSkill(message) {
    const parts = Array.isArray(message.parts) ? message.parts : [];
    const data = parts.find((p) => (p.kind || p.type) === 'data' && p.data && typeof p.data === 'object');
    if (data && data.data.skill) return { skill: data.data.skill, input: data.data.input || {} };
    if (message.metadata && message.metadata.skill) return { skill: message.metadata.skill, input: message.metadata.input || {} };

    const text = parts
        .filter((p) => (p.kind || p.type) === 'text')
        .map((p) => p.text)
        .join(' ');
    const pc = text.match(/\b(\d{5})\b/);
    if (pc) return { skill: 'check_service_area', input: { postal_code: pc[1] } };
    if (/recrut|emploi|job|candidat|poste|technicien/i.test(text)) return { skill: 'list_job_profiles', input: {} };
    if (/service|fibre|ftth|ftto|panne|borne|recharge|cam[ée]ra|vid[ée]o|otdr|audit/i.test(text)) return { skill: 'search_services', input: {} };
    return { skill: 'get_company_info', input: {} };
}

export async function handleA2a(request, env) {
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...headers, 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' } });
    if (request.method !== 'POST')
        return new Response(JSON.stringify({ error: { code: 'method_not_allowed', message: 'POST JSON-RPC 2.0 (method "message/send"). See /.well-known/agent-card.json.' } }), { status: 405, headers: { ...headers, Allow: 'POST, OPTIONS' } });

    let body;
    try {
        body = await request.json();
    } catch (_) {
        return err(null, -32700, 'Parse error');
    }
    if (!body || body.jsonrpc !== '2.0' || typeof body.method !== 'string') return err(body && body.id, -32600, 'Invalid Request');

    if (body.method === 'message/stream') return err(body.id, -32004, 'Streaming is not supported by this agent.');
    if (body.method === 'tasks/get' || body.method === 'tasks/cancel') return err(body.id, -32001, 'Task not found: this agent answers synchronously with messages.');
    if (body.method !== 'message/send') return err(body.id, -32601, `Method not found: ${body.method}`);

    const message = body.params && body.params.message;
    if (!message || !Array.isArray(message.parts)) return err(body.id, -32602, 'params.message with parts is required.');

    const { skill, input } = pickSkill(message);
    const result = await callTool(skill, input, env, request, 'A2A');
    if (!result) return err(body.id, -32602, `Unknown skill: ${skill}. Available: ${TOOLS.map((t) => t.name).join(', ')}`);

    return rpc(body.id, {
        result: {
            kind: 'message',
            role: 'agent',
            messageId: crypto.randomUUID(),
            ...(message.contextId ? { contextId: message.contextId } : {}),
            parts: [
                { kind: 'text', text: `${result.isError ? 'Error' : 'Result'} from skill "${skill}".` },
                { kind: 'data', data: result.structuredContent },
            ],
            metadata: { skill, isError: Boolean(result.isError) },
        },
    });
}
