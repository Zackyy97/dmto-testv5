/**
 * DMTO – outils communs aux envois (formulaires du site, API, MCP, A2A)
 */

export const isReady = (env) => Boolean(env.RESEND_API_KEY && env.MAIL_TO && env.MAIL_FROM);

export const oneLine = (s, max) =>
    String(s ?? '')
        .replace(/[\r\n\t]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, max);

export const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(s || ''));

export const clientIp = (request) => request.headers.get('CF-Connecting-IP') || 'unknown';

/**
 * Limite de débit sur les écritures (5 envois / minute / adresse IP).
 * Utilise la liaison Cloudflare « RATE_LIMITER » (wrangler.jsonc) si elle existe.
 * @returns {Promise<{ok: boolean, retryAfter?: number}>}
 */
export async function rateLimit(env, request, scope = 'write') {
    if (!env.RATE_LIMITER || typeof env.RATE_LIMITER.limit !== 'function') return { ok: true };
    try {
        const { success } = await env.RATE_LIMITER.limit({ key: `${scope}:${clientIp(request)}` });
        return success ? { ok: true } : { ok: false, retryAfter: 60 };
    } catch (_) {
        return { ok: true };
    }
}

/**
 * Envoie l'e-mail à l'entreprise via Resend.
 * @returns {Promise<{ok: true} | {ok: false, status: number, detail: string}>}
 */
export async function sendMail(env, { replyName, replyEmail, subject, html, text, attachments = [] }) {
    let res;
    try {
        res = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({
                from: env.MAIL_FROM,
                to: String(env.MAIL_TO)
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean),
                reply_to: `${String(replyName || '').replace(/[<>"]/g, '')} <${replyEmail}>`,
                subject,
                html,
                text,
                attachments,
            }),
        });
    } catch (_) {
        return { ok: false, status: 502, detail: 'Resend injoignable.' };
    }
    if (!res.ok) {
        const detail = oneLine(await res.text().catch(() => ''), 200);
        console.error('Resend', res.status, detail);
        return { ok: false, status: 502, detail: `Resend ${res.status} : ${detail}` };
    }
    return { ok: true };
}
