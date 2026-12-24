/**
 * DMTO – modèle de l'e-mail envoyé à l'entreprise quand un formulaire du site est rempli.
 * ===================================================================================
 * Utilisé par contact.js. Tout le texte et la mise en forme de l'e-mail sont ici.
 * Mise en page en tableaux + styles en ligne : c'est ce que les messageries
 * (Gmail, iCloud, Outlook, Apple Mail…) affichent le mieux.
 */

const SITE_URL = 'https://dmtosarl.com';
const LOGO_URL = `${SITE_URL}/assets/icons/logo-mark.png`;

const C = {
    navy: '#0b3b6e',
    blue: '#0b72b9',
    sky: '#2ba8e0',
    bg: '#f4f7fb',
    card: '#ffffff',
    line: '#e3e9f1',
    txt: '#1d2b3a',
    mut: '#5b6b7c',
};
const FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

// Les 3 formulaires du site
const KINDS = {
    devis: { tag: 'Demande de devis', title: 'Nouvelle demande de devis', received: 'Reçue', messageLabel: 'Besoin du client' },
    candidature: { tag: 'Recrutement', title: 'Nouvelle candidature', received: 'Reçue', messageLabel: 'Message du candidat' },
    contact: { tag: 'Contact', title: 'Nouveau message', received: 'Reçu', messageLabel: 'Message' },
};

// Champs affichés dans « Détails », dans cet ordre
const DETAIL_LABELS = {
    service: 'Service concerné',
    domaine: 'Domaine',
    date_rdv: 'Rendez-vous souhaité',
};

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const nl2br = (s) => esc(s).replace(/\r?\n/g, '<br>');

// Devine le type de formulaire (champ « formulaire », sinon l'objet)
export const kindOf = (formName, subject) => {
    if (KINDS[formName]) return formName;
    const s = String(subject || '').toLowerCase();
    if (s.includes('devis')) return 'devis';
    if (s.includes('candidature')) return 'candidature';
    return 'contact';
};

// « 06 12 34 56 78 » -> « +33612345678 » pour le lien d'appel
const telHref = (phone) => {
    const d = String(phone).replace(/[^\d+]/g, '');
    if (/^0\d{9}$/.test(d)) return '+33' + d.slice(1);
    return d;
};

