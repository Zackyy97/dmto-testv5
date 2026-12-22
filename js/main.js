const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const T = (s) => (window.tr ? window.tr(s) : s);

const TF = (tpl, vars = {}) => T(tpl).replace(/\{(\w+)\}/g, (_, k) => (k in vars ? vars[k] : ''));
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

function formaterDateFrance(valeurInput) {
    const date = new Date(valeurInput);

    const dateFr = date.toLocaleDateString('fr-FR', {
        timeZone: 'Europe/Paris',
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    });

    const dateMajuscule = dateFr.charAt(0).toUpperCase() + dateFr.slice(1);

    const heureFr = date.toLocaleTimeString('fr-FR', {
        timeZone: 'Europe/Paris',
        hour: '2-digit',
        minute: '2-digit'
    }).replace(':', 'h');

    return `${dateMajuscule} à ${heureFr} (Heure de Paris)`;
}

const nav = $('.nav');
const menu = $('#menu');
const burger = $('.burger');

const behind = $$('.skip, .topbar, main, footer, .wa, .logo, .nav .wrap > .lang, .burger');

const setMenu = (open) => {
    if (open === menu.classList.contains('open')) return;
    behind.forEach((el) => (el.inert = open));
    menu.classList.toggle('open', open);
    nav.classList.toggle('menu-open', open);
    document.documentElement.classList.toggle('no-scroll', open);
    burger.setAttribute('aria-expanded', open);
    (open ? $('a', menu) : burger).focus({ preventScroll: true });
};
burger.addEventListener('click', () => setMenu(true));
$$('.menu-close, .scrim, .menu a').forEach((el) => el.addEventListener('click', () => setMenu(false)));
addEventListener('keydown', (e) => e.key === 'Escape' && setMenu(false));
matchMedia('(min-width: 981px)').addEventListener('change', (e) => e.matches && setMenu(false));

const shade = () => nav.classList.toggle('scrolled', scrollY > 10);
addEventListener('scroll', shade, { passive: true });
shade();

const reveal = new IntersectionObserver(
    (entries) =>
    entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        reveal.unobserve(e.target);
    }), { threshold: 0.15 },
);
$$('.rv, .eyebrow').forEach((el, i) => {
    el.style.setProperty('--d', (i % 3) * 0.12 + 's');
    reveal.observe(el);
});

const counter = new IntersectionObserver((entries) =>
    entries.forEach((e) => {
        if (!e.isIntersecting) return;
        counter.unobserve(e.target);
        const target = +e.target.dataset.n;
        if (reduceMotion) return (e.target.textContent = target);
        const start = performance.now();
        (function tick(now) {
            const p = Math.min((now - start) / 1400, 1);
            e.target.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
            if (p < 1) requestAnimationFrame(tick);
        })(start);
    }),
);
$$('[data-n]').forEach((el) => {
    if (!reduceMotion) el.textContent = 0;
    counter.observe(el);
});

if ($('#services')) {

    const byId = Object.fromEntries($$('.menu > a[href*="#"]').map((a) => [a.hash.slice(1), a]));
    byId.accueil = $('.menu > a[href="index.html"]');
    const spy = new IntersectionObserver(
        (entries) =>
        entries.forEach((e) => {
            if (!e.isIntersecting || !byId[e.target.id]) return;
            $$('.menu a.active').forEach((a) => a.classList.remove('active'));
            byId[e.target.id].classList.add('active');
        }), { rootMargin: '-45% 0px -50%' },
    );
    $$('main section[id]').forEach((s) => spy.observe(s));
}

// Attachments (free): files are saved in your Google Drive by a small Google Apps Script,
// and the Web3Forms e-mail contains a private link to each file.
// Paste your Apps Script "Web app" URL here (see Code.gs). Leave it empty to hide the upload boxes.
const DRIVE_UPLOAD_URL = 'https://script.google.com/macros/s/AKfycbzq2Qwjaqr76S82Z87bl91oZmkCvsJeuVmBxG1KMo-ZyeXrLZTxMlF9_zBtYi2JdRFJ/exec';
// Direct sending (Cloudflare Pages + Resend): ONE e-mail with every file attached.
// The page asks /api/contact (functions/api/contact.js) whether it is set up.
// If it is not (site still on Vercel, or keys not entered yet), the forms keep
// using the old way below: files -> Google Drive, text + links -> Web3Forms.
// See DEPLOIEMENT.md.
const RESEND_ENDPOINT = '/api/contact';
const resendReady = fetch(RESEND_ENDPOINT, { headers: { Accept: 'application/json' }, cache: 'no-store' })
    .then((r) => (r.ok ? r.json() : {}))
    .then((j) => Boolean(j && j.ready === true))
    .catch(() => false);
// Test mode: open the page with ?test (e.g. https://dmto.com/?test#contact)
// and the e-mail subject starts with [TEST].
const TEST_MODE = new URLSearchParams(location.search).has('test');

const post = (url, data, onProgress, label = 'Web3Forms') =>
    new Promise((resolve) => {
        const xhr = new XMLHttpRequest();
        xhr.open('POST', url);
        xhr.setRequestHeader('Accept', 'application/json');
        xhr.timeout = 180000;
        if (onProgress && xhr.upload) xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total);
        xhr.onload = () => {
            let res = {};
            try {
                res = JSON.parse(xhr.responseText);
            } catch (_) {}
            const ok = xhr.status === 200 && res.success !== false;
            const detail = `${label} ${xhr.status} : ${String(res.message || xhr.responseText || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 160)}`;
            if (!ok) console.warn(detail);
            resolve(ok ? { ok: true } : { ok: false, error: xhr.status === 413 ? 'file_size' : xhr.status === 415 ? 'upload' : 'server', detail });
        };
        xhr.onerror = xhr.ontimeout = () => resolve({ ok: false, error: 'network', detail: `${label} : no response (network/CORS)` });
        xhr.send(data);
    });

const toBase64 = (file) =>
    new Promise((resolve, reject) => {
        const r = new FileReader();
        r.onload = () => resolve(String(r.result).split(',')[1]);
        r.onerror = reject;
        r.readAsDataURL(file);
    });

// Sends the files to Google Drive (Apps Script).
// Plain fetch with a text body and NO upload-progress listener: this is a "simple" request,
// so the browser never sends a CORS preflight (Apps Script cannot answer preflights).
const uploadToDrive = async(files, meta, onProgress) => {
    const step = (p) => onProgress && onProgress(p);
    let body;
    try {
        step(0.05);
        const encoded = [];
        for (const [i, f] of files.entries()) {
            encoded.push({ name: f.name, type: f.type, data: await toBase64(f) });
            step(0.05 + (0.35 * (i + 1)) / files.length);
        }
        body = JSON.stringify({...meta, files: encoded });
    } catch (_) {
        return { ok: false, error: 'upload', detail: 'Drive : could not read the file in the browser' };
    }
    // slow fake progress while Google receives the files (real progress would need the listener)
    let p = 0.4;
    const timer = setInterval(() => step((p += (0.95 - p) * 0.08)), 400);
    try {
        const ctrl = new AbortController();
        const kill = setTimeout(() => ctrl.abort(), 180000);
        const r = await fetch(DRIVE_UPLOAD_URL, { method: 'POST', body, redirect: 'follow', signal: ctrl.signal });
        clearTimeout(kill);
        const text = await r.text();
        let res = {};
        try {
            res = JSON.parse(text);
        } catch (_) {}
        if (res.success) return { ok: true, files: res.files || [], folder: res.folder };
        const detail = `Drive ${r.status} : ${String(res.message || text || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 160)}`;
        console.warn(detail);
        return { ok: false, error: 'upload', detail };
    } catch (e) {
        const detail = 'Drive : no response (' + (e && e.message) + ') — open the /exec link in a private window to check it';
        console.warn(detail);
        return { ok: false, error: 'network', detail };
    } finally {
        clearInterval(timer);
    }
};

