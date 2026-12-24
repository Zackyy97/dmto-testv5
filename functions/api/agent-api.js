/**
 * DMTO – API publique pour les assistants IA et les agents (JSON)
 * ================================================================
 * Documentation : /openapi.json et /llms.txt
 *
 *   GET  /api                     index de l'API
 *   GET  /api/company             fiche entreprise (contact, horaires, zone)
 *   GET  /api/services            services (?q=, ?category=, ?audience=)
 *   GET  /api/services/{id}       un service
 *   GET  /api/jobs                profils recherchés (?q=, ?domain=)
 *   GET  /api/service-area        zone desservie (?postal_code= | ?department= | ?city=)
 *   POST /api/quote-requests      demande de devis (JSON) -> e-mail à DMTO
 *
 * Réponses : { "data": ..., "meta": ... }  |  erreurs : { "error": { "code", "message", "details"? } }
 */
import { COMPANY, SERVICE_AREA, KNOWN_TOWNS, SERVICES, SERVICE_CATEGORIES, JOB_PROFILES, QUOTE_SERVICES, RATE_LIMIT, SITE } from './data.js';
import { buildEmail } from './email-template.js';
import { isReady, oneLine, isEmail, rateLimit, sendMail } from './shared.js';

export const API_VERSION = '1.0.0';
const DOCS = `${SITE}/openapi.json`;

// ---------------------------------------------------------------- réponses
const baseHeaders = (extra = {}) => ({
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'X-API-Version': API_VERSION,
    Link: `<${DOCS}>; rel="service-desc", <${SITE}/llms.txt>; rel="describedby"`,
    ...extra,
});
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type, Accept' };

export const ok = (data, meta, status = 200, headers = {}) =>
    new Response(JSON.stringify(meta ? { data, meta } : { data }, null, 2), { status, headers: baseHeaders({ ...cors, 'Cache-Control': 'public, max-age=300', ...headers }) });

export const fail = (status, code, message, details, headers = {}) =>
    new Response(JSON.stringify({ error: { code, message, ...(details ? { details } : {}), docs: DOCS } }, null, 2), {
        status,
        headers: baseHeaders({ ...cors, ...headers }),
    });

