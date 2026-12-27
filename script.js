// Portfolio Romain Fert : la baie serveur (menu, filtres, LED, tiroirs, titres Matrix, schéma réseau)
{
const $ = s => document.querySelector(s);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Menu mobile */
const menuBtn = $('#mobileMenu'), navLinks = $('#navLinks');
if (menuBtn && navLinks) {
    const setMenu = open => { navLinks.classList.toggle('open', open); menuBtn.setAttribute('aria-expanded', open); menuBtn.textContent = open ? '✕' : '☰'; };
    menuBtn.addEventListener('click', () => setMenu(!navLinks.classList.contains('open')));
    navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
}

/* Filtres des projets */
const filters = document.querySelectorAll('.filters button');
filters.forEach(b => b.addEventListener('click', () => {
    filters.forEach(o => o.setAttribute('aria-pressed', o === b));
    document.querySelectorAll('.card').forEach(c => { c.hidden = b.dataset.f !== 'all' && c.dataset.cat !== b.dataset.f; });
}));

/* LED : chacune clignote à son rythme */
document.querySelectorAll('.led').forEach(l => { l.style.setProperty('--d', (-Math.random() * 3).toFixed(2) + 's'); l.style.setProperty('--s', (1.4 + Math.random() * 2.6).toFixed(2) + 's'); });

/* Équipements de la baie : ils sortent comme un tiroir avant d'ouvrir leur section */
document.querySelectorAll('a.u').forEach(u => u.addEventListener('click', e => {
    if (still || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); u.classList.add('out');
    const href = u.getAttribute('href');
    setTimeout(() => {
        u.classList.remove('out');
        if (href.startsWith('#')) { const t = document.querySelector(href); if (t) t.scrollIntoView({ behavior: 'smooth' }); history.replaceState(null, '', href); }
        else location.href = href;
    }, 320);
}));

/* Texte qui se déchiffre façon Matrix : symboles qui défilent, dans la couleur d'origine du titre */
const MATRIX = 'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ0123456789';
const glyph = () => MATRIX[Math.random() * MATRIX.length | 0];
const decrypt = el => {
    if (still || el.dataset.busy) return;
    el.dataset.busy = 1;
    if (!el.hasAttribute('aria-label')) el.setAttribute('aria-label', el.textContent.trim());
    // Chaque bout de texte passe dans une enveloppe le temps de l'animation, pour colorer les symboles un par un
    const nodes = [], walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) nodes.push(walk.currentNode);
    const parts = nodes.map(n => { const w = document.createElement('span'); n.replaceWith(w); return [w, n, n.textContent]; });
    const esc = ch => ch == '<' ? '&lt;' : ch == '&' ? '&amp;' : ch;
    const isChar = ch => /\p{L}|\p{N}/u.test(ch);
    // Les lettres apparaissent une par une, de gauche à droite. Les symboles en attente sont cyan,
    // le prochain à se transformer brille en blanc, comme la tête d'une colonne de Matrix
    const total = parts.reduce((n, [, , t]) => n + [...t].filter(isChar).length, 0);
    const tick = Math.max(65, Math.min(120, 1700 / total));
    let shown = -2;
    const step = () => {
        let i = 0;
        parts.forEach(([w, , txt]) => {
            w.innerHTML = [...txt].map(ch => {
                if (!isChar(ch)) return esc(ch);
                const k = i++;
                if (k < shown) return esc(ch);
                // La vraie lettre garde sa place (invisible) et le symbole s'affiche par-dessus : la mise en page ne bouge pas
                return `<span class="mx${k == Math.max(shown, 0) ? ' hd' : ''}" data-g="${glyph()}">${esc(ch)}</span>`;
            }).join('');
        });
        if (shown++ < total) setTimeout(step, tick);
        else { parts.forEach(([w, n]) => w.replaceWith(n)); delete el.dataset.busy; }
    };
    step();
};
const h1 = document.querySelector('h1');
if (h1) { decrypt(h1); h1.addEventListener('mouseenter', () => decrypt(h1)); }
const h2Seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { h2Seen.unobserve(e.target); decrypt(e.target); } }), { threshold: .6 });
document.querySelectorAll('h2').forEach(h => h2Seen.observe(h));