const frDate = (date) => {
    try {
        const day = date.toLocaleDateString('fr-FR', { timeZone: 'Europe/Paris', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
        const time = date.toLocaleTimeString('fr-FR', { timeZone: 'Europe/Paris', hour: '2-digit', minute: '2-digit' }).replace(':', 'h');
        return `${day} à ${time}`;
    } catch (_) {
        return date.toISOString();
    }
};

const fmtSize = (bytes) => `${Math.max(bytes / 1048576, 0.01).toFixed(2).replace('.', ',')} Mo`;

/**
 * @param {object} p
 * @param {Record<string,string>} p.fields   valeurs du formulaire (nom, email, telephone, service, besoin…)
 * @param {Array<[string,string]>} p.extra   autres champs éventuels [libellé, valeur]
 * @param {Array<{name:string,size:number}>} p.files  pièces jointes
 * @param {string} p.kind     devis | candidature | contact
 * @param {string} p.subject  objet de l'e-mail
 * @param {boolean} p.test    envoi de test (?test)
 * @param {Date} p.receivedAt
 */
export function buildEmail({ fields, extra = [], files = [], kind, subject, test = false, receivedAt = new Date() }) {
    const k = KINDS[kind] || KINDS.contact;
    const f = (key) => String(fields[key] || '').trim();
    const nom = f('nom');
    const email = f('email');
    const phone = f('telephone');
    const who = [f('profil'), f('societe')].filter(Boolean).join(' · ');
    const message = f('besoin') || f('message');
    const when = frDate(receivedAt);

    const details = [
        ...Object.entries(DETAIL_LABELS)
            .map(([key, label]) => [label, f(key)])
            .filter(([, v]) => v),
        ...extra,
    ];

    const replyHref = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent('Re : ' + subject.replace(/^\[TEST\]\s*/, ''))}`;
    const preheader = `${k.title} de ${nom}${f('service') || f('domaine') ? ' – ' + (f('service') || f('domaine')) : ''}${files.length ? ` · ${files.length} pièce${files.length > 1 ? 's' : ''} jointe${files.length > 1 ? 's' : ''}` : ''}`;

    // ---------- blocs HTML ----------
    const sectionTitle = (t) =>
        `<p style="margin:0 0 10px;font:700 12px/1.4 ${FONT};letter-spacing:.08em;text-transform:uppercase;color:${C.mut}">${esc(t)}</p>`;

    const button = (href, label, primary) =>
        `<td style="padding:0 10px 10px 0"><a href="${esc(href)}" style="display:inline-block;padding:12px 20px;border-radius:10px;font:600 15px/1 ${FONT};text-decoration:none;${
            primary ? `background:${C.navy};color:#ffffff;border:1px solid ${C.navy}` : `background:#ffffff;color:${C.navy};border:1px solid ${C.line}`
        }">${esc(label)}</a></td>`;

    const detailRows = details
        .map(
            ([label, value], i) => `<tr>
              <td width="38%" style="width:38%;padding:12px 14px 12px 0;vertical-align:top;font:14px/1.5 ${FONT};color:${C.mut};${i ? `border-top:1px solid ${C.line};` : ''}">${esc(label)}</td>
              <td style="padding:12px 0;vertical-align:top;font:600 15px/1.5 ${FONT};color:${C.txt};${i ? `border-top:1px solid ${C.line};` : ''}">${nl2br(value)}</td>
            </tr>`,
        )
        .join('');

    const fileRows = files
        .map((file, i) => {
            const ext = (file.name.split('.').pop() || '').toUpperCase().slice(0, 4);
            return `<tr>
              <td width="52" style="width:52px;padding:10px 12px 10px 0;${i ? `border-top:1px solid ${C.line};` : ''}">
                <div style="width:44px;height:44px;border-radius:10px;background:${C.bg};border:1px solid ${C.line};text-align:center;font:700 11px/44px ${FONT};color:${C.blue}">${esc(ext)}</div>
              </td>
              <td style="padding:10px 0;${i ? `border-top:1px solid ${C.line};` : ''}">
                <p style="margin:0;font:600 15px/1.4 ${FONT};color:${C.txt};word-break:break-all">${esc(file.name)}</p>
                <p style="margin:2px 0 0;font:13px/1.4 ${FONT};color:${C.mut}">${fmtSize(file.size)} · joint à cet e-mail</p>
              </td>
            </tr>`;
        })
        .join('');

    const card = (inner, pad = 28) =>
        `<tr><td style="padding:0 0 16px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.card};border:1px solid ${C.line};border-radius:16px">
          <tr><td style="padding:${pad}px">${inner}</td></tr></table></td></tr>`;

    const html = `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${esc(subject)}</title>
</head>
<body style="margin:0;padding:0;background:${C.bg};-webkit-text-size-adjust:100%">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${esc(preheader)}&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.bg}">
<tr><td align="center" style="padding:28px 14px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:620px">

  <!-- en-tête -->
  <tr><td style="padding:0 0 16px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.card};border:1px solid ${C.line};border-radius:16px;border-top:4px solid ${C.blue}">
      <tr>
        <td style="padding:18px 24px">
          <table role="presentation" cellpadding="0" cellspacing="0"><tr>
            <td style="padding-right:12px"><img src="${LOGO_URL}" width="30" height="40" alt="" style="display:block;border:0;width:30px;height:40px"></td>
            <td>
              <p style="margin:0;font:800 22px/1 ${FONT};letter-spacing:.02em;color:${C.navy}">DMTO</p>
              <p style="margin:4px 0 0;font:12px/1.2 ${FONT};color:${C.mut}">Fibre optique · Bornes · Vidéosurveillance</p>
            </td>
          </tr></table>
        </td>
      </tr>
    </table>
  </td></tr>

  ${
      test
          ? `<tr><td style="padding:0 0 16px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fff7e0;border:1px solid #f2d27a;border-radius:12px">
      <tr><td style="padding:12px 18px;font:14px/1.5 ${FONT};color:#7a5a00"><b>E-mail de test.</b> Envoyé depuis le site en mode test&nbsp;: ce n’est pas une vraie demande.</td></tr></table></td></tr>`
          : ''
  }

  <!-- titre + contact -->
  ${card(`
    <p style="margin:0 0 8px"><span style="display:inline-block;padding:5px 10px;border-radius:999px;background:#e8f3fb;font:700 12px/1 ${FONT};letter-spacing:.04em;color:${C.blue}">${esc(k.tag)}</span></p>
    <h1 style="margin:0;font:800 24px/1.25 ${FONT};color:${C.navy}">${esc(k.title)}</h1>
    <p style="margin:8px 0 22px;font:14px/1.5 ${FONT};color:${C.mut}">${k.received} le ${esc(when)} (heure de Paris), via le formulaire du site.</p>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.bg};border-radius:12px">
      <tr><td style="padding:18px 20px">
        <p style="margin:0;font:700 19px/1.3 ${FONT};color:${C.txt}">${esc(nom)}</p>
        ${who ? `<p style="margin:3px 0 0;font:14px/1.4 ${FONT};color:${C.mut}">${esc(who)}</p>` : ''}
        <p style="margin:12px 0 0;font:15px/1.6 ${FONT};color:${C.txt}">
          <a href="mailto:${esc(email)}" style="color:${C.blue};text-decoration:none">${esc(email)}</a>
          ${phone ? `<br><a href="tel:${esc(telHref(phone))}" style="color:${C.blue};text-decoration:none">${esc(phone)}</a>` : ''}
        </p>
      </td></tr>
    </table>

    <table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:18px"><tr>
      ${button(replyHref, 'Répondre par e-mail', true)}
      ${phone ? button(`tel:${telHref(phone)}`, 'Appeler', false) : ''}
    </tr></table>
  `)}

  ${details.length ? card(`${sectionTitle('Détails')}<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${detailRows}</table>`, 24) : ''}

  ${
      message
          ? card(`${sectionTitle(k.messageLabel)}
    <div style="border-left:3px solid ${C.sky};padding:2px 0 2px 16px;font:15px/1.65 ${FONT};color:${C.txt}">${nl2br(message)}</div>`, 24)
          : ''
  }

  ${files.length ? card(`${sectionTitle(`Pièces jointes (${files.length})`)}<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${fileRows}</table>`, 24) : ''}

  <!-- pied de page -->
  <tr><td style="padding:8px 8px 0;font:12px/1.6 ${FONT};color:${C.mut};text-align:center">
    ${f('consent') ? 'La personne a accepté d’être recontactée au sujet de sa demande.<br>' : ''}
    Pour lui répondre, cliquez simplement sur « Répondre » dans votre messagerie.<br><br>
    <b style="color:${C.navy}">DMTO SARL</b> · Panazol (87) · <a href="tel:+33674772487" style="color:${C.mut};text-decoration:none">06 74 77 24 87</a> · <a href="${SITE_URL}" style="color:${C.mut};text-decoration:none">dmtosarl.com</a><br>
    E-mail envoyé automatiquement par le formulaire du site.
  </td></tr>

</table>
</td></tr>
</table>
</body>
</html>`;

    // ---------- version texte (messageries sans HTML) ----------
    const line = (label, value) => (value ? `${label} : ${value}` : null);
    const text = [
        test ? '*** E-MAIL DE TEST ***\n' : null,
        `DMTO – ${k.title}`,
        `${k.received} le ${when} (heure de Paris), via le formulaire du site.`,
        '',
        'CONTACT',
        line('Nom', nom),
        line('Profil', who),
        line('E-mail', email),
        line('Téléphone', phone),
        details.length ? '\nDÉTAILS' : null,
        ...details.map(([l, v]) => line(l, v)),
        message ? `\n${k.messageLabel.toUpperCase()}\n${message}` : null,
        files.length ? `\nPIÈCES JOINTES (${files.length})` : null,
        ...files.map((file) => `- ${file.name} (${fmtSize(file.size)})`),
        '',
        'Pour répondre, cliquez sur « Répondre » dans votre messagerie.',
        '—',
        'DMTO SARL · Panazol (87) · 06 74 77 24 87 · dmtosarl.com',
    ]
        .filter((l) => l !== null)
        .join('\n');

    return { html, text };
}
