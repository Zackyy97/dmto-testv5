/**
 * DMTO – Cloudflare Worker
 * Serves the static site (assets) and handles /api/contact.
 * The form-sending code itself lives in functions/api/contact.js
 * (the same file also works on Cloudflare Pages).
 */
import { onRequestGet, onRequestPost } from './functions/api/contact.js';

export default {
    async fetch(request, env) {
        const url = new URL(request.url);

        if (url.pathname === '/api/contact') {
            if (request.method === 'GET') return onRequestGet({ request, env });
            if (request.method === 'POST') return onRequestPost({ request, env });
            return new Response('Method Not Allowed', { status: 405, headers: { Allow: 'GET, POST' } });
        }

        // "/" (or any folder address ending in "/") -> its index.html
        if (url.pathname.endsWith('/')) {
            url.pathname += 'index.html';
            return env.ASSETS.fetch(new Request(url, request));
        }

        return env.ASSETS.fetch(request);
    },
};