// ---------------------------------------------------------------- recherche
const norm = (s) =>
    String(s || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim();

const matches = (obj, q) => {
    if (!q) return true;
    const hay = norm(JSON.stringify(obj));
    return norm(q)
        .split(/\s+/)
        .filter(Boolean)
        .every((w) => hay.includes(w));
};

export function searchServices({ q, category, audience } = {}) {
    if (category && !SERVICE_CATEGORIES[category]) return { error: { code: 'invalid_parameter', message: `Unknown category "${category}".`, details: { allowed: Object.keys(SERVICE_CATEGORIES) } } };
    const list = SERVICES.filter((s) => (!category || s.category === category) && (!audience || s.audience.includes(norm(audience))) && matches(s, q)).map((s) => ({
        ...s,
        category_name: SERVICE_CATEGORIES[s.category],
        quote_url: `${SITE}/devis.html`,
    }));
    return { data: list, meta: { count: list.length, total: SERVICES.length, filters: { q: q || null, category: category || null, audience: audience || null }, categories: SERVICE_CATEGORIES } };
}

export function searchJobs({ q, domain } = {}) {
    const list = JOB_PROFILES.filter((j) => (!domain || norm(j.domain).includes(norm(domain))) && matches(j, q));
    return { data: list, meta: { count: list.length, total: JOB_PROFILES.length, note: 'No specific opening is published; spontaneous applications are welcome for these profiles.' } };
}

export function checkServiceArea({ postal_code, department, city } = {}) {
    let code = null;
    let query = null;
    if (postal_code) {
        query = { postal_code: String(postal_code) };
        const pc = String(postal_code).replace(/\s/g, '');
        if (!/^\d{5}$/.test(pc)) return { error: { code: 'invalid_parameter', message: 'postal_code must be a 5-digit French postal code.' } };
        code = pc.slice(0, 2);
    } else if (department) {
        query = { department: String(department) };
        const d = norm(department);
        const hit = SERVICE_AREA.find((a) => a.code === d.padStart(2, '0') || norm(a.name) === d);
        code = hit ? hit.code : /^\d{1,3}$/.test(d) ? d.padStart(2, '0') : null;
        if (!code) return { data: { query, served: false, coverage: 'none', message: 'Department not recognised or not in the service area.', service_area: SERVICE_AREA } };
    } else if (city) {
        query = { city: String(city) };
        code = KNOWN_TOWNS[norm(city).replace(/\s+/g, '-')] || KNOWN_TOWNS[norm(city)] || null;
        if (!code)
            return {
                data: {
                    query,
                    served: 'unknown',
                    coverage: 'unknown',
                    message: 'City not in the local lookup table. Retry with postal_code for a reliable answer.',
                    service_area: SERVICE_AREA,
                },
            };
    } else {
        return { error: { code: 'missing_parameter', message: 'Provide one of: postal_code, department, city.' } };
    }
    const area = SERVICE_AREA.find((a) => a.code === code);
    if (!area) return { data: { query, served: false, coverage: 'none', department_code: code, message: 'Outside the DMTO service area.', service_area: SERVICE_AREA } };
    return {
        data: {
            query,
            served: area.coverage === 'full' ? true : 'partial',
            coverage: area.coverage,
            department: { code: area.code, name: area.name },
            ...(area.note ? { note: area.note } : {}),
            next_step: `${SITE}/devis.html`,
        },
    };
}

export const companyInfo = () => ({ ...COMPANY, service_area: SERVICE_AREA, service_categories: SERVICE_CATEGORIES });

// ---------------------------------------------------------------- demande de devis
const SERVICE_ALIASES = { fibre: 'Fibre optique', ftth: 'Fibre optique', ftto: 'Fibre optique', 'fibre optique': 'Fibre optique', borne: 'Bornes électriques', bornes: 'Bornes électriques', 'borne de recharge': 'Bornes électriques', recharge: 'Bornes électriques', 'bornes electriques': 'Bornes électriques', camera: 'Vidéosurveillance', cameras: 'Vidéosurveillance', videosurveillance: 'Vidéosurveillance', 'video surveillance': 'Vidéosurveillance', autre: 'Autre', other: 'Autre' };

export function validateQuote(input) {
    const errors = [];
    const v = input && typeof input === 'object' ? input : {};
    const name = oneLine(v.name, 120);
    const email = oneLine(v.email, 200);
    const phone = oneLine(v.phone, 30);
    const message = String(v.message ?? '').trim().slice(0, 5000);
    const company = oneLine(v.company, 120);
    const customer = norm(v.customer_type || '');
    let service = oneLine(v.service, 60);
    service = QUOTE_SERVICES.find((s) => norm(s) === norm(service)) || SERVICE_ALIASES[norm(service)] || service;

    if (name.replace(/[^\p{L}]/gu, '').length < 2) errors.push({ field: 'name', message: 'Required, at least 2 letters.' });
    if (!isEmail(email)) errors.push({ field: 'email', message: 'A valid e-mail address is required so DMTO can reply.' });
    if (!QUOTE_SERVICES.includes(service)) errors.push({ field: 'service', message: `Must be one of: ${QUOTE_SERVICES.join(', ')}.` });
    if (message.length < 10) errors.push({ field: 'message', message: 'Describe the need in at least 10 characters.' });
    if (phone && (phone.replace(/\D/g, '').length < 9 || phone.replace(/\D/g, '').length > 15)) errors.push({ field: 'phone', message: 'Phone number must have 9 to 15 digits.' });
    if (customer && !['particulier', 'professionnel', 'individual', 'business'].includes(customer)) errors.push({ field: 'customer_type', message: 'Use "particulier" or "professionnel".' });
    if (v.consent !== true) errors.push({ field: 'consent', message: 'Must be true: the person agrees that DMTO uses these details to answer the request.' });

    let preferred = null;
    if (v.preferred_date) {
        const d = new Date(v.preferred_date);
        if (Number.isNaN(d.getTime())) errors.push({ field: 'preferred_date', message: 'Use ISO 8601, e.g. 2027-01-15T10:00:00+01:00.' });
        else if (d.getTime() < Date.now()) errors.push({ field: 'preferred_date', message: 'Must be in the future.' });
        else preferred = d;
    }
    return {
        errors,
        value: {
            name,
            email,
            phone,
            service,
            message,
            company,
            customer_type: customer === 'professionnel' || customer === 'business' ? 'Professionnel' : customer ? 'Particulier' : '',
            preferred,
        },
    };
}

const frDateTime = (d) => {
    const day = d.toLocaleDateString('fr-FR', { timeZone: 'Europe/Paris', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const time = d.toLocaleTimeString('fr-FR', { timeZone: 'Europe/Paris', hour: '2-digit', minute: '2-digit' }).replace(':', 'h');
    return `${day.charAt(0).toUpperCase()}${day.slice(1)} à ${time} (Heure de Paris)`;
};

const sha256 = async (s) => {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
};

/**
 * Crée une demande de devis (utilisé par l'API, le serveur MCP et l'agent A2A).
 * @returns {Promise<{status:number, body:object, headers?:object}>}
 */
export async function submitQuote(env, request, input, { idempotencyKey = '', channel = 'API' } = {}) {
    if (!isReady(env)) return { status: 503, body: { error: { code: 'service_unavailable', message: 'Quote requests are temporarily unavailable. Call +33 6 74 77 24 87.' } } };

    const { errors, value } = validateQuote(input);
    if (errors.length) return { status: 422, body: { error: { code: 'validation_failed', message: 'Some fields are missing or invalid.', details: errors } } };

    // Idempotence : même clé + même contenu -> même réponse, sans second e-mail
    const key = oneLine(idempotencyKey, 255);
    const fingerprint = await sha256(JSON.stringify({ ...value, preferred: value.preferred && value.preferred.toISOString() }));
    const kv = env.IDEMPOTENCY;
    const kvKey = key ? `quote:${await sha256(key)}` : null;
    if (kv && kvKey) {
        const prev = await kv.get(kvKey, 'json');
        if (prev) {
            if (prev.fingerprint !== fingerprint)
                return { status: 422, body: { error: { code: 'idempotency_key_reused', message: 'This Idempotency-Key was already used with a different request body.' } } };
            return { status: prev.status, body: prev.body, headers: { 'Idempotent-Replayed': 'true' } };
        }
    }

    const limited = await rateLimit(env, request, 'quote');
    if (!limited.ok)
        return {
            status: 429,
            body: { error: { code: 'rate_limited', message: `Too many requests: limit is ${RATE_LIMIT.requests} per ${RATE_LIMIT.period_seconds} s per IP. Retry after the delay.`, details: { retry_after_seconds: limited.retryAfter } } },
            headers: { 'Retry-After': String(limited.retryAfter) },
        };

    const ua = oneLine(request.headers.get('User-Agent'), 120);
    const subject = `Nouvelle demande de devis – ${value.name} · ${value.service} (via ${channel})`;
    const { html, text } = buildEmail({
        kind: 'devis',
        subject,
        fields: {
            nom: value.name,
            profil: value.customer_type,
            societe: value.company,
            email: value.email,
            telephone: value.phone,
            service: value.service,
            date_rdv: value.preferred ? frDateTime(value.preferred) : '',
            besoin: value.message,
            consent: 'Oui',
        },
        extra: [['Canal', `${channel}${ua ? ` (${ua})` : ''}`]],
    });
    const sent = await sendMail(env, { replyName: value.name, replyEmail: value.email, subject, html, text });
    if (!sent.ok) return { status: 502, body: { error: { code: 'delivery_failed', message: 'The request could not be delivered. Please retry later or call +33 6 74 77 24 87.' } } };

    const id = `qr_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`;
    const body = {
        data: {
            id,
            status: 'received',
            received_at: new Date().toISOString(),
            service: value.service,
            message: 'DMTO received the request and will reply by e-mail or phone, usually within 1–2 business days (Mon–Fri, 9:00–12:00 and 13:00–16:00 Paris time).',
        },
    };
    if (kv && kvKey) await kv.put(kvKey, JSON.stringify({ fingerprint, status: 201, body }), { expirationTtl: 86400 });
    return { status: 201, body };
}

// ---------------------------------------------------------------- routeur
export async function handleApi(request, env, url) {
    const path = url.pathname.replace(/\/+$/, '') || '/api';
    const method = request.method;
    const p = Object.fromEntries(url.searchParams);

    if (method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...cors, 'Access-Control-Max-Age': '86400' } });

    const only = (allowed) => fail(405, 'method_not_allowed', `Use ${allowed.join(' or ')} on ${path}.`, null, { Allow: allowed.join(', ') });
    const fromResult = (r) => (r.error ? fail(400, r.error.code, r.error.message, r.error.details) : ok(r.data, r.meta));

    if (path === '/api') {
        if (method !== 'GET') return only(['GET']);
        return ok({
            name: 'DMTO public API',
            version: API_VERSION,
            description: 'Read-only business data (company, services, service area, job profiles) and a write endpoint to send a quote request to DMTO.',
            endpoints: [
                { method: 'GET', path: '/api/company' },
                { method: 'GET', path: '/api/services', query: ['q', 'category', 'audience'] },
                { method: 'GET', path: '/api/services/{id}' },
                { method: 'GET', path: '/api/jobs', query: ['q', 'domain'] },
                { method: 'GET', path: '/api/service-area', query: ['postal_code', 'department', 'city'] },
                { method: 'POST', path: '/api/quote-requests', headers: ['Idempotency-Key (recommended)'] },
            ],
            rate_limit: RATE_LIMIT,
            docs: { openapi: DOCS, llms_txt: `${SITE}/llms.txt`, mcp: `${SITE}/mcp`, a2a_agent_card: `${SITE}/.well-known/agent.json` },
        });
    }
    if (path === '/api/company') return method === 'GET' ? ok(companyInfo()) : only(['GET']);
    if (path === '/api/services') return method === 'GET' ? fromResult(searchServices(p)) : only(['GET']);
    if (path.startsWith('/api/services/')) {
        if (method !== 'GET') return only(['GET']);
        const id = decodeURIComponent(path.slice('/api/services/'.length));
        const s = SERVICES.find((x) => x.id === id);
        return s ? ok({ ...s, category_name: SERVICE_CATEGORIES[s.category], quote_url: `${SITE}/devis.html` }) : fail(404, 'not_found', `No service with id "${id}".`, { available_ids: SERVICES.map((x) => x.id) });
    }
    if (path === '/api/jobs') return method === 'GET' ? fromResult(searchJobs(p)) : only(['GET']);
    if (path === '/api/service-area') return method === 'GET' ? fromResult(checkServiceArea(p)) : only(['GET']);
    if (path === '/api/quote-requests') {
        if (method !== 'POST') return only(['POST']);
        if (!/application\/json/i.test(request.headers.get('Content-Type') || '')) return fail(415, 'unsupported_media_type', 'Send the request body as application/json.');
        let input;
        try {
            input = await request.json();
        } catch (_) {
            return fail(400, 'invalid_json', 'The request body is not valid JSON.');
        }
        const r = await submitQuote(env, request, input, { idempotencyKey: request.headers.get('Idempotency-Key') || '', channel: 'API' });
        return new Response(JSON.stringify(r.body.error ? { error: { ...r.body.error, docs: DOCS } } : r.body, null, 2), {
            status: r.status,
            headers: baseHeaders({ 'RateLimit-Policy': `${RATE_LIMIT.requests};w=${RATE_LIMIT.period_seconds}`, ...(r.headers || {}) }),
        });
    }
    return fail(404, 'not_found', `No endpoint at ${path}.`, { index: `${SITE}/api` });
}
