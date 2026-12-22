// Portfolio underground : menu, coulures de peinture, graff, bombe et platine vinyle
{
const $ = s => document.querySelector(s), R = Math.random, T = Math.PI * 2, rr = (a, b) => a + R() * (b - a);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, DPR = Math.min(devicePixelRatio || 1, 2);
const FAT = 'Chango,"Arial Black",sans-serif', TAG = '"Sedgwick Ave Display",cursive', INK = '#141217';
const fontsReady = Promise.race([
    Promise.all([document.fonts.load('80px Chango', 'AB'), document.fonts.load('40px "Sedgwick Ave Display"', 'ab')]),
    new Promise(r => setTimeout(r, 2500))
]).catch(() => {});

/* ---------- Menu mobile ---------- */
const menuBtn = $('#mobileMenu'), navLinks = $('#navLinks');
if (menuBtn && navLinks) {
    const setMenu = open => { navLinks.classList.toggle('open', open); menuBtn.setAttribute('aria-expanded', open); menuBtn.textContent = open ? '✕' : '☰'; };
    menuBtn.addEventListener('click', () => setMenu(!navLinks.classList.contains('open')));
    navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
}

/* ---------- Coulures de peinture entre les sections ---------- */
const drip = s => {
    const w = s.clientWidth; let d = `M0 0H${w}V26`, x = w;
    while (x > 0) { const g = rr(24, 90), b = rr(7, 13), y = rr(24, 34), l = rr(48, 104); x -= g; d += `Q${x + g / 2} ${rr(16, 24)} ${x} ${y}V${l - b}a${b / 2} ${b / 2} 0 0 1 ${-b} 0V${y}`; x -= b; }
    s.innerHTML = `<path d="${d}L0 26Z" fill="${s.dataset.c}"/>`;
};
const dripObserver = new ResizeObserver(es => es.forEach(e => drip(e.target)));
document.querySelectorAll('.drip').forEach(s => dripObserver.observe(s));

/* ---------- Outils de peinture ---------- */
const mk = (w, h) => { const v = document.createElement('canvas'); v.width = w; v.height = h; return v; };
const spray = (c, x, y, r, col, n = 26, a = .16) => {
    const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, col + '00');
    c.globalAlpha = a; c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, T); c.fill();
    c.fillStyle = col; c.globalAlpha = .6;
    for (; n--;) { const d = r * (.5 + R() * .9), b = R() * T; c.fillRect(x + Math.cos(b) * d, y + Math.sin(b) * d, 1.3, 1.3); }
    c.globalAlpha = 1;
};
let noiseTile;
const noise = () => {
    if (noiseTile) return noiseTile;
    const v = mk(256, 256), c = v.getContext('2d'), d = c.createImageData(256, 256);
    for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = R() * 255; d.data[i + 3] = R() * 46; }
    c.putImageData(d, 0, 0); return noiseTile = v;
};
const grain = (c, w, h, a = 1) => { c.save(); c.globalAlpha = a; c.fillStyle = c.createPattern(noise(), 'repeat'); c.fillRect(0, 0, w, h); c.restore(); };

