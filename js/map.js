(() => {
    const root = document.querySelector('[data-loc]');
    if (!root) return;

    // Panazol (centre de la commune) et cadre de la zone d’intervention : 19, 23, nord 24, 87
    const LOC = { lng: 1.3106, lat: 45.8394 };
    const ZONE = { url: './assets/zone-intervention.geojson', bounds: [[0.335, 44.924], [2.611, 46.455]] };
    const HOURS = [
        [9, 12],
        [14, 16]
    ];
    const MAPLIBRE = 'https://cdn.jsdelivr.net/npm/maplibre-gl@5.24.0/dist/';
    const STYLE = 'https://tiles.openfreemap.org/styles/dark';

    const C = { land: '#061f3b', water: '#0b3b6e', green: '#0c3a4c', building: '#0a2d55', road: '#164a80', major: '#2b6cb0', label: '#a9c1da', halo: '#061f3b' };

    const tr = (s) => (window.tr ? window.tr(s) : s);
    const lang = () => (document.documentElement.lang === 'en' ? 'en' : 'fr');
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;



    // local time config 
    const statusEl = root.querySelector('[data-loc-status]');
    const fmtH = (h) => (lang() === 'en' ? (h > 12 ? h - 12 + 'pm' : h === 12 ? '12pm' : h + 'am') : h + 'h');

    function updateStatus() {
        if (!statusEl) return;
        const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
        const get = (t) => (parts.find((p) => p.type === t) || {}).value;
        const day = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[get('weekday')];
        const h = +get('hour') + +get('minute') / 60;
        const weekday = day >= 1 && day <= 5;
        const slot = weekday && HOURS.find(([a, b]) => h >= a && h < b);
        const next = weekday && HOURS.find(([a]) => h < a);
        let text;
        if (slot) text = tr('Ouvert · ferme à') + ' ' + fmtH(slot[1]);
        else if (next) text = tr('Fermé · ouvre à') + ' ' + fmtH(next[0]);
        else if (day >= 1 && day <= 4) text = tr('Fermé · ouvre demain à 9h');
        else text = tr('Fermé · ouvre lundi à 9h');
        statusEl.textContent = text;
        statusEl.classList.toggle('is-open', !!slot);
        statusEl.classList.toggle('is-closed', !slot);
    }
    updateStatus();
    setInterval(updateStatus, 60 * 1000);
    window.addEventListener('langchange', updateStatus);

    const btn = root.querySelector('[data-loc-show]');
    const box = root.querySelector('#loc-gl');
    const fail = root.querySelector('.loc__fail');
    const card = root.querySelector('.loc__card');
    let map = null;

    const loadCss = (href) =>
        new Promise((ok, ko) => {
            const l = Object.assign(document.createElement('link'), { rel: 'stylesheet', href, crossOrigin: 'anonymous' });
            l.onload = ok;
            l.onerror = ko;
            document.head.append(l);
        });
    const loadJs = (src) =>
        new Promise((ok, ko) => {
            if (window.maplibregl) return ok();
            const s = Object.assign(document.createElement('script'), { src, crossOrigin: 'anonymous' });
            s.onload = ok;
            s.onerror = ko;
            document.head.append(s);
        });
    const webglOk = () => {
        try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; }
    };

    const padding = () => {
        const over = card && getComputedStyle(card).position === 'absolute';
        return over ? { left: card.offsetWidth + 40, top: 0, right: 0, bottom: 0 } : { left: 0, top: 0, right: 0, bottom: 0 };
    };

    function brand(m) {
        const set = (id, prop, val) => { try { m.setPaintProperty(id, prop, val); } catch (e) {} };
        m.getStyle().layers.forEach((l) => {
            const id = l.id.toLowerCase();
            if (l.type === 'background') set(l.id, 'background-color', C.land);
            else if (l.type === 'fill' && /water/.test(id)) set(l.id, 'fill-color', C.water);
            else if (l.type === 'fill' && /park|wood|grass|landcover|landuse/.test(id)) set(l.id, 'fill-color', C.green);
            else if (l.type === 'fill' && /building/.test(id)) set(l.id, 'fill-color', C.building);
            else if (l.type === 'fill-extrusion') set(l.id, 'fill-extrusion-color', C.building);
            else if (l.type === 'line' && /waterway|river/.test(id)) set(l.id, 'line-color', C.water);
            else if (l.type === 'line' && /motorway|trunk|primary/.test(id)) set(l.id, 'line-color', C.major);
            else if (l.type === 'line' && /road|highway|street|secondary|tertiary|minor|service|track|path|bridge|tunnel/.test(id)) set(l.id, 'line-color', C.road);
            else if (l.type === 'symbol') {
                set(l.id, 'text-color', C.label);
                set(l.id, 'text-halo-color', C.halo);
            }
        });
    }

    function marker() {
        const el = document.createElement('div');
        el.className = 'loc-marker';

        el.innerHTML = root.querySelector('.loc__pin').innerHTML;
        el.setAttribute('aria-hidden', 'true');
        return el;
    }

    // Zone d’intervention : départements 19, 23, 87 en entier + nord de la Dordogne (arrondissement de Nontron)
    async function showZone(m) {
        let data;
        try {
            data = await (await fetch(ZONE.url)).json();
        } catch (e) {
            return;
        }
        m.addSource('zone', { type: 'geojson', data });
        const inZone = ['!=', ['get', 'code'], '24-sud'];
        m.addLayer({ id: 'zone-fill', type: 'fill', source: 'zone', filter: inZone, paint: { 'fill-color': '#8fd18a', 'fill-opacity': 0.14 } });
        m.addLayer({ id: 'zone-line', type: 'line', source: 'zone', filter: ['all', inZone, ['!=', ['get', 'code'], '24']], paint: { 'line-color': '#8fd18a', 'line-width': 2 } });
        m.addLayer({ id: 'zone-line-24', type: 'line', source: 'zone', filter: ['==', ['get', 'code'], '24'], paint: { 'line-color': '#8fd18a', 'line-width': 2, 'line-dasharray': [3, 2] } });
        m.addLayer({ id: 'zone-rest', type: 'line', source: 'zone', filter: ['==', ['get', 'code'], '24-sud'], paint: { 'line-color': '#2b6cb0', 'line-width': 1, 'line-dasharray': [2, 2] } });
        data.features.filter((f) => f.properties.lx).forEach((f) => {
            const el = document.createElement('div');
            el.className = 'loc-zone-label';
            const small = box.clientWidth < 560; // petit écran : numéros seulement, pour ne pas surcharger
            el.textContent = small ? f.properties.code + (f.properties.code === '24' ? ' ' + tr('nord') : '') : tr(f.properties.nom) + ' (' + f.properties.code + ')';
            if (small) el.classList.add('is-short');
            el.setAttribute('aria-hidden', 'true');
            new window.maplibregl.Marker({ element: el }).setLngLat([f.properties.lx, f.properties.ly]).addTo(m);
        });
        m.fitBounds(ZONE.bounds, { padding: { top: 24, bottom: 24, right: 64, left: (padding().left || 24) }, duration: reduceMotion ? 0 : 900 });
    }

    function showFail() {
        btn.removeAttribute('aria-busy');
        btn.hidden = true;
        fail.hidden = false;
    }

    async function open() {
        if (map) return;
        if (!webglOk()) return showFail();
        btn.setAttribute('aria-busy', 'true');
        try {
            await Promise.all([loadCss(MAPLIBRE + 'maplibre-gl.css'), loadJs(MAPLIBRE + 'maplibre-gl.js')]);
        } catch (e) { return showFail(); }
        const fr = lang() === 'fr';
        box.hidden = false;
        map = new window.maplibregl.Map({
            container: box,
            style: STYLE,
            bounds: ZONE.bounds,
            fitBoundsOptions: { padding: 30 },
            attributionControl: { compact: true },
            cooperativeGestures: true,
            locale: fr ? {
                'CooperativeGesturesHandler.WindowsHelpText': 'Utilisez Ctrl + molette pour zoomer sur la carte',
                'CooperativeGesturesHandler.MacHelpText': 'Utilisez ⌘ + molette pour zoomer sur la carte',
                'CooperativeGesturesHandler.MobileHelpText': 'Utilisez deux doigts pour déplacer la carte',
                'NavigationControl.ZoomIn': 'Zoomer',
                'NavigationControl.ZoomOut': 'Dézoomer',
                'NavigationControl.ResetBearing': 'Réorienter vers le nord',
            } : {},
        });
        map.addControl(new window.maplibregl.NavigationControl({ showCompass: false }), 'top-right');
        map.setPadding(padding());
        new window.maplibregl.Marker({ element: marker(), anchor: 'top', offset: [0, -26] })
            .setLngLat([LOC.lng, LOC.lat])
            .addTo(map);
        map.once('style.load', () => brand(map));
        map.once('load', () => {
            root.classList.add('is-live');
            btn.removeAttribute('aria-busy');
            showZone(map);
            box.querySelector('canvas')?.setAttribute('aria-label', fr ? 'Carte de la zone d’intervention de DMTO' : 'Map of DMTO’s service area');
        });
        map.on('error', (e) => { if (!root.classList.contains('is-live') && e && e.error && /style|Failed to fetch/i.test(String(e.error.message))) showFail(); });
        window.addEventListener('resize', () => map && map.setPadding(padding()));
    }

    btn.addEventListener('click', open);
})();