/**
 * DMTO – envoi des formulaires par e-mail (Cloudflare Pages Function + Resend)
 * ===========================================================================
 * Adresse : /api/contact
 *
 * Ce fichier tourne chez Cloudflare (pas dans le navigateur). Il reçoit un
 * formulaire du site (contact, devis ou candidature) avec ses pièces jointes,
 * et envoie UN SEUL e-mail, fichiers joints, à la boîte de DMTO via Resend.
 *
 * Réglages à faire dans Cloudflare (Pages > projet > Settings > Variables) :
 *   RESEND_API_KEY  (secret)  la clé API créée sur resend.com
 *   MAIL_TO                   la boîte qui reçoit, ex. contact@dmto.fr
 *   MAIL_FROM                 l'expéditeur, ex. Site DMTO <site@dmto.fr>
 *                             (le domaine doit être vérifié dans Resend)
 *
 * Tant que ces 3 réglages ne sont pas faits, /api/contact répond « pas prêt »
 * et le site continue d'utiliser l'ancien envoi (Google Drive + Web3Forms).
 *
 * Voir DEPLOIEMENT.md pour la mise en place pas à pas.
 */

import { buildEmail, kindOf } from './email-template.js';

// Limites (les mêmes que dans les formulaires du site)
const MAX_FILES = 5;
const MAX_TOTAL_MB = 10;
const ALLOWED_EXT = ['pdf', 'jpg', 'jpeg', 'png', 'webp', 'doc', 'docx'];

// Champs techniques du formulaire : jamais recopiés dans l'e-mail
const HIDDEN_FIELDS = new Set(['access_key', 'subject', 'from_name', 'botcheck', 'attachment', 'redirect', 'pieces_jointes', 'dossier_drive', 'formulaire']);

// Champs que le modèle d'e-mail place lui-même (contact, détails, message)
const KNOWN_FIELDS = ['nom', 'profil', 'societe', 'email', 'telephone', 'service', 'domaine', 'date_rdv', 'besoin', 'message', 'consent'];

const json = (body, status = 200) =>
    new Response(JSON.stringify(body), {
        status,
        headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
    });

const isReady = (env) => Boolean(env.RESEND_API_KEY && env.MAIL_TO && env.MAIL_FROM);

const escapeHtml = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const oneLine = (s, max) =>
    String(s || '')
        .replace(/[\r\n\t]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, max);

const extOf = (name) => (String(name).includes('.') ? String(name).split('.').pop() : '').toLowerCase();

// Nom de fichier sûr pour la pièce jointe (garde les accents, retire le reste)
const safeName = (name, i) => {
    const clean = String(name || '')
        .replace(/[\\/:*?"<>|\r\n\t]+/g, '_')
        .trim()
        .slice(-120);
    return clean || `piece-jointe-${i + 1}`;
};

// ArrayBuffer -> base64 (par morceaux, pour les gros fichiers)
const toBase64 = (buffer) => {
    const bytes = new Uint8Array(buffer);
    let bin = '';
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin);
};

const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);

// Le formulaire doit venir du site lui-même (évite qu'un autre site s'en serve)
const sameOrigin = (request) => {
    const origin = request.headers.get('Origin');
    if (!origin) return true; // certains navigateurs ne l'envoient pas en même origine
    try {
        return new URL(origin).host === new URL(request.url).host;
    } catch (_) {
        return false;
    }
};

// GET /api/contact : le site demande si l'envoi par Resend est prêt
export const onRequestGet = ({ env }) => json({ ready: isReady(env) });

// POST /api/contact : envoi d'un formulaire
export async function onRequestPost({ request, env }) {
    if (!isReady(env)) return json({ success: false, message: 'Envoi par e-mail pas encore configuré.' }, 503);
    if (!sameOrigin(request)) return json({ success: false, message: 'Origine refusée.' }, 403);

    let form;
    try {
        form = await request.formData();
    } catch (_) {
        return json({ success: false, message: 'Formulaire illisible.' }, 400);
    }

    // Piège à robots : case cachée cochée -> on fait comme si tout allait bien
    if (form.get('botcheck')) return json({ success: true });

    const nom = oneLine(form.get('nom'), 120);
    const email = oneLine(form.get('email'), 200);
    if (!nom || !isEmail(email)) return json({ success: false, message: 'Nom ou e-mail manquant.' }, 400);

    // ---- Pièces jointes
    const files = form.getAll('attachment').filter((f) => f && typeof f === 'object' && 'arrayBuffer' in f && f.size > 0);
    if (files.length > MAX_FILES) return json({ success: false, message: `${MAX_FILES} fichiers maximum.` }, 413);
    const total = files.reduce((s, f) => s + f.size, 0);
    if (total > MAX_TOTAL_MB * 1024 * 1024) return json({ success: false, message: `${MAX_TOTAL_MB} Mo maximum au total.` }, 413);
    const bad = files.find((f) => !ALLOWED_EXT.includes(extOf(f.name)));
    if (bad) return json({ success: false, message: `Type de fichier refusé : ${oneLine(bad.name, 80)}` }, 415);

    const attachments = [];
    for (const [i, f] of files.entries()) {
        attachments.push({ filename: safeName(f.name, i), content: toBase64(await f.arrayBuffer()) });
    }

    // ---- Contenu de l'e-mail (mise en forme : email-template.js)
    const fields = {};
    for (const key of KNOWN_FIELDS) fields[key] = form.getAll(key).filter((v) => typeof v === 'string').join(', ').trim();
    const extra = [];
    for (const key of new Set(form.keys())) {
        if (KNOWN_FIELDS.includes(key) || HIDDEN_FIELDS.has(key)) continue;
        const v = form.getAll(key).filter((x) => typeof x === 'string').join(', ').trim();
        if (v) extra.push([key, v]);
    }

    let subject = oneLine(form.get('subject'), 200).replace(/\[Site DMTO\]\s*/g, '');
    const test = /^\[TEST\]/.test(subject);
    const kind = kindOf(oneLine(form.get('formulaire'), 30), subject);
    if (!subject.replace(/^\[TEST\]\s*/, '')) subject = `${test ? '[TEST] ' : ''}Nouveau message – ${nom}`;

    const { html, text } = buildEmail({
        fields,
        extra,
        files: files.map((f, i) => ({ name: attachments[i].filename, size: f.size })),
        kind,
        subject,
        test,
        receivedAt: new Date(),
    });

    // ---- Envoi via Resend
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
                reply_to: `${nom.replace(/[<>"]/g, '')} <${email}>`,
                subject,
                html,
                text,
                attachments,
            }),
        });
    } catch (e) {
        return json({ success: false, message: 'Resend injoignable.' }, 502);
    }

    if (!res.ok) {
        const detail = oneLine(await res.text().catch(() => ''), 200);
        console.error('Resend', res.status, detail);
        return json({ success: false, message: `Resend ${res.status} : ${detail}` }, 502);
    }
    return json({ success: true, files: files.length });
}