// Lettrage graffiti : nuage de bombe, volume 3D, remplissage en dégradé, reflets et coulures
const piece = (c, word, cx, cy, size, [a, b, back, out = '#ffffff'], drips = true) => {
    c.save(); c.font = `${size}px ${FAT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineCap = 'round';
    const L = [...word].map(t => ({ t, w: c.measureText(t).width * .84 })), W = L.reduce((s, l) => s + l.w, 0);
    let x = cx - W / 2;
    L.forEach((l, i) => { l.x = x + l.w / 2; x += l.w; l.y = cy + (i % 2 ? 1 : -1) * size * .05; l.r = (i % 2 ? 1 : -1) * rr(.04, .12); l.s = 1 + (i == 0 || i == L.length - 1 ? .14 : 0); });
    const each = (k, f, dx = 0, dy = 0) => L.forEach(l => { if (l.t == ' ') return; k.save(); k.translate(l.x + dx, l.y + dy); k.rotate(l.r); k.scale(l.s, l.s); f(k, l); k.restore(); });
    c.strokeStyle = c.shadowColor = back; c.shadowBlur = size * .14; c.globalAlpha = .85; c.lineWidth = size * .4; each(c, (k, l) => k.strokeText(l.t, 0, 0)); c.shadowBlur = 0; c.globalAlpha = 1;
    for (let i = 0; i < 70; i++) spray(c, cx + rr(-.58, .58) * W, cy + (R() < .5 ? -1 : 1) * size * rr(.45, .7), size * .15, back, 12, .22);
    for (let i = 12; i >= 1; i--) { const v = 10 + (12 - i) * 2.2 | 0; c.strokeStyle = c.fillStyle = `rgb(${v},${v - 2},${v + 4})`; c.lineWidth = size * .12; each(c, (k, l) => { k.strokeText(l.t, 0, 0); k.fillText(l.t, 0, 0); }, -i * size * .011, i * size * .013); }
    c.strokeStyle = INK; c.lineWidth = size * .1; each(c, (k, l) => k.strokeText(l.t, 0, 0));
    const f = mk(c.canvas.width, c.canvas.height), k = f.getContext('2d');
    k.setTransform(c.getTransform()); k.font = c.font; k.textAlign = 'center'; k.textBaseline = 'middle';
    const g = k.createLinearGradient(0, cy - size * .45, 0, cy + size * .45); g.addColorStop(.05, a); g.addColorStop(.9, b); k.fillStyle = g; each(k, (q, l) => q.fillText(l.t, 0, 0));
    k.globalCompositeOperation = 'source-atop';
    for (let i = 0; i < L.length * 4; i++) spray(k, cx + rr(-.5, .5) * W, cy + rr(-.45, .45) * size, size * rr(.05, .14), i % 2 ? a : b, 30, .5);
    const sh = k.createLinearGradient(0, cy - size * .5, 0, cy + size * .5); sh.addColorStop(0, 'rgba(255,255,255,.28)'); sh.addColorStop(.45, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(0,0,0,.22)'); k.fillStyle = sh; k.fillRect(cx - W, cy - size, W * 2, size * 2);
    k.setTransform(1, 0, 0, 1, 0, 0); grain(k, f.width, f.height, .4);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(f, 0, 0); c.restore();
    c.strokeStyle = c.shadowColor = out; c.shadowBlur = size * .02; c.globalAlpha = .85; c.lineWidth = size * .016; each(c, (q, l) => q.strokeText(l.t, 0, 0));
    c.strokeStyle = c.shadowColor = '#fff'; c.shadowBlur = size * .06; c.lineWidth = size * .03;
    L.forEach(l => { if (l.t == ' ') return; c.beginPath(); c.arc(l.x - l.w * .05, l.y - size * .02, l.w * .36, 3.6, 4.25); c.stroke(); });
    c.fillStyle = '#fff';
    for (let i = 0; i < 3; i++) { const sx = cx + rr(-.45, .45) * W, sy = cy - size * rr(.15, .35), z = size * rr(.05, .09); c.beginPath(); c.moveTo(sx, sy - z); c.quadraticCurveTo(sx, sy, sx + z, sy); c.quadraticCurveTo(sx, sy, sx, sy + z); c.quadraticCurveTo(sx, sy, sx - z, sy); c.quadraticCurveTo(sx, sy, sx, sy - z); c.fill(); }
    c.shadowBlur = 0; c.globalAlpha = 1;
    if (drips) for (let i = 0; i < L.length * 2; i++) {
        const dx = cx + rr(-.48, .48) * W, y = cy + size * rr(.3, .42), h = size * rr(.15, .6), w = size * rr(.012, .026);
        c.fillStyle = i % 3 ? b : back; c.beginPath(); c.moveTo(dx - w, y); c.quadraticCurveTo(dx - w * .4, y + h * .5, dx - w * .5, y + h); c.arc(dx, y + h, w * .6, Math.PI, 0, true); c.quadraticCurveTo(dx + w * .4, y + h * .5, dx + w, y); c.fill();
    }
    c.restore();
};
const tag = (c, t, x, y, s, col, r = -.08) => { c.save(); c.translate(x, y); c.rotate(r); c.font = `${s}px ${TAG}`; c.fillStyle = c.shadowColor = col; c.shadowBlur = s * .08; c.fillText(t, 0, 0); c.restore(); };

/* ---------- Accueil : graff qui se peint, puis mur à taguer ---------- */
const hero = $('.hero');
if (hero) {
    const pv = $('#piece'), paint = $('#paint');
    let W = 0, H = 0, pc, col = '#ff4438', reveal = 0;
    const draw = () => {
        const cw = hero.clientWidth; if (cw == W) return;
        W = cw; H = hero.clientHeight; const m = W < 640;
        pv.width = paint.width = W * DPR; pv.height = paint.height = H * DPR;
        pc = paint.getContext('2d'); pc.scale(DPR, DPR);
        const c = pv.getContext('2d'), p = mk(pv.width, pv.height), q = p.getContext('2d'); q.scale(DPR, DPR);
        const words = m ? [['ROMAIN', .17], ['FERT', .3]] : [['ROMAIN FERT', .24]];
        let sz = m ? 100 : 150; q.font = `${sz}px ${FAT}`;
        const widest = Math.max(...words.map(([t]) => q.measureText(t).width * .84 * 1.16));
        sz = Math.min(sz, sz * W * .8 / widest);
        words.forEach(([t, y]) => piece(q, t, W / 2, H * y, sz, ['#ff9dbd', '#ff4438', '#2747e0']));
        const id = ++reveal; if (still) { c.drawImage(p, 0, 0); return; }
        const mask = mk(W / 4 | 0, H / 4 | 0), mc = mask.getContext('2d'), outC = mk(p.width, p.height), oc = outC.getContext('2d');
        const top = (m ? .08 : .1) * H, bot = (m ? .4 : .38) * H, rows = m ? 6 : 4, N = 100; let s = 0;
        const step = () => {
            if (id != reveal) return;
            for (let k = 0; k < 10; k++) {
                const u = (s + k / 10) / N * rows, r = Math.min(rows - 1, u | 0), f = u - r, x = (r % 2 ? 1 - f : f) * W, y = top + (r + .5) / rows * (bot - top) + Math.sin(u * 40) * 8, rad = (bot - top) / rows * 1.3;
                const gg = mc.createRadialGradient(x / 4, y / 4, 0, x / 4, y / 4, rad / 4); gg.addColorStop(0, '#000'); gg.addColorStop(.5, '#000a'); gg.addColorStop(1, '#0000'); mc.fillStyle = gg; mc.fillRect(0, 0, mask.width, mask.height);
            }
            oc.globalCompositeOperation = 'copy'; oc.drawImage(p, 0, 0); oc.globalCompositeOperation = 'destination-in'; oc.drawImage(mask, 0, 0, outC.width, outC.height);
            c.clearRect(0, 0, pv.width, pv.height); c.drawImage(++s < N ? outC : p, 0, 0);
            if (s < N) requestAnimationFrame(step);
        };
        step();
    };
    // Bombe : glisser pour taguer, la peinture coule
    let last = null, drops = [], dr = 0;
    const flow = () => { drops = drops.filter(d => d.l > 0); for (const d of drops) { d.l -= d.v; pc.fillStyle = d.c; pc.beginPath(); pc.arc(d.x, d.y += d.v, d.r, 0, T); pc.fill(); } dr = drops.length ? requestAnimationFrame(flow) : 0; };
    const dab = e => {
        const b = paint.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, [px, py] = last || [x, y], n = Math.max(1, Math.hypot(x - px, y - py) / 4 | 0);
        for (let i = 1; i <= n; i++) spray(pc, px + (x - px) * i / n, py + (y - py) * i / n, 15, col, 4, .5);
        last = [x, y];
        if (R() < .09) { drops.push({ x, y, l: rr(30, 120), v: rr(.5, 1.3), r: rr(1.4, 2.6), c: col }); if (!dr) dr = requestAnimationFrame(flow); }
    };
    paint.addEventListener('pointerdown', e => { last = null; dab(e); paint.setPointerCapture(e.pointerId); });
    paint.addEventListener('pointermove', e => { if (last) dab(e); });
    for (const t of ['pointerup', 'pointercancel']) paint.addEventListener(t, () => last = null);
    const caps = [...document.querySelectorAll('.caps [aria-pressed]')];
    caps.forEach(b => b.addEventListener('click', () => { col = b.style.getPropertyValue('--c').trim(); caps.forEach(o => o.setAttribute('aria-pressed', o == b)); }));
    $('#wipe').addEventListener('click', () => { drops = []; pc.clearRect(0, 0, W, H); });
    fontsReady.then(() => { draw(); const heroObserver = new ResizeObserver(draw); heroObserver.observe(hero); });
}

/* ---------- Projets : vinyles, platine et scratch ---------- */
const disc = $('#disc');
if (disc) {
    const PAL = [
        { b: '#ff4438', c: ['#ffffff', '#ff8fb4', '#141217'] }, { b: '#2747e0', c: ['#ffe3a0', '#ff4438', '#141217'] },
        { b: '#ffcd00', c: ['#ffffff', '#2747e0', '#141217'] }, { b: '#ff8fb4', c: ['#7d93ff', '#2747e0', '#ffffff'] },
        { b: '#e6e2d8', c: ['#ff8fb4', '#ff4438', '#141217'] }, { b: '#1f8f5a', c: ['#e9ff9d', '#ffcd00', '#141217'] },
        { b: '#141217', c: ['#ff9dbd', '#ff4438', '#2747e0'] }];
    const BEATS = [{ bpm: 92, k: [0, 6, 8, 11], m: 55 }, { bpm: 100, k: [0, 3, 8, 10], m: 49 }, { bpm: 86, k: [0, 7, 10], m: 44 }, { bpm: 108, k: [0, 4, 8, 14], m: 58 }];
    const darkBg = b => ['#2747e0', '#1f8f5a', '#141217', '#ff4438'].includes(b);
    // Les projets viennent du tableau des départs, écrit dans la page
    const P = [...document.querySelectorAll('#board a')].map((a, i) => ({
        href: a.getAttribute('href'), w: a.dataset.w, n: a.querySelector('b').textContent, t: a.querySelector('em').textContent,
        d: a.querySelector('span').textContent, audio: a.dataset.audio, track: a.dataset.track,
        start: +a.dataset.start || 0, len: +a.dataset.len || 60, ...PAL[i % PAL.length], ...BEATS[i % BEATS.length]
    }));

    const label = p => {
        const c = $('#rec canvas').getContext('2d'); c.clearRect(0, 0, 900, 900);
        const vg = c.createRadialGradient(450, 450, 150, 450, 450, 448); vg.addColorStop(0, '#1b1a1f'); vg.addColorStop(1, '#09090b'); c.fillStyle = vg; c.beginPath(); c.arc(450, 450, 448, 0, T); c.fill();
        for (let r = 160; r < 440; r += 1.7) { const gap = [250, 330, 395].some(q => Math.abs(q - r) < 4); c.strokeStyle = gap ? 'rgba(0,0,0,.5)' : `rgba(255,255,255,${rr(.025, .075)})`; c.lineWidth = gap ? 2 : .9; c.beginPath(); c.arc(450, 450, r, 0, T); c.stroke(); }
        c.strokeStyle = '#2c2b32'; c.lineWidth = 5; c.beginPath(); c.arc(450, 450, 444, 0, T); c.stroke();
        c.strokeStyle = 'rgba(255,255,255,.25)'; for (let i = 0; i < 7; i++) { const a = R() * T, r = rr(190, 420); c.lineWidth = rr(.5, 1.2); c.beginPath(); c.arc(450 + rr(-30, 30), 450 + rr(-30, 30), r, a, a + rr(.05, .25)); c.stroke(); }
        c.fillStyle = 'rgba(255,255,255,.45)'; for (let i = 0; i < 50; i++) { const a = R() * T, r = rr(170, 440); c.fillRect(450 + Math.cos(a) * r, 450 + Math.sin(a) * r, rr(1, 2.5), rr(1, 2.5)); }
        c.save(); c.beginPath(); c.arc(450, 450, 152, 0, T); c.clip(); c.fillStyle = p.b; c.fillRect(290, 290, 320, 320);
        piece(c, p.w, 450, 400, p.w.length > 4 ? 50 : 62, p.c, false);
        c.fillStyle = darkBg(p.b) ? '#fff' : INK; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
        c.font = '700 26px Barlow,sans-serif'; c.fillText(p.n, 450, 338); c.font = '600 17px Barlow,sans-serif'; c.fillText('Face A   33 tours   stéréo', 450, 545);
        const lg = c.createRadialGradient(420, 400, 20, 450, 450, 160); lg.addColorStop(0, 'rgba(255,255,255,.12)'); lg.addColorStop(1, 'rgba(0,0,0,.25)'); c.fillStyle = lg; c.fillRect(290, 290, 320, 320);
        c.globalCompositeOperation = 'multiply'; c.globalAlpha = .8; c.fillStyle = c.createPattern(noise(), 'repeat'); c.fillRect(290, 290, 320, 320); c.restore();
        const sg = c.createRadialGradient(447, 447, 1, 450, 450, 13); sg.addColorStop(0, '#ffffff'); sg.addColorStop(1, '#7c7e86'); c.fillStyle = sg; c.beginPath(); c.arc(450, 450, 12, 0, T); c.fill();
    };
    const cover = p => {
        const c = p.v.getContext('2d'); c.fillStyle = p.b; c.fillRect(0, 0, 300, 300);
        for (let i = 0; i < 26; i++) spray(c, R() * 300, R() * 300, rr(20, 60), i % 2 ? p.c[1] : INK, 14, .22);
        piece(c, p.w, 150, 138, p.w.length > 4 ? 60 : 78, p.c);
        tag(c, p.n.toLowerCase(), 22, 278, p.n.length > 14 ? 26 : 32, darkBg(p.b) ? '#fff' : INK, -.04);
        c.save(); c.shadowColor = 'rgba(255,255,255,.5)'; c.shadowBlur = 10; c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = 12; c.beginPath(); c.arc(150, 152, 126, 0, T); c.stroke(); c.restore();
        const sg = c.createLinearGradient(0, 0, 300, 300); sg.addColorStop(0, 'rgba(255,255,255,.14)'); sg.addColorStop(.5, 'rgba(255,255,255,0)'); sg.addColorStop(1, 'rgba(0,0,0,.28)'); c.fillStyle = sg; c.fillRect(0, 0, 300, 300);
        c.fillStyle = 'rgba(255,255,255,.35)'; for (const [x, y] of [[0, 0], [300, 0], [0, 300], [300, 300]]) { c.beginPath(); c.arc(x, y, rr(6, 14), 0, T); c.fill(); }
        c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = c.createPattern(noise(), 'repeat'); c.fillRect(0, 0, 300, 300); c.restore();
    };

    // Bac à disques et fiche du projet
    const crate = $('#crate'), info = $('#info'); let cur = 0;
    const show = p => {
        info.querySelector('small').textContent = p.t; info.querySelector('h3').textContent = p.n; info.querySelector('p').textContent = p.d;
        info.querySelector('.trk').textContent = p.track ? '♪ ' + p.track : '';
        const a = info.querySelector('a'); a.href = p.href; a.firstChild.textContent = (p.t == 'PDF' ? 'Ouvrir le PDF' : 'Voir le site') + ' ';
    };
    P.forEach((p, i) => {
        const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Poser le disque ' + p.n); b.setAttribute('aria-pressed', i == 0);
        b.append(p.v = mk(300, 300)); crate.append(b);
        b.addEventListener('click', () => {
            cur = i; [...crate.children].forEach(o => o.setAttribute('aria-pressed', o == b)); show(p);
            const arm = $('#arm'); arm.style.transform = 'rotate(-12deg)';
            setTimeout(() => { label(p); arm.style.transform = ''; }, still ? 0 : 450); prepare();
        });
    });

    // Son : une boucle synthétisée, lue à la vitesse du disque
    let pending = false, ac, node, loopBuf, pos = 0, rate = still ? 0 : 1, ang = 0, drag = null, acc = 0, key = 0, sound = false, seen = false, lt = 0;
    const beat = (p, sr) => {
        const s = 60 / p.bpm / 4, n = s * 32 * sr | 0, o = new Float32Array(n), put = (t, l, f) => { const a = t * sr | 0; for (let i = 0; i < l * sr && a + i < n; i++) o[a + i] += f(i / sr); };
        for (let b = 0; b < 2; b++) {
            const o0 = b * 16 * s;
            p.k.forEach(k => put(o0 + k * s, .3, t => Math.sin(T * (48 * t + 9 * (1 - Math.exp(-t * 28)))) * Math.exp(-t * 9) * .8));
            [4, 12].forEach(k => put(o0 + k * s, .18, t => ((R() * 2 - 1) * .5 + Math.sin(T * 185 * t) * .3) * Math.exp(-t * 22)));
            for (let k = 0; k < 16; k += 2) put(o0 + k * s + (k % 4 ? s * .18 : 0), .05, t => (R() * 2 - 1) * .14 * Math.exp(-t * 80));
            [[0, 0], [3, 0], [6, 3], [10, -2], [13, 5]].forEach(([k, q]) => { const f = 440 * 2 ** ((p.m - 24 + q - 69) / 12) * 2; put(o0 + k * s, .26, t => Math.sin(T * f * t + Math.sin(T * f * t) * .8) * Math.exp(-t * 5) * .34); });
            [0, 8].forEach(k => [0, 3, 7, 10].forEach(q => { const f = 440 * 2 ** ((p.m + q - (k ? 2 : 0) - 69) / 12) * 2; put(o0 + k * s, .5, t => Math.sin(T * f * t + Math.sin(T * f * 2 * t) * .6) * Math.exp(-t * 7) * .085); }));
        }
        return o;
    };
    const audio = () => {
        if (!ac) {
            ac = new AudioContext(); node = ac.createScriptProcessor(1024, 1, 1); let r = 0;
            node.onaudioprocess = e => {
                const o = e.outputBuffer.getChannelData(0); if (!sound || (pending && !loopBuf)) { o.fill(0); return; }
                loopBuf ??= beat(P[cur], ac.sampleRate); const n = loopBuf.length;
                for (let i = 0; i < o.length; i++) { r += (rate - r) * .004; pos = ((pos + r) % n + n) % n; const k = pos | 0, f = pos - k; o[i] = (loopBuf[k] * (1 - f) + loopBuf[(k + 1) % n] * f) * .75 * Math.min(1, Math.abs(r) * 3); }
            };
            node.connect(ac.destination); prepare();
        }
        ac.resume().catch(() => {});
    };
    // Vrai morceau : un extrait du MP3 indiqué dans data-audio, lu à la vitesse du disque
    const tracks = new Map();
    const loadTrack = p => {
        if (!p.audio || !ac) return null;
        if (!tracks.has(p.audio)) tracks.set(p.audio, fetch(p.audio)
            .then(r => { if (!r.ok) throw new Error(p.audio); return r.arrayBuffer(); })
            .then(b => ac.decodeAudioData(b))
            .then(ab => {
                const sr = ab.sampleRate, ch = ab.numberOfChannels, a = Math.min(ab.length - 1, p.start * sr | 0), n = Math.max(1, Math.min(ab.length - a, p.len * sr | 0)), o = new Float32Array(n);
                for (let c = 0; c < ch; c++) { const d = ab.getChannelData(c); for (let i = 0; i < n; i++) o[i] += d[a + i] / ch; }
                const f = Math.min(n >> 1, sr * .03 | 0); for (let i = 0; i < f; i++) { o[i] *= i / f; o[n - 1 - i] *= i / f; }
                return o;
            })
            .catch(() => null)); // fichier absent : on garde le beat synthétisé
        return tracks.get(p.audio);
    };
    const prepare = () => {
        loopBuf = null; pos = 0; const i = cur, load = loadTrack(P[i]);
        pending = !!load;
        if (load) load.then(b => { if (i == cur) { pending = false; loopBuf = b; } });
    };
    const setSnd = v => { sound = v; const b = $('#snd'); b.setAttribute('aria-pressed', v); b.textContent = v ? 'Couper' : 'Son'; if (v) { try { audio(); } catch (e) {} } if (v && !seen) requestAnimationFrame(spin); };
    $('#snd').addEventListener('click', () => setSnd(!sound));
    const at = e => { const b = disc.getBoundingClientRect(); return Math.atan2(e.clientY - b.top - b.height / 2, e.clientX - b.left - b.width / 2) * 180 / Math.PI; };
    disc.addEventListener('pointerdown', e => { drag = at(e); acc = 0; disc.setPointerCapture(e.pointerId); });
    disc.addEventListener('pointermove', e => { if (drag == null) return; const a = at(e); let d = a - drag; if (d > 180) d -= 360; if (d < -180) d += 360; acc += d; ang += d; drag = a; });
    for (const t of ['pointerup', 'pointercancel']) disc.addEventListener(t, () => { drag = null; if (t == 'pointerup' && !sound) setSnd(true); });
    disc.addEventListener('keydown', e => { const k = { ArrowLeft: -3, ArrowRight: 3 }[e.key]; if (k) { key = k; e.preventDefault(); if (!sound) setSnd(true); } });
    for (const t of ['keyup', 'blur']) disc.addEventListener(t, () => key = 0);
    const rec = $('#rec');
    const spin = t => {
        const dt = Math.min(.05, (t - lt) / 1000 || .016); lt = t;
        if (drag != null) { rate += (acc / dt / 200 - rate) * .5; acc = 0; }
        else { rate += ((key || (still && !sound ? 0 : 1)) - rate) * .12; ang += rate * 200 * dt; }
        rec.style.transform = `rotate(${ang}deg)`;
        if (seen || sound) requestAnimationFrame(spin); else lt = 0;
    };
    const discObserver = new IntersectionObserver(([e]) => { const was = seen || sound; seen = e.isIntersecting; if (seen && !was) requestAnimationFrame(spin); });
    discObserver.observe(disc);
    document.addEventListener('visibilitychange', () => { if (document.hidden && sound) setSnd(false); });

    if (P[0]) show(P[0]);
    fontsReady.then(() => { P.forEach(cover); if (P[0]) label(P[0]); });
}
}
