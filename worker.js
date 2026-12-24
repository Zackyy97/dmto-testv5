/**
 * DMTO – Cloudflare Worker
 * Serves the static site (assets) and the machine-facing endpoints:
 *   /api/contact            website forms (multipart, one e-mail with attachments)
 *   /api, /api/...          public JSON API for agents          (functions/api/agent-api.js)
 *   /mcp                    MCP server, streamable HTTP          (functions/api/mcp.js)
 *   /a2a                    A2A agent, JSON-RPC message/send     (functions/api/a2a.js)
 *   /.well-known/...        agent card, API catalog
 */
import { onRequestGet, onRequestPost } from './functions/api/contact.js';
import { handleApi } from './functions/api/agent-api.js';
import { handleMcp } from './functions/api/mcp.js';
import { handleA2a, agentCard } from './functions/api/a2a.js';
import { SITE } from './functions/api/data.js';

const jsonFile = (obj, type = 'application/json; charset=utf-8') =>
    new Response(JSON.stringify(obj, null, 2), {
        headers: { 'Content-Type': type, 'Cache-Control': 'public, max-age=3600', 'Access-Control-Allow-Origin': '*' },
    });

export default {
    async fetch(request, env) {
        const url = new URL(request.url);
        const path = url.pathname;

        // website forms
        if (path === '/api/contact') {
            if (request.method === 'GET') return onRequestGet({ request, env });
            if (request.method === 'POST') return onRequestPost({ request, env });
            return new Response('Method Not Allowed', { status: 405, headers: { Allow: 'GET, POST' } });
        }

        // agents
        if (path === '/api' || path.startsWith('/api/')) return handleApi(request, env, url);
        if (path === '/mcp' || path === '/mcp/') return handleMcp(request, env);
        if (path === '/a2a' || path === '/a2a/') return handleA2a(request, env);

        if (path === '/.well-known/agent-card.json' || path === '/.well-known/agent.json') return jsonFile(agentCard());
        if (path === '/.well-known/api-catalog')
            return jsonFile(
                {
                    linkset: [
                        {
                            anchor: `${SITE}/api`,
                            'service-desc': [{ href: `${SITE}/openapi.json`, type: 'application/openapi+json' }],
                            'service-doc': [{ href: `${SITE}/llms.txt`, type: 'text/plain' }],
                        },
                    ],
                },
                'application/linkset+json; charset=utf-8',
            );

        // "/" (or any folder address ending in "/") -> its index.html
        if (path.endsWith('/')) {
            url.pathname += 'index.html';
            return env.ASSETS.fetch(new Request(url, request));
        }

        return env.ASSETS.fetch(request);
    },
};