/* Schéma réseau : des paquets circulent entre les équipements */
const cv = $('#net');
if (cv) {
    const N = [
        { id: 'web', x: .5, y: .1, t: 'Internet', ic: '☁' },
        { id: 'fw', x: .5, y: .3, t: 'Pare-feu', ic: '⛨' },
        { id: 'sw', x: .5, y: .52, t: 'Switch · VLAN', ic: '⇄' },
        { id: 'ad', x: .2, y: .74, t: 'Serveur AD', ic: '▣' },
        { id: 'glpi', x: .5, y: .86, t: 'GLPI', ic: '✓' },
        { id: 'pc', x: .8, y: .74, t: 'Postes', ic: '▭' }
    ];
    const by = Object.fromEntries(N.map(n => [n.id, n]));
    const E = [['web', 'fw'], ['fw', 'sw'], ['sw', 'ad'], ['sw', 'glpi'], ['sw', 'pc'], ['ad', 'glpi'], ['glpi', 'pc']];
    const COL = ['#38bdf8', '#4ade80', '#a78bfa'];
    let ctx, W = 0, H = 0, packets = [], on = true, raf = 0, last = 0;
    const size = () => {
        const dpr = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight;
        cv.width = W * dpr; cv.height = H * dpr; ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); draw(performance.now());
    };
    const spawn = () => {
        const e = E[Math.random() * E.length | 0], f = Math.random() < .5;
        packets.push({ a: by[f ? e[0] : e[1]], b: by[f ? e[1] : e[0]], t: 0, v: .35 + Math.random() * .4, c: COL[Math.random() * 3 | 0] });
    };
    const P = n => [n.x * W, n.y * H];
    const draw = now => {
        if (!ctx) return;
        const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
        ctx.clearRect(0, 0, W, H);
        ctx.lineWidth = 1.5; ctx.strokeStyle = '#2a3b52';
        for (const [a, b] of E) { const [x1, y1] = P(by[a]), [x2, y2] = P(by[b]); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
        if (!still) {
            if (Math.random() < dt * 3.2) spawn();
            packets = packets.filter(p => (p.t += p.v * dt) < 1);
            for (const p of packets) {
                const [x1, y1] = P(p.a), [x2, y2] = P(p.b), x = x1 + (x2 - x1) * p.t, y = y1 + (y2 - y1) * p.t;
                const g = ctx.createRadialGradient(x, y, 0, x, y, 12); g.addColorStop(0, p.c + 'aa'); g.addColorStop(1, p.c + '00');
                ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 12, 0, 6.3); ctx.fill();
                ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 2.6, 0, 6.3); ctx.fill();
            }
        }
        const s = Math.max(.58, Math.min(1, W / 460));
        for (const n of N) {
            const [x, y] = P(n), w = (n.t.length * 7.6 + 46) * s, h = 38 * s;
            ctx.fillStyle = '#0f1722'; ctx.strokeStyle = n.id == 'fw' ? '#f472b6' : n.id == 'sw' ? '#38bdf8' : '#2f4560'; ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, 9 * s); ctx.fill(); ctx.stroke();
            ctx.fillStyle = n.id == 'fw' ? '#f472b6' : '#38bdf8'; ctx.font = `${15 * s}px system-ui,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(n.ic, x - w / 2 + 16 * s, y + 1);
            ctx.fillStyle = '#e8eef6'; ctx.font = `500 ${13 * s}px "JetBrains Mono",monospace`; ctx.textAlign = 'left';
            ctx.fillText(n.t, x - w / 2 + 30 * s, y + 1);
            ctx.fillStyle = '#4ade80'; ctx.beginPath(); ctx.arc(x + w / 2 - 9 * s, y - h / 2 + 9 * s, 2.6 * s, 0, 6.3); ctx.fill();
        }
    };
    const loop = now => { draw(now); raf = on && !still ? requestAnimationFrame(loop) : 0; };
    const netResize = new ResizeObserver(size); netResize.observe(cv);
    const netSeen = new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !raf && !still) raf = requestAnimationFrame(loop); });
    netSeen.observe(cv);
    document.fonts && document.fonts.ready.then(size);
}
}