['dragover', 'drop'].forEach((type) =>
    addEventListener(type, (e) => {
        const hasFiles = e.dataTransfer && [...e.dataTransfer.types].includes('Files');
        if (hasFiles && !(e.target instanceof Element && e.target.closest('.drop'))) e.preventDefault();
    }),
);

$$('input[type=date]').forEach((i) => (i.min = new Date().toISOString().slice(0, 10)));
const setDateTimeMin = (input) => {
    const now = new Date();
    if (now.getSeconds() || now.getMilliseconds()) now.setMinutes(now.getMinutes() + 1);
    now.setSeconds(0, 0);
    input.min = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};
$$('input[type="datetime-local"]').forEach(setDateTimeMin);

const MESSAGES = {
    validation: 'Presque fini ! Vérifiez simplement les champs en rouge.',
    file_size: 'Vos fichiers sont un peu lourds ({mb} Mo maximum au total). Retirez-en un ou compressez-le, puis réessayez.',
    server: 'Votre message n’a pas pu partir, ce n’est pas de votre faute. Réessayez dans un instant, ou appelez-nous au 06 74 77 24 87.',
    network: 'Pas de connexion Internet pour le moment. Vos informations sont conservées : réessayez dès que le réseau revient.',
    upload: 'Vos fichiers n’ont pas pu être transférés. Réessayez, ou retirez-les : vous pourrez nous les envoyer par e-mail.',
};

/* =====================================================================
   Icônes SVG (trait fin, même style partout)
   ===================================================================== */
const ICONS = {
    user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7.5 8 5.5 8-5.5"/>',
    phone: '<path d="M6.6 3.5h2.6l1.6 4.4-2 1.3a11.5 11.5 0 0 0 6 6l1.3-2 4.4 1.6v2.6a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2Z"/>',
    building: '<path d="M4 20.5V5.5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v15"/><path d="M15 9.5h3a2 2 0 0 1 2 2v9M2.5 20.5h19M8 7.5h3M8 11.5h3M8 15.5h3"/>',
    layers: '<path d="m12 3.5 8.5 4.5-8.5 4.5L3.5 8 12 3.5Z"/><path d="m3.5 12 8.5 4.5 8.5-4.5M3.5 16l8.5 4.5 8.5-4.5"/>',
    chat: '<path d="M20.5 11.5a8 8 0 0 1-11.7 7.1L3.5 20l1.4-4.9a8 8 0 1 1 15.6-3.6Z"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    alert: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.5h.01"/>',
    x: '<path d="M7 7l10 10M17 7 7 17"/>',
    doc: '<path d="M14 3.5H7a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-10Z"/><path d="M14 3.5v5h5M9 13h6M9 16.5h4"/>',
    chevron: '<path d="m6 9 6 6 6-6"/>',
    bolt: '<path d="M13.5 2.5 5 13.5h6.5l-1 8 8.5-11H12.5l1-8Z"/>',
    fiber: '<path d="M2.5 7h5c3.5 0 3.5 10 7 10h7M2.5 12h19M2.5 17h5c3.5 0 3.5-10 7-10h7"/>',
    camera: '<rect x="2.5" y="6.5" width="13" height="11" rx="2.5"/><path d="m15.5 10.5 6-3.5v10l-6-3.5"/>',
    briefcase: '<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M3 12.5h18"/>',
    sparkle: '<path d="M12 3.5 13.9 9l5.6 1.9-5.6 1.9L12 18.5l-1.9-5.7-5.6-1.9L10.1 9Z"/><path d="M19 3.5v3M17.5 5h3"/>',
};
const icon = (name, cls = '') =>
    `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name]}</svg>`;

/* =====================================================================
   Pièces jointes : zone de glisser-déposer premium
   - chaque fichier est d’abord « importé » (lecture locale + animation)
   - le vrai contenu est vérifié (un .exe renommé en .pdf est refusé)
   ===================================================================== */
const FILE_KIND = {
    pdf: 'pdf',
    doc: 'doc',
    docx: 'doc',
    jpg: 'img',
    jpeg: 'img',
    png: 'img',
    webp: 'img',
};
// Signature (premiers octets) attendue pour chaque format
const MAGIC = {
    pdf: (b) => b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46, // %PDF
    png: (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47,
    jpg: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
    jpeg: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
    webp: (b) => b[0] === 0x52 && b[1] === 0x49 && b[8] === 0x57 && b[9] === 0x45, // RIFF....WEBP
    docx: (b) => b[0] === 0x50 && b[1] === 0x4b, // archive ZIP (Office)
    doc: (b) => b[0] === 0xd0 && b[1] === 0xcf,
};
const extOf = (name) => (name.includes('.') ? name.split('.').pop() : '').toLowerCase();
const wait = (ms) => new Promise((r) => setTimeout(r, reduceMotion ? 0 : ms));
// Poids toujours affiché en Mo (ex. « 0,24 Mo », « 3,80 Mo »)
const fmtMo = (bytes) => {
    const sep = document.documentElement.lang === 'en' ? '.' : ',';
    return Math.max(bytes / 1048576, 0.01).toFixed(2).replace('.', sep) + ' ' + T('Mo');
};

function initUpload(form, onState) {
    const box = $('[data-up]', form);
    if (!box) return null;
    if (!DRIVE_UPLOAD_URL && !RESEND_ENDPOINT) {
        box.remove();
        return null;
    }
    const input = $('.up-input', box);
    const drop = $('.drop', box);
    const list = $('.files', box);
    const alertEl = $('.up-alert', box);
    const hint = $('.drop-h', box);
    const maxMb = +box.dataset.maxMb || 10;
    const maxBytes = maxMb * 1048576;
    const maxFiles = +box.dataset.maxFiles || 5;
    const accept = (box.dataset.accept || 'pdf').split(',');
    const types = [...new Set(accept.map((e) => (e === 'jpeg' ? 'jpg' : e)))].map((e) => e.toUpperCase());

    // petit résumé sous la liste : « 2 fichiers · 3,40 Mo sur 10 Mo »
    const sum = document.createElement('p');
    sum.className = 'up-sum';
    sum.setAttribute('aria-live', 'polite');
    list.after(sum);

    let entries = [];
    let lastAlert = null;
    let alertTimer = 0;

    const total = () => entries.reduce((s, e) => s + e.file.size, 0);
    const changed = () => onState && onState();

    /* ---------- message d’erreur rouge sous la zone ---------- */
    const renderAlert = () => {
        if (lastAlert) alertEl.textContent = lastAlert.map(([tpl, vars]) => TF(tpl, vars)).join('\n');
    };
    const hideAlert = () => {
        clearTimeout(alertTimer);
        if (!alertEl.classList.contains('show')) return;
        alertEl.classList.add('fade');
        setTimeout(() => {
            alertEl.classList.remove('show', 'fade');
            alertEl.textContent = '';
            lastAlert = null;
        }, reduceMotion ? 0 : 350);
    };
    const showAlert = (items) => {
        lastAlert = items;
        renderAlert();
        clearTimeout(alertTimer);
        alertEl.classList.remove('fade');
        alertEl.classList.add('show');
        drop.classList.remove('reject');
        void drop.offsetWidth;
        drop.classList.add('reject');
        setTimeout(() => drop.classList.remove('reject'), 900);
        alertTimer = setTimeout(hideAlert, 9000);
    };

    /* ---------- formats acceptés en petites pastilles ---------- */
    const renderHint = () => {
        hint.innerHTML = '';
        types.forEach((t) => {
            const chip = document.createElement('span');
            chip.className = 'chip';
            chip.textContent = t;
            hint.append(chip);
        });
        const lim = document.createElement('span');
        lim.className = 'drop-lim';
        lim.textContent = TF('{n} fichiers max · {mb} Mo au total', { n: maxFiles, mb: maxMb });
        hint.append(lim);
    };
    const renderSum = () => {
        const ready = entries.filter((e) => !e.loading);
        sum.textContent = ready.length ?
            TF(ready.length > 1 ? '{n} fichiers · {used} sur {max}' : '{n} fichier · {used} sur {max}', {
                n: ready.length,
                used: fmtMo(total()),
                max: `${maxMb} ${T('Mo')}`,
            }) :
            '';
    };

    /* ---------- carte d’un fichier ---------- */
    const addItem = (file) => {
        const ext = extOf(file.name);
        const kind = FILE_KIND[ext] || 'doc';
        const li = document.createElement('li');
        li.className = 'file is-loading';
        li.style.setProperty('--p', 0);
        li.innerHTML = `
      <span class="file-thumb ${kind}" aria-hidden="true">
        ${kind === 'img' ? '' : icon('doc', 'doc-ico')}
        <span class="file-ext">${ext.toUpperCase()}</span>
        <svg class="file-ring" viewBox="0 0 40 40"><circle cx="20" cy="20" r="16" pathLength="100"/></svg>
        <span class="file-done">${icon('check')}</span>
      </span>
      <span class="file-info">
        <span class="file-n"></span>
        <span class="file-s"></span>
      </span>
      <button type="button" class="file-x">${icon('x')}</button>
      <span class="file-bar" aria-hidden="true"><i></i></span>`;
        $('.file-n', li).textContent = file.name;
        $('.file-n', li).title = file.name;
        const entry = { file, ext, kind, url: null, el: li, loading: true, reader: null, raf: 0 };
        const x = $('.file-x', li);
        x.addEventListener('click', (e) => removeItem(entry, e.detail === 0));
        list.append(li);
        labelItem(entry);
        load(entry);
        return entry;
    };

    const labelItem = (entry) => {
        $('.file-x', entry.el).setAttribute('aria-label', TF('Retirer {name}', { name: entry.file.name }));
        if (!entry.loading) $('.file-s', entry.el).textContent = `${entry.ext.toUpperCase()} · ${fmtMo(entry.file.size)}`;
    };

    // Lecture locale du fichier + animation de chargement (au moins ~0,9 s pour être lisible)
    const load = (entry) => {
        const MIN = reduceMotion ? 0 : 900;
        const start = performance.now();
        let real = 0;
        let done = false;
        let bytes = null;
        const status = $('.file-s', entry.el);
        const tick = (now) => {
            const t = MIN ? Math.min((now - start) / MIN, 1) : 1;
            const eased = 1 - Math.pow(1 - t, 2);
            const p = Math.min(real, eased);
            entry.el.style.setProperty('--p', p.toFixed(3));
            status.textContent = TF('Import… {p} %', { p: Math.round(p * 100) });
            if (done && t >= 1) return finish(bytes);
            entry.raf = requestAnimationFrame(tick);
        };
        const reader = new FileReader();
        entry.reader = reader;
        reader.onprogress = (e) => e.lengthComputable && (real = e.loaded / e.total);
        reader.onload = () => {
            real = 1;
            done = true;
            bytes = new Uint8Array(reader.result.slice(0, 16));
        };
        reader.onerror = () => {
            real = 1;
            done = true;
        };
        reader.readAsArrayBuffer(entry.file);
        entry.raf = requestAnimationFrame(tick);

        const finish = (head) => {
            entry.reader = null;
            const check = MAGIC[entry.ext];
            if (!head || (check && !check(head))) {
                // contenu qui ne correspond pas à l’extension → refusé
                entries = entries.filter((e) => e !== entry);
                entry.el.classList.add('out');
                setTimeout(() => dispose(entry), reduceMotion ? 0 : 380);
                const fake = ['{name} n’est pas un vrai fichier {ext}.', { name: entry.file.name, ext: entry.ext.toUpperCase() }];
                // s’ajoute aux autres erreurs déjà affichées au lieu de les remplacer
                showAlert(alertEl.classList.contains('show') && lastAlert ? [...lastAlert, fake] : [fake]);
                renderSum();
                return changed();
            }
            if (entry.kind === 'img') {
                entry.url = URL.createObjectURL(entry.file);
                $('.file-thumb', entry.el).style.backgroundImage = `url("${entry.url}")`;
            }
            entry.loading = false;
            entry.el.style.setProperty('--p', 1);
            entry.el.classList.remove('is-loading');
            entry.el.classList.add('is-ready');
            labelItem(entry);
            renderSum();
            changed();
        };
    };

    const dispose = (entry) => {
        entry.el.remove();
        if (entry.url) URL.revokeObjectURL(entry.url);
    };
    const removeItem = (entry, byKeyboard) => {
        cancelAnimationFrame(entry.raf);
        if (entry.reader) entry.reader.abort();
        entries = entries.filter((e) => e !== entry);
        entry.el.classList.add('out');
        setTimeout(() => dispose(entry), reduceMotion ? 0 : 380);
        renderSum();
        hideAlert();
        changed();
        if (byKeyboard) input.focus();
    };

    /* ---------- contrôle des fichiers ajoutés ---------- */
    const addFiles = (incoming) => {
        const problems = [];
        for (const file of incoming) {
            const vars = { name: file.name, types: types.join(', '), mb: maxMb, n: maxFiles };
            if (!accept.includes(extOf(file.name))) {
                problems.push(['Format non accepté : {name}. Formats acceptés : {types}.', vars]);
            } else if (file.size === 0) {
                problems.push(['{name} est vide.', vars]);
            } else if (file.size > maxBytes) {
                problems.push(['{name} dépasse {mb} Mo.', vars]);
            } else if (entries.some((e) => e.file.name === file.name && e.file.size === file.size)) {
                problems.push(['{name} est déjà dans la liste.', vars]);
            } else if (entries.length >= maxFiles) {
                problems.push(['Maximum {n} fichiers : {name} n’a pas été ajouté.', vars]);
            } else if (total() + file.size > maxBytes) {
                problems.push(['Limite de {mb} Mo dépassée : {name} n’a pas été ajouté.', vars]);
            } else {
                entries.push(addItem(file));
            }
        }
        if (problems.length > 3) {
            const more = problems.length - 3;
            problems.splice(3, more, ['… et {n} autres fichiers non ajoutés.', { n: more }]);
        }
        if (problems.length) showAlert(problems);
        else hideAlert();
        changed();
    };

    input.addEventListener('change', () => {
        addFiles([...input.files]);
        input.value = '';
    });
    ['dragenter', 'dragover'].forEach((type) =>
        drop.addEventListener(type, (e) => {
            e.preventDefault();
            drop.classList.add('over');
        }),
    );
    ['dragleave', 'dragend'].forEach((type) =>
        drop.addEventListener(type, (e) => {
            if (e.type === 'dragleave' && drop.contains(e.relatedTarget)) return;
            drop.classList.remove('over');
        }),
    );
    drop.addEventListener('drop', (e) => {
        e.preventDefault();
        drop.classList.remove('over');
        addFiles([...e.dataTransfer.files]);
    });

    addEventListener('langchange', () => {
        renderHint();
        renderSum();
        renderAlert();
        entries.forEach(labelItem);
    });

    renderHint();
    renderSum();

    return {
        maxMb,
        busy: () => entries.some((e) => e.loading),
        files: () => entries.filter((e) => !e.loading).map((e) => e.file),
        markSent: () => entries.forEach((e) => e.el.classList.add('sent')),
        clearAll: () => {
            const old = entries;
            entries = [];
            old.forEach((e, i) => setTimeout(() => e.el.classList.add('out'), reduceMotion ? 0 : i * 90));
            setTimeout(() => old.forEach(dispose), reduceMotion ? 0 : old.length * 90 + 400);
            renderSum();
            hideAlert();
            changed();
        },
    };
}

/* =====================================================================
   Champs : icônes, validation en temps réel, messages sous chaque champ
   ===================================================================== */
const REQUIRED = 'Merci de remplir ce champ.';
const REQUIRED_BOX = 'Cochez cette case pour que nous puissions vous répondre.';
const FIELD_ICON = {
    nom: 'user',
    societe: 'building',
    email: 'mail',
    telephone: 'phone',
    service: 'layers',
    domaine: 'layers',
    besoin: 'chat',
    message: 'chat',
    date_rdv: 'calendar',
};

// Adresse e-mail : on explique précisément ce qui manque
const emailProblem = (v) => {
    if (/\s/.test(v)) return 'Pas d’espace dans une adresse e-mail.';
    const parts = v.split('@');
    if (parts.length < 2) return 'Il manque le « @ » (ex. nom@domaine.fr).';
    if (parts.length > 2) return 'Un seul « @ » est autorisé.';
    const [local, domain] = parts;
    if (!local) return 'Ajoutez votre identifiant avant le « @ ».';
    if (!domain) return 'Ajoutez le domaine après le « @ » (ex. gmail.com).';
    if (!domain.includes('.')) return 'Il manque l’extension (.com, .fr…).';
    const labels = domain.split('.');
    if (labels.some((l) => !l)) return 'Adresse e-mail incorrecte.';
    if (!/^[a-z]{2,}$/i.test(labels[labels.length - 1])) return 'Extension incomplète (.com, .fr…).';
    if (/[^\w.!#$%&'*+/=?^`{|}~-]/.test(local) || /[^a-z0-9.-]/i.test(domain)) return 'Adresse e-mail incorrecte.';
    return '';
};

// Règles par type de champ : sanitize = caractères bloqués à la saisie, check = message d’erreur ('' si valide)
const ruleFor = (el) => {
    const req = el.required;
    const empty = (v) => (req ? REQUIRED : '');
    if (el.type === 'checkbox') return { check: () => (el.checked ? '' : REQUIRED_BOX) };
    if (el.name === 'nom')
        return {
            sanitize: (v) => v.replace(/[^\p{L}\p{M}\s'’-]/gu, ''),
            blocked: 'Les chiffres et caractères spéciaux ne sont pas autorisés.',
            check: (v) =>
                !v.trim() ? empty(v) : v.replace(/[^\p{L}]/gu, '').length < 2 ? 'Nom trop court (2 lettres minimum).' : '',
        };
    if (el.type === 'email')
        return {
            sanitize: (v) => v.replace(/\s/g, ''),
            blocked: 'Les espaces ne sont pas autorisés dans un e-mail.',
            quietPaste: true,
            live: true,
            check: (v) => (!v ? empty(v) : emailProblem(v)),
        };
    if (el.type === 'tel')
        return {
            sanitize: (v) => v.replace(/[^\d\s+().-]/g, ''),
            blocked: 'Seuls les chiffres sont autorisés.',
            live: true,
            check: (v) => {
                const digits = v.replace(/\D/g, '').length;
                if (!v.trim()) return empty(v);
                if (digits < 9) return 'Numéro incomplet : il manque des chiffres.';
                if (digits > 15) return 'Numéro trop long.';
                return '';
            },
        };
    if (el.name === 'date_rdv' || el.type === 'datetime-local')
        return {
            check: (v) => {
                if (!v) return empty(v);
                const d = new Date(v);
                if (Number.isNaN(d.getTime())) return 'Date incorrecte.';
                if (d.getTime() < Date.now()) return 'Choisissez un créneau à venir.';
                return '';
            },
        };
    if (el.tagName === 'TEXTAREA')
        return {
            check: (v) => (!v.trim() ? empty(v) : req && v.trim().length < 10 ? 'Encore quelques mots (10 caractères minimum).' : ''),
        };
    return { check: (v) => (!v.trim() ? empty(v) : '') };
};

/* =====================================================================
   Menu déroulant personnalisé
   La vraie <select> reste dans le formulaire (cachée) : c’est elle qui
   est envoyée. On affiche par-dessus une liste stylée, accessible au
   clavier (flèches, Entrée, Échap, Début/Fin, première lettre).
   ===================================================================== */
const OPTION_INFO = {
    'Bornes électriques': { icon: 'bolt', tone: 'green', sub: 'Recharge de véhicules électriques' },
    'Fibre optique': { icon: 'fiber', tone: 'sky', sub: 'Raccordement FTTH / FTTO, audits' },
    Vidéosurveillance: { icon: 'camera', tone: 'navy', sub: 'Caméras, enregistrement, accès' },
    'Commercial / chargé·e d’affaires': { icon: 'briefcase', tone: 'blue', sub: 'Relation client et suivi de projets' },
    Autre: { icon: 'sparkle', tone: 'grey', sub: 'Un autre besoin ? Dites-nous tout' },
};
let selectCount = 0;

function enhanceSelect(select, ctl, form) {
    const uid = `sel-${++selectCount}`;
    const label = $(`label[for="${select.id}"]`, form);
    if (label && !label.id) label.id = `${uid}-label`;
    const fieldIco = $('.ctl-ico', ctl);

    select.classList.add('sel-native');
    select.tabIndex = -1;
    select.setAttribute('aria-hidden', 'true');

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'sel-btn';
    btn.id = `${uid}-btn`;
    btn.setAttribute('aria-haspopup', 'listbox');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', `${uid}-list`);
    if (label) btn.setAttribute('aria-labelledby', `${label.id} ${btn.id}`);
    btn.innerHTML = `<span class="sel-val"></span>${icon('chevron', 'sel-chev')}`;

    const list = document.createElement('ul');
    list.className = 'sel-list';
    list.id = `${uid}-list`;
    list.setAttribute('role', 'listbox');
    list.tabIndex = -1;
    if (label) list.setAttribute('aria-labelledby', label.id);

    ctl.append(btn, list);
    if (label) label.htmlFor = btn.id;

    let items = [];
    let active = -1;
    let typed = '';
    let typedTimer = 0;
    const opts = () => [...select.options];

    const render = () => {
        list.innerHTML = '';
        items = opts().map((o, i) => {
            const info = OPTION_INFO[o.value] || { icon: 'sparkle', tone: 'grey', sub: '' };
            const li = document.createElement('li');
            li.className = 'sel-opt';
            li.id = `${uid}-opt-${i}`;
            li.setAttribute('role', 'option');
            li.innerHTML = `<span class="sel-tile tone-${info.tone}">${icon(info.icon)}</span>
        <span class="sel-txt"><span class="sel-name"></span><small class="sel-sub"></small></span>
        ${icon('check', 'sel-check')}`;
            $('.sel-name', li).textContent = o.textContent.trim();
            $('.sel-sub', li).textContent = info.sub ? T(info.sub) : '';
            if (!info.sub) $('.sel-sub', li).remove();
            li.addEventListener('pointermove', () => setActive(i, false));
            li.addEventListener('click', () => choose(i));
            list.append(li);
            return li;
        });
        sync();
    };

    // reflète la valeur de la vraie <select> (affichage + icône du champ)
    const sync = () => {
        const i = Math.max(select.selectedIndex, 0);
        const o = select.options[i];
        $('.sel-val', btn).textContent = o ? o.textContent.trim() : '';
        items.forEach((li, j) => li.setAttribute('aria-selected', String(j === i)));
        const info = (o && OPTION_INFO[o.value]) || null;
        if (fieldIco && info) {
            fieldIco.innerHTML = ICONS[info.icon];
            ctl.dataset.tone = info.tone;
        }
    };

    const setActive = (i, scroll = true) => {
        if (i < 0 || i >= items.length) return;
        if (items[active]) items[active].classList.remove('is-active');
        active = i;
        items[i].classList.add('is-active');
        list.setAttribute('aria-activedescendant', items[i].id);
        if (scroll) items[i].scrollIntoView({ block: 'nearest' });
    };

    const isOpen = () => ctl.classList.contains('open');
    const open = () => {
        if (isOpen()) return;
        // s’ouvre vers le haut s’il n’y a pas la place en dessous
        const r = btn.getBoundingClientRect();
        ctl.classList.toggle('drop-up', innerHeight - r.bottom < Math.min(340, items.length * 64 + 20) && r.top > innerHeight - r.bottom);
        ctl.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
        setActive(Math.max(select.selectedIndex, 0));
        list.focus({ preventScroll: true });
        document.addEventListener('pointerdown', outside, true);
    };
    const close = (refocus = true) => {
        if (!isOpen()) return;
        ctl.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
        list.removeAttribute('aria-activedescendant');
        document.removeEventListener('pointerdown', outside, true);
        if (refocus) btn.focus({ preventScroll: true });
    };
    const outside = (e) => !ctl.contains(e.target) && close(false);

    const choose = (i) => {
        const changed = select.selectedIndex !== i;
        select.selectedIndex = i;
        sync();
        close();
        if (changed) {
            select.dispatchEvent(new Event('change', { bubbles: true }));
            btn.classList.remove('picked');
            void btn.offsetWidth;
            btn.classList.add('picked');
        }
    };

    btn.addEventListener('click', () => (isOpen() ? close() : open()));
    btn.addEventListener('keydown', (e) => {
        if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
            e.preventDefault();
            open();
        }
    });

    list.addEventListener('keydown', (e) => {
        const last = items.length - 1;
        switch (e.key) {
            case 'ArrowDown':
                e.preventDefault();
                return setActive(Math.min(active + 1, last));
            case 'ArrowUp':
                e.preventDefault();
                return setActive(Math.max(active - 1, 0));
            case 'Home':
            case 'PageUp':
                e.preventDefault();
                return setActive(0);
            case 'End':
            case 'PageDown':
                e.preventDefault();
                return setActive(last);
            case 'Enter':
            case ' ':
                e.preventDefault();
                return choose(active);
            case 'Escape':
                e.preventDefault();
                return close();
            case 'Tab':
                return close(false);
            default:
                // saisie rapide : taper « f » va sur « Fibre optique »
                if (e.key.length === 1 && /\S/.test(e.key)) {
                    clearTimeout(typedTimer);
                    typed += e.key.toLowerCase();
                    typedTimer = setTimeout(() => (typed = ''), 600);
                    const hit = items.findIndex((li) => $('.sel-name', li).textContent.toLowerCase().startsWith(typed));
                    if (hit >= 0) setActive(hit);
                }
        }
    });
    list.addEventListener('focusout', (e) => {
        if (!ctl.contains(e.relatedTarget)) close(false);
    });

    // après un envoi réussi (form.reset) ou un changement de langue
    form.addEventListener('reset', () => setTimeout(sync));
    addEventListener('langchange', render);
    render();
}

function initFields(form, onChange) {
    const fields = [];

    $$('.fld', form).forEach((fld) => {
        if (fld.matches('[data-up]')) return;
        const el = $('input, select, textarea', fld);
        if (!el || el.type === 'hidden' || el.type === 'file' || el.type === 'radio') return;

        // 1) habillage : icône à gauche, coche / alerte à droite, message dessous
        const ctl = document.createElement('div');
        ctl.className = 'ctl' + (el.tagName === 'TEXTAREA' ? ' ctl--area' : '') + (el.tagName === 'SELECT' ? ' ctl--select' : '');
        el.before(ctl);
        ctl.innerHTML = icon(FIELD_ICON[el.name] || 'chat', 'ctl-ico');
        ctl.append(el);
        if (el.tagName !== 'SELECT') ctl.insertAdjacentHTML('beforeend', `<span class="ctl-state" aria-hidden="true">${icon('check', 'st-ok')}${icon('alert', 'st-bad')}</span>`);
        const msg = document.createElement('p');
        msg.className = 'fld-msg';
        msg.id = `${el.id || el.name}-msg`;
        msg.setAttribute('aria-live', 'polite');
        fld.append(msg);
        el.setAttribute('aria-describedby', msg.id);
        if (el.tagName === 'SELECT') {
            enhanceSelect(el, ctl, form);
            return;
        }

        fields.push({ el, fld, msg, rule: ruleFor(el), touched: false, timer: 0, flashTimer: 0, msgKey: '' });
    });

    // case de consentement : comptée dans la validation (pas de message, le bouton l’indique)
    $$('.chk input[required]', form).forEach((el) =>
        fields.push({ el, fld: el.closest('.chk'), msg: null, rule: ruleFor(el), touched: false, consent: true }),
    );

    const value = (f) => (f.el.type === 'checkbox' ? '' : f.el.value);
    const errorOf = (f) => (f.el.disabled ? '' : f.rule.check(value(f)));

    const setState = (f, state, key = '') => {
        if (!f.msg) return;
        f.fld.classList.toggle('is-valid', state === 'valid');
        f.fld.classList.toggle('is-error', state === 'error');
        f.msgKey = state === 'error' ? key : '';
        f.msg.innerHTML = f.msgKey ? icon('alert') + '<span></span>' : '';
        if (f.msgKey) f.msg.lastChild.textContent = T(f.msgKey);
        const target = f.alt || f.el;
        if (state === 'error') target.setAttribute('aria-invalid', 'true');
        else target.removeAttribute('aria-invalid');
    };

    // mode : 'live' (pendant la frappe), 'blur' (en quittant le champ), 'force' (à l’envoi)
    const paint = (f, mode) => {
        if (f.flashTimer) return;
        clearTimeout(f.timer);
        const err = errorOf(f);
        const filled = !!value(f).trim();
        if (!err) return setState(f, filled ? 'valid' : 'idle');
        if (mode === 'force' || (f.touched && filled) || (mode === 'blur' && f.touched)) return setState(f, 'error', err);
        if (mode === 'live' && f.rule.live && filled) {
            // on laisse l’utilisateur finir de taper avant d’afficher l’erreur
            setState(f, 'idle');
            f.timer = setTimeout(() => {
                const later = errorOf(f);
                setState(f, later ? 'error' : value(f).trim() ? 'valid' : 'idle', later);
            }, 700);
            return;
        }
        setState(f, 'idle');
    };

    // caractère interdit : saisie bloquée + message bref
    const flash = (f) => {
        clearTimeout(f.flashTimer);
        f.flashTimer = 0;
        setState(f, 'error', f.rule.blocked);
        f.fld.classList.remove('flash');
        void f.fld.offsetWidth;
        f.fld.classList.add('flash');
        f.flashTimer = setTimeout(() => {
            f.flashTimer = 0;
            f.fld.classList.remove('flash');
            paint(f, 'live');
        }, 2200);
    };

    fields.forEach((f) => {
        const { el, rule } = f;
        if (f.consent) {
            el.addEventListener('change', onChange);
            return;
        }
        if (rule.sanitize) {
            el.addEventListener('beforeinput', (e) => {
                if (e.data && rule.sanitize(e.data) !== e.data) {
                    e.preventDefault();
                    flash(f);
                }
            });
        }
        el.addEventListener('input', (e) => {
            if (rule.sanitize) {
                const raw = el.value;
                const clean = rule.sanitize(raw);
                if (clean !== raw) {
                    let pos = null;
                    try {
                        pos = el.selectionStart - (raw.length - clean.length);
                    } catch (_) {}
                    el.value = clean;
                    try {
                        if (pos !== null) el.setSelectionRange(pos, pos);
                    } catch (_) {}
                    const pasted = e.inputType && e.inputType.startsWith('insertFrom');
                    if (!(rule.quietPaste && pasted)) {
                        flash(f);
                        onChange();
                        return;
                    }
                }
            }
            paint(f, 'live');
            onChange();
        });
        el.addEventListener('change', () => {
            paint(f, 'live');
            onChange();
        });
        el.addEventListener('blur', () => {
            if (!el.value && !f.touched) return; // on ne crie pas sur un champ simplement traversé
            f.touched = true;
            paint(f, 'blur');
        });
    });

    /* ---------- Particulier / Professionnel : le champ Société n’apparaît que pour les pros ---------- */
    const profil = $('[data-profil]', form);
    const soc = fields.find((f) => f.el.name === 'societe');
    if (profil && soc) {
        const reveal = $('[data-pro-only]', form);
        const applyProfil = () => {
            const pro = ($('input[name="profil"]:checked', form) || {}).value === 'Professionnel';
            profil.classList.toggle('is-pro', pro);
            reveal.classList.toggle('open', pro);
            soc.el.disabled = !pro; // désactivé = non envoyé dans l’e-mail
            soc.el.required = pro;
            soc.rule = ruleFor(soc.el);
            if (!pro) {
                clearTimeout(soc.timer);
                soc.touched = false;
                setState(soc, 'idle');
            }
            onChange();
        };
        $$('input[name="profil"]', form).forEach((r) => r.addEventListener('change', applyProfil));
        form.addEventListener('reset', () => setTimeout(applyProfil));
        applyProfil();
    }

    /* ---------- calendrier (Flatpickr, sinon sélecteur natif stylé) ---------- */
    const dateField = fields.find((f) => f.el.name === 'date_rdv');
    let fp = null;
    const buildPicker = () => {
        if (!dateField || !window.flatpickr) {
            if (dateField) setDateTimeMin(dateField.el);
            return;
        }
        const en = document.documentElement.lang === 'en';
        const current = dateField.el.value;
        if (fp) fp.destroy();
        fp = window.flatpickr(dateField.el, {
            enableTime: true,
            time_24hr: true,
            minuteIncrement: 15,
            dateFormat: 'Y-m-d\\TH:i',
            altInput: true,
            altFormat: en ? 'l, F j, Y \\a\\t H:i' : 'l j F Y \\à H\\hi',
            altInputClass: 'fp-alt',
            minDate: 'today',
            disableMobile: true,
            locale: en || !window.flatpickr.l10ns.fr ? 'default' : window.flatpickr.l10ns.fr,
            defaultHour: 9,
            onChange: () => {
                paint(dateField, 'live');
                onChange();
            },
            onClose: () => {
                if (dateField.el.value) dateField.touched = true;
                paint(dateField, 'blur');
                onChange();
            },
        });
        const alt = fp.altInput;
        alt.id = 'date_rdv-alt';
        alt.setAttribute('aria-describedby', dateField.msg.id);
        alt.placeholder = T(dateField.el.getAttribute('data-fr-placeholder') || dateField.el.placeholder);
        const label = $(`label[for="${dateField.el.id}"]`, form) || $('label[for="date_rdv-alt"]', form);
        if (label) label.htmlFor = alt.id;
        dateField.alt = alt;
        if (current) fp.setDate(current, false);
        paint(dateField, dateField.touched ? 'blur' : 'live');
    };
    buildPicker();
    addEventListener('langchange', buildPicker);

    // nouvelle langue → messages traduits
    addEventListener('langchange', () =>
        fields.forEach((f) => {
            if (f.msgKey && f.msg) f.msg.lastChild.textContent = T(f.msgKey);
        }),
    );

    // remplissage automatique du navigateur
    setTimeout(() => fields.forEach((f) => f.el.value && !f.consent && paint(f, 'live')), 600);

    return {
        // liste des champs encore à compléter (pour le bouton)
        missing: () => fields.filter((f) => errorOf(f)),
        labelOf: (f) => {
            if (f.consent) return T('votre accord');
            const l = $(`label[for="${(f.alt || f.el).id}"]`, form);
            return l ? l.textContent.replace(/\*/g, '').trim() : f.el.name;
        },
        focus: (f) => {
            f.touched = true;
            paint(f, 'force');
            (f.alt || f.el).focus();
            if (f.consent) f.el.closest('.chk').classList.add('nudge'), setTimeout(() => f.el.closest('.chk').classList.remove('nudge'), 700);
        },
        validateAll: () => {
            let ok = true;
            fields.forEach((f) => {
                f.touched = true;
                if (errorOf(f)) ok = false;
                if (!f.consent) paint(f, 'force');
            });
            return ok;
        },
        reset: () => {
            fields.forEach((f) => {
                clearTimeout(f.timer);
                clearTimeout(f.flashTimer);
                f.flashTimer = 0;
                f.touched = false;
                if (f.msg) setState(f, 'idle');
            });
            if (fp) fp.clear();
        },
    };
}

$$('form.f').forEach((form) => {
    const ok = $('.ok', form);
    const err = $('.err', form);
    const button = $('button[type=submit]', form);
    let sending = false;

    // aide sous le bouton : ce qu’il reste à remplir (cliquable)
    const need = document.createElement('p');
    need.className = 'need';
    need.setAttribute('aria-live', 'polite');
    button.after(need);

    let fields = null;
    let up = null;
    const refresh = () => {
        if (!fields) return;
        const missing = fields.missing();
        const busy = up && up.busy();
        button.disabled = !sending && (missing.length > 0 || busy);
        need.innerHTML = '';
        if (sending) return;
        if (busy) {
            need.textContent = T('Import des fichiers en cours…');
            return;
        }
        if (!missing.length) return;
        need.append(T('Pour envoyer, complétez :') + ' ');
        missing.forEach((f, i) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.textContent = fields.labelOf(f);
            b.addEventListener('click', () => fields.focus(f));
            need.append(b);
            if (i < missing.length - 1) need.append(', ');
        });
    };
    up = initUpload(form, refresh);
    fields = initFields(form, refresh);
    addEventListener('langchange', refresh);
    refresh();

    const sendbar = document.createElement('div');
    const sendtext = document.createElement('p');
    if (up) {
        sendbar.className = 'sendbar';
        sendbar.setAttribute('aria-hidden', 'true');
        sendbar.innerHTML = '<i></i>';
        sendtext.className = 'sendtxt';
        sendtext.setAttribute('aria-live', 'polite');
        button.after(sendbar, sendtext);
    }
    const setProgress = (p) => {
        sendbar.style.setProperty('--p', p.toFixed(3));
        sendtext.textContent = p >= 1 ? T('Traitement…') : TF('Envoi en cours… {p} %', { p: Math.round(p * 100) });
    };

    let sentCount = 0;
    const renderSub = () => {
        $$('.ok-sub', ok).forEach((el) => el.remove());
        if (!sentCount) return;
        const sub = document.createElement('span');
        sub.className = 'ok-sub';
        sub.textContent = TF(sentCount > 1 ? '{n} fichiers joints bien reçus.' : '{n} fichier joint bien reçu.', {
            n: sentCount,
        });
        ok.append(sub);
    };
    addEventListener('langchange', renderSub);

    const showError = (code, detail) => {
        err.textContent = TF(MESSAGES[code] || MESSAGES.server, { mb: up ? up.maxMb : 10 });
        // ?test mode: show the real technical reason under the message
        if (TEST_MODE && detail) err.textContent += ' [TEST — ' + detail + ']';
        err.classList.add('show');
        err.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest' });
    };

    form.addEventListener('submit', async(e) => {
        e.preventDefault();
        if (sending) return;
        ok.classList.remove('show');
        err.classList.remove('show');

        if (!fields.validateAll() || (up && up.busy())) {
            refresh();
            return showError('validation');
        }

        const data = new FormData(form);
        const dateRdv = $('input[name="date_rdv"]', form);
        if (dateRdv && dateRdv.value) data.set('date_rdv', formaterDateFrance(dateRdv.value));
        const picked = up ? up.files() : [];
        data.delete('attachment');
        // Objet de l’e-mail reçu : on ajoute le nom et le service (ex. « … – Marie Dupont · Fibre optique »)
        const who = [data.get('nom'), data.get('service') || data.get('poste') || data.get('domaine')].map((v) => String(v || '').trim()).filter(Boolean);
        if (who.length) data.set('subject', `${data.get('subject')} – ${who.join(' · ')}`);
        if (TEST_MODE) data.set('subject', '[TEST] ' + data.get('subject'));
        sending = true;
        refresh();
        button.classList.add('loading');
        button.setAttribute('aria-busy', 'true');
        if (picked.length) {
            setProgress(0);
            sendbar.classList.add('on');
            sendtext.classList.add('on');
        }

        let result = { ok: true };
        if (await resendReady) {
            // Cloudflare + Resend: text and files leave together, one e-mail with attachments
            picked.forEach((f) => data.append('attachment', f, f.name));
            result = await post(RESEND_ENDPOINT, data, picked.length ? setProgress : null, 'Resend');
        } else if (picked.length) {
            // Old way: 1) files -> Google Drive, 2) text + file links -> Web3Forms (free plan)
            result = await uploadToDrive(picked, { form: form.dataset.form, nom: data.get('nom') || '' }, setProgress);
            if (result.ok) {
                data.set('pieces_jointes', result.files.map((f) => `${f.name} : ${f.url}`).join('\n'));
                if (result.folder) data.set('dossier_drive', result.folder);
            }
        }
        if (result.ok && !(await resendReady)) result = await post(form.getAttribute('action'), data, null);

        button.classList.remove('loading');
        button.removeAttribute('aria-busy');
        sending = false;

        if (result && result.ok) {
            if (picked.length) {
                setProgress(1);
                up.markSent();
                await wait(900);
            }
            sendbar.classList.remove('on');
            sendtext.classList.remove('on');
            form.reset();
            fields.reset();
            if (up) up.clearAll();
            sentCount = picked.length;
            renderSub();
            ok.classList.add('show');
            ok.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest' });
        } else {
            sendbar.classList.remove('on');
            sendtext.classList.remove('on');
            showError(result.error, result.detail);
        }
        refresh();
    });
});

$$('.work').forEach((card) =>
    card.addEventListener('click', (e) => {
        e.preventDefault();
        const overlay = document.createElement('div');
        overlay.className = 'lb';
        overlay.setAttribute('role', 'dialog');
        overlay.setAttribute('aria-modal', 'true');
        overlay.innerHTML = `<div class="lbx"><button class="lbc" aria-label="${T('Fermer')}">×</button></div>`;
        const box = $('.lbx', overlay);
        // Carte avec plusieurs photos (.work-slides) → diaporama ; sinon une seule image
        const show = $('.work-slides', card) ? buildSlideshow(card, box) : null;
        if (!show) {
            const picture = $('.ph', card).cloneNode(true);
            picture.style.height = 'min(60svh, 420px)';
            // texte à droite de la photo (ordinateur) ou dessous (téléphone)
            const body = document.createElement('div');
            body.className = 'lbx-body';
            const caption = document.createElement('p');
            caption.className = 'lbx-title';
            caption.textContent = $('.lab', card).firstChild.textContent.trim();
            body.append(caption);
            // Liste numérotée sous la légende (ex. 1re image : chiffres clés)
            const details = $('.work-details', card);
            if (details) {
                const list = details.cloneNode(true);
                list.hidden = false;
                body.append(list);
            }
            // Texte de présentation sous la légende (ex. carte Audits FTTH)
            const more = $('.work-text', card);
            if (more) {
                const txt = more.cloneNode(true);
                txt.hidden = false;
                // bouton d’action (dans la carte, un lien ne peut pas en contenir un autre : on le crée ici)
                $$('.work-text__cta', txt).forEach((m) => {
                    const a = document.createElement('a');
                    a.className = 'btn work-text__btn';
                    a.href = m.dataset.href;
                    a.innerHTML = '<span></span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>';
                    a.firstChild.textContent = m.textContent;
                    m.replaceWith(a);
                });
                body.append(txt);
                box.classList.add('lbx--text');
            }
            box.prepend(picture);
            box.append(body);
        }

        const close = () => {
            overlay.classList.remove('on');
            setTimeout(() => overlay.remove(), 300);
            removeEventListener('keydown', onKey);
            if (show) show.destroy();
            card.focus();
        };
        const onKey = (ev) => {
            if (ev.key === 'Escape') close();
            else if (show && ev.key === 'ArrowRight') show.next();
            else if (show && ev.key === 'ArrowLeft') show.prev();
        };
        overlay.addEventListener(
            'click',
            (ev) => (ev.target === overlay || ev.target.classList.contains('lbc')) && close(),
        );
        addEventListener('keydown', onKey);
        document.body.append(overlay);
        requestAnimationFrame(() => overlay.classList.add('on'));
        $('.lbc', overlay).focus();
    }),
);

/* =====================================================================
   Diaporama « Nos réalisations » : les photos défilent seules toutes les 3 s
   (bouton pause, flèches, miniatures, glisser du doigt sur téléphone)
   ===================================================================== */
const SLIDE_MS = 3000; // durée d'affichage de chaque photo

function buildSlideshow(card, box) {
    const ICO = {
        prev: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>',
        next: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>',
        pause: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>',
        play: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z"/></svg>',
    };
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Contenu : 1re diapo = titre + liste de la carte, les suivantes = <figure>
    const items = $$('.work-slides figure', card).map((fig, i) => {
        const text = document.createElement('div');
        text.className = 'ss__txt';
        const h = document.createElement('h3');
        if (i === 0) {
            h.textContent = $('.lab', card).firstChild.textContent.trim();
            text.append(h);
            const details = $('.work-details', card);
            if (details) {
                const list = details.cloneNode(true);
                list.hidden = false;
                // chiffre + texte dans un seul bloc : « + 500 km de câbles… » se lit d'un trait
                $$('li', list).forEach((li) => {
                    const line = document.createElement('span');
                    line.className = 'wd-line';
                    line.append(...li.childNodes);
                    li.append(line);
                });
                text.append(list);
            }
        } else {
            h.textContent = $('figcaption', fig).textContent.trim();
            text.append(h);
            const desc = $('p', fig);
            if (desc) {
                const p = document.createElement('p');
                p.textContent = desc.textContent.trim();
                text.append(p);
            }
        }
        return { src: fig.dataset.src, alt: T(fig.dataset.alt || ''), text };
    });
    const n = items.length;

    box.classList.add('lbx--show');
    box.insertAdjacentHTML(
        'beforeend',
        `<div class="ss">
            <div class="ss__stage">
                <div class="ss__slides"></div>
                <button class="ss__nav ss__nav--prev" type="button" aria-label="${T('Photo précédente')}">${ICO.prev}</button>
                <button class="ss__nav ss__nav--next" type="button" aria-label="${T('Photo suivante')}">${ICO.next}</button>
                <div class="ss__bottom">
                    <button class="ss__pause" type="button" aria-label="${T('Mettre en pause')}">${ICO.pause}</button>
                    <div class="ss__bars"></div>
                    <span class="ss__count"></span>
                </div>
            </div>
            <div class="ss__info">
                <div class="ss__texts" aria-live="polite"></div>
                <div class="ss__thumbs"></div>
            </div>
        </div>`,
    );
    const stage = $('.ss__stage', box),
        slidesBox = $('.ss__slides', box),
        bars = $('.ss__bars', box),
        count = $('.ss__count', box),
        texts = $('.ss__texts', box),
        thumbs = $('.ss__thumbs', box),
        pauseBtn = $('.ss__pause', box);

    const slides = items.map((it, i) => {
        const sl = document.createElement('div');
        sl.className = 'ss__slide';
        sl.innerHTML = `<div class="ss__bg"></div><img alt="" decoding="async" />`;
        $('img', sl).alt = it.alt;
        slidesBox.append(sl);
        texts.append(it.text);
        bars.insertAdjacentHTML('beforeend', '<span><i></i></span>');
        const th = document.createElement('button');
        th.type = 'button';
        th.className = 'ss__thumb';
        th.setAttribute('aria-label', `${T('Voir la photo')} ${i + 1} / ${n}`);
        th.innerHTML = `<img src="${it.src}" alt="" loading="lazy" decoding="async" />`;
        th.addEventListener('click', () => go(i));
        thumbs.append(th);
        return sl;
    });
    const fills = $$('.ss__bars i', box);

    // chargement : la photo affichée + la suivante
    const load = (i) => {
        const sl = slides[(i + n) % n],
            it = items[(i + n) % n],
            img = $('img', sl);
        if (!img.getAttribute('src')) {
            img.src = it.src;
            $('.ss__bg', sl).style.backgroundImage = `url("${it.src}")`;
        }
    };

    let cur = -1,
        elapsed = 0,
        last = 0,
        raf = 0,
        userPaused = false;
    const paused = () => userPaused || document.hidden;

    function go(i) {
        i = (i + n) % n;
        load(i);
        load(i + 1);
        slides.forEach((sl, k) => sl.classList.toggle('is-on', k === i));
        $$('.ss__txt', texts).forEach((t, k) => t.classList.toggle('is-on', k === i));
        $$('.ss__thumb', thumbs).forEach((t, k) => t.classList.toggle('is-on', k === i));
        fills.forEach((f, k) => (f.style.transform = `scaleX(${k < i ? 1 : 0})`));
        count.textContent = `${i + 1} / ${n}`;
        cur = i;
        elapsed = 0;
    }
    const tick = (t) => {
        const dt = last ? t - last : 0;
        last = t;
        if (!paused()) {
            elapsed += dt;
            fills[cur].style.transform = `scaleX(${Math.min(elapsed / SLIDE_MS, 1)})`;
            if (elapsed >= SLIDE_MS) go(cur + 1);
        }
        raf = requestAnimationFrame(tick);
    };
    const setPause = (on) => {
        userPaused = on;
        pauseBtn.innerHTML = on ? ICO.play : ICO.pause;
        pauseBtn.setAttribute('aria-label', T(on ? 'Reprendre le défilement' : 'Mettre en pause'));
        box.classList.toggle('is-paused', on);
    };

    $('.ss__nav--prev', box).addEventListener('click', () => go(cur - 1));
    $('.ss__nav--next', box).addEventListener('click', () => go(cur + 1));
    pauseBtn.addEventListener('click', () => setPause(!userPaused));
    // glisser du doigt sur téléphone
    let x0 = null;
    stage.addEventListener('pointerdown', (e) => {
        if (e.pointerType !== 'mouse') x0 = e.clientX;
    });
    stage.addEventListener('pointerup', (e) => {
        if (x0 === null) return;
        const dx = e.clientX - x0;
        x0 = null;
        if (Math.abs(dx) > 40) go(cur + (dx < 0 ? 1 : -1));
    });
    stage.addEventListener('pointercancel', () => (x0 = null));

    if (reduce) box.classList.add('ss--still');
    go(0);
    raf = requestAnimationFrame(tick);

    return {
        next: () => go(cur + 1),
        prev: () => go(cur - 1),
        destroy: () => cancelAnimationFrame(raf),
    };
}

/* =====================================================================
   Clic sur l’e-mail ou le téléphone = copié + petit message « Copié ! » en bas
   (sur ordinateur ; sur téléphone le lien garde son rôle : appeler / écrire)
   ===================================================================== */
(() => {
    const COPY_ON_MOBILE = false; // mets true pour copier aussi sur téléphone (au lieu d’appeler)

    const tr = (s) => (window.tr ? window.tr(s) : s); // traduction FR/EN du site
    const isDesktop = () => matchMedia('(hover: hover) and (pointer: fine)').matches;

    // Ce qui est copié : l’adresse e-mail, ou le numéro au format international
    const valueOf = (a) => {
        if (a.dataset.copy) return a.dataset.copy;
        const href = decodeURIComponent(a.getAttribute('href'));
        if (href.startsWith('mailto:')) return href.slice(7).split('?')[0];
        const n = href.slice(4).replace(/[^\d+]/g, '');
        return n.startsWith('+33') ? '+33 ' + n.slice(3).replace(/(\d)(\d{2})(\d{2})(\d{2})(\d{2})/, '$1 $2 $3 $4 $5') : n;
    };

    // Petit message en bas de l’écran
    let toast;
    let timer = 0;
    const showToast = (text) => {
        if (!toast) {
            toast = document.createElement('div');
            toast.className = 'copy-toast';
            toast.setAttribute('role', 'status');
            toast.setAttribute('aria-live', 'polite');
            document.body.append(toast);
        }
        toast.innerHTML =
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg><strong></strong><small></small>';
        toast.querySelector('strong').textContent = tr('Copié !');
        toast.querySelector('small').textContent = text;
        toast.classList.remove('show');
        void toast.offsetWidth; // relance l’animation à chaque clic
        toast.classList.add('show');
        clearTimeout(timer);
        timer = setTimeout(() => toast.classList.remove('show'), 2200);
    };

    // Copie dans le presse-papiers (avec une solution de secours pour les vieux navigateurs)
    const copy = async(text) => {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch (_) {
            const t = document.createElement('textarea');
            t.value = text;
            t.setAttribute('readonly', '');
            t.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
            document.body.append(t);
            t.select();
            let ok = false;
            try {
                ok = document.execCommand('copy');
            } catch (_) {}
            t.remove();
            return ok;
        }
    };

    // Liens concernés : pied de page, bloc contact de l’accueil, encadré du devis
    // (ou n’importe quel lien auquel tu ajoutes data-copy="…")
    const links = document.querySelectorAll(
        'footer a[href^="mailto:"], footer a[href^="tel:"], .contact a[href^="mailto:"], .contact a[href^="tel:"], aside a[href^="mailto:"], aside a[href^="tel:"], a[data-copy]',
    );

    links.forEach((a) => {
        // seulement les liens qui affichent vraiment l’adresse ou le numéro (pas « Appeler »)
        if (!a.dataset.copy && !/[@\d]/.test(a.textContent)) return;
        const value = valueOf(a);

        a.classList.add('copyable');
        const setTip = () => a.setAttribute('data-tip', tr('Cliquer pour copier'));
        setTip();
        addEventListener('langchange', setTip);

        a.addEventListener('click', async(e) => {
            // Ctrl/Cmd + clic garde le comportement normal (ouvrir la messagerie)
            if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
            if (!COPY_ON_MOBILE && !isDesktop()) return;
            e.preventDefault();
            if (!(await copy(value))) return;
            a.classList.remove('copied');
            void a.offsetWidth;
            a.classList.add('copied');
            setTimeout(() => a.classList.remove('copied'), 1200);
            showToast(value);
        });
    });
})();