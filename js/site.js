/* ==========================================================================
   Naury Utility — interacción y movimiento (GSAP 3 + ScrollTrigger, SplitText, Flip,
   ScrambleText, DrawSVG y CustomEase)

   Identidad de movimiento ("Premium" con acentos enérgicos):
     · Curva firma: "naury" = cubic-bezier(0.2, 0.7, 0.1, 1), la misma que --ease del CSS.
     · Duraciones: rápida 0.35 s · estándar 0.6 s · lenta 1 s.
     · Entrada: el texto sube desde una máscara; el resto, subida corta + fundido.
   Capas: principal (lo que lee el usuario), secundaria (contadores, puntos, brillos)
   y ambiente (estrellas, cinta, resplandor del cursor, orbe flotando).
   Con "reducir movimiento" queda una versión suave; ?motion=full fuerza la completa.
   ========================================================================== */
(() => {
    'use strict';
    const $ = (s, r = document) => r.querySelector(s);
    const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
    const CFG = window.NAURY_CONFIG || {};
    const DATA = window.NAURY_TWEAKS || { total: 393, categories: {}, items: [] };
    const G = window.gsap;
    const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches && !/[?&]motion=full\b/.test(location.search);
    const MOVE = !!G;
    const FULL = MOVE && !REDUCED;
    const FINE = matchMedia('(pointer: fine)').matches;
    const T = { quick: 0.35, std: 0.6, slow: 1 };

    if (G) {
        G.registerPlugin(ScrollTrigger, SplitText, Flip, ScrambleTextPlugin, DrawSVGPlugin, CustomEase);
        CustomEase.create('naury', '0.2, 0.7, 0.1, 1');
        G.config({ force3D: true, nullTargetWarn: false });
        G.defaults({ overwrite: 'auto', ease: 'naury' });
    }

    /* ---------- enlaces de config.js ---------- */
    $$('[data-link]').forEach(a => {
        const url = CFG.links && CFG.links[a.dataset.link];
        if (url) { a.href = url; if (!url.startsWith('#')) { a.target = '_blank'; a.rel = 'noopener'; } }
    });
    $$('a[data-link]').forEach(a => a.addEventListener('click', e => { if (a.getAttribute('href') === '#') e.preventDefault(); }));
    $('#year').textContent = new Date().getFullYear();

    /* ---------- cielo de estrellas del hero (ambiente; se pausa fuera de pantalla) ---------- */
    (function stars() {
        const c = $('#stars'); if (!c) return;
        const ctx = c.getContext('2d');
        let w, h, pts = [], visible = true, raf = 0;
        const dpr = Math.min(devicePixelRatio || 1, 2);
        function resize() {
            w = c.clientWidth; h = c.clientHeight;
            c.width = w * dpr; c.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            pts = Array.from({ length: Math.round(w * h / 5200) }, () => ({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 1.3 + 0.2, s: Math.random() * 0.25 + 0.05, p: Math.random() * 6.28 }));
        }
        function frame(t) {
            ctx.clearRect(0, 0, w, h);
            for (const p of pts) {
                p.y -= p.s; if (p.y < -2) { p.y = h + 2; p.x = Math.random() * w; }
                ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t / 1400 + p.p)); ctx.fillStyle = '#e9dcff';
                ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
            }
            if (visible && !REDUCED) raf = requestAnimationFrame(frame);
        }
        resize(); addEventListener('resize', resize);
        new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) { cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); } }).observe(c);
        if (REDUCED) frame(0);
    })();

    /* ---------- datos: stream, cinta y categorías ---------- */
    const items = DATA.items.slice();
    for (let i = items.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [items[i], items[j]] = [items[j], items[i]]; }
    const cols = $('#stream-cols');
    for (let c = 0; c < 3; c++) {
        const col = document.createElement('div');
        col.className = 'stream-col';
        col.innerHTML = items.slice(c * 26, (c + 1) * 26).map(([n, cat]) => `<div class="chip">${esc(n)}<small>${esc(cat)}</small></div>`).join('');
        cols.appendChild(col);
    }
    const marquee = $('#marquee');
    const ribbon = items.slice(80, 104).map(([n]) => `<span>${esc(n)}</span>`).join('');
    marquee.innerHTML = ribbon + ribbon; // dos copias = bucle sin costuras

    const catList = $('#cat-list');
    catList.innerHTML = Object.entries(DATA.categories).sort((a, b) => b[1] - a[1]).map(([cat, n]) => {
        const sample = DATA.items.filter(x => x[1] === cat).slice(0, 12).map(x => `<li>${esc(x[0])}</li>`).join('');
        return `<li class="cat" data-name="${esc(cat)}" data-n="${n}"><button class="cat-head" aria-expanded="false"><span class="cat-name">${esc(cat)}</span><span class="cat-count" data-to="${n}">${n}</span><span class="cat-plus" aria-hidden="true"></span></button><div class="cat-body"><ul>${sample}</ul></div></li>`;
    }).join('');
    $$('.cat-head').forEach(b => b.addEventListener('click', () => {
        const cat = b.parentElement, body = $('.cat-body', cat), open = !cat.classList.contains('is-open');
        cat.classList.toggle('is-open', open); b.setAttribute('aria-expanded', open);
        if (MOVE && !REDUCED) {
            G.to(body, { height: open ? 'auto' : 0, duration: open ? T.std : T.quick + 0.1, ease: open ? 'naury' : 'power2.in', onComplete: () => ScrollTrigger.refresh() });
            if (open) G.fromTo($$('li', body), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: T.quick, stagger: 0.02, delay: 0.1 });
        } else { body.style.height = open ? 'auto' : '0'; if (MOVE) ScrollTrigger.refresh(); }
    }));

    // Ordenar grupos: Flip anima cada fila hasta su nuevo sitio
    $$('.cat-sort button').forEach(btn => btn.addEventListener('click', () => {
        if (btn.classList.contains('is-active')) return;
        $$('.cat-sort button').forEach(b => { const on = b === btn; b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', on); });
        const rows = $$('.cat', catList);
        const state = MOVE ? Flip.getState(rows) : null;
        rows.sort(btn.dataset.sort === 'az' ? (a, b) => a.dataset.name.localeCompare(b.dataset.name) : (a, b) => b.dataset.n - a.dataset.n)
            .forEach(r => catList.appendChild(r));
        if (state && !REDUCED) Flip.from(state, { duration: 0.7, ease: 'naury', stagger: 0.025, onComplete: () => ScrollTrigger.refresh() });
    }));

    /* ---------- FAQ: abrir y cerrar con altura animada ---------- */
    $$('.faq details').forEach(d => {
        const s = $('summary', d), a = $('.faq-a', d);
        s.addEventListener('click', e => {
            if (!MOVE || REDUCED) return;
            e.preventDefault();
            if (d.open) {
                G.to(a, { height: 0, duration: T.quick + 0.05, ease: 'power2.in', onComplete: () => { d.open = false; a.style.height = ''; ScrollTrigger.refresh(); } });
            } else {
                d.open = true;
                G.fromTo(a, { height: 0 }, { height: 'auto', duration: 0.5, onComplete: () => ScrollTrigger.refresh() });
                G.fromTo($('p', a), { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: T.quick, delay: 0.1 });
            }
        });
    });

    if (!MOVE) { $('#count-num').textContent = DATA.total; return; }

    /* ---------- barra de progreso de lectura (siempre: es información) ---------- */
    G.to('#progress', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });

    if (REDUCED) {
        /* Versión suave: fundidos y contadores, sin fijar secciones ni movimiento continuo */
        G.from('.hero-copy > *, .hero-orb, .nav', { opacity: 0, duration: 0.9, stagger: 0.1, ease: 'power2.out' });
        const c = { v: 0 };
        G.to(c, { v: DATA.total, duration: 1.4, ease: 'power2.out', onUpdate: () => { $('#count-num').textContent = Math.round(c.v); }, scrollTrigger: { trigger: '.stream', start: 'top 70%' } });
        $$('.step').forEach(s => s.classList.add('is-active'));
        $('.pane-pick').classList.add('is-on'); $('.pane-login').classList.remove('is-on');
        $$('.section-title, .section-sub, .free-steps li').forEach(t => G.from(t, { opacity: 0, duration: 0.8, scrollTrigger: { trigger: t, start: 'top 88%' } }));
        return;
    }

    /* ═════════ 1. Entrada del hero (momento orquestado) ═════════ */
    const split = new SplitText('#hero-title', { type: 'words,chars', charsClass: 'char' });
    G.timeline({ defaults: { ease: 'power4.out' } })
        .from('.hero-orb', { scale: 0.6, opacity: 0, rotate: -12, duration: 1.6, ease: 'elastic.out(1, 0.6)' }, 0)
        .from(split.chars, { yPercent: 110, opacity: 0, rotate: 8, duration: 0.9, stagger: 0.022, clearProps: 'transform,opacity,translate,rotate,scale' }, 0.15)
        .from('.hero-sub', { y: 24, opacity: 0, filter: 'blur(8px)', duration: 0.9 }, 0.65)
        .from('.hero-cta > *', { y: 20, opacity: 0, duration: 0.7, stagger: 0.08 }, 0.8)
        .from('.hero-proof li', { opacity: 0, x: -12, duration: 0.5, stagger: 0.07 }, 1)
        .from('.nav', { y: -30, opacity: 0, duration: 0.8 }, 0.3)
        .from('.marquee', { opacity: 0, duration: 0.8 }, 1.1);
    G.to('.hero-orb', { y: -14, duration: 3.2, ease: 'sine.inOut', repeat: -1, yoyo: true, delay: 1.6 });
    G.to('.scroll-cue span', { y: 14, opacity: 0, duration: 1.2, ease: 'power2.in', repeat: -1, delay: 2 });
    G.to('.hero-orb video', { scale: 0.85, opacity: 0.4, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.6 } });
    G.to('.hero-copy', { yPercent: -18, opacity: 0.2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.6 } });

    /* ═════════ 2. Navegación: se esconde al bajar, vuelve al subir ═════════ */
    const nav = $('#nav');
    const navY = G.quickTo(nav, 'yPercent', { duration: T.quick, ease: 'power3.out' });
    ScrollTrigger.create({
        start: 0, end: 'max',
        onUpdate: self => {
            nav.classList.toggle('is-solid', self.scroll() > innerHeight * 0.6);
            navY(self.direction === 1 && self.scroll() > innerHeight ? -180 : 0);
        },
    });

    /* ═════════ 3. Cinta infinita: acelera y se inclina con la velocidad del scroll ═════════ */
    const loop = G.to(marquee, { xPercent: -50, duration: 38, ease: 'none', repeat: -1 });
    const skew = G.quickTo(marquee, 'skewX', { duration: 0.5, ease: 'power3.out' });
    ScrollTrigger.create({
        trigger: '.marquee', start: 'top bottom', end: 'bottom top',
        onToggle: self => loop.paused(!self.isActive),
        onUpdate: self => {
            const v = self.getVelocity();
            skew(G.utils.clamp(-8, 8, v / -300));
            G.to(loop, { timeScale: (self.direction || 1) * (1 + Math.min(4, Math.abs(v) / 600)), duration: 0.3, overwrite: true });
            G.to(loop, { timeScale: self.direction || 1, duration: 1.2, delay: 0.3 });
        },
    });

    /* ═════════ 4. Titulares: las líneas suben desde una máscara al entrar ═════════ */
    $$('.section-title:not(.count-label)').forEach(el => {
        SplitText.create(el, {
            type: 'lines', mask: 'lines', autoSplit: true, linesClass: 'line',
            onSplit: self => G.from(self.lines, { yPercent: 110, duration: T.slow, stagger: 0.09, scrollTrigger: { trigger: el, start: 'top 86%', once: true } }),
        });
    });
    // Texto de apoyo: subida corta en lotes, sin parpadeos
    G.set('.section-sub, .free-note, .undo-copy p, .faq-list details, .free-cta > *', { autoAlpha: 0, y: 28 });
    ScrollTrigger.batch('.section-sub, .free-note, .undo-copy p, .faq-list details, .free-cta > *', {
        start: 'top 90%', once: true,
        onEnter: els => G.to(els, { autoAlpha: 1, y: 0, duration: T.std, stagger: 0.07 }),
    });

    const mm = G.matchMedia();
    mm.add('(min-width: 901px)', () => {
        /* ═════════ 5. Stream: se fija y el contador sube con el scroll ═════════ */
        const counter = { v: 0 };
        const num = $('#count-num');
        const chips = $$('.chip');
        const colEls = $$('.stream-col');
        G.timeline({ scrollTrigger: { trigger: '.stream', start: 'top top', end: '+=180%', pin: true, scrub: 0.8, anticipatePin: 1 }, defaults: { ease: 'none' } })
            .fromTo(counter, { v: 0 }, { v: DATA.total, duration: 1, onUpdate: () => {
                num.textContent = Math.round(counter.v);
                const lit = Math.round((counter.v / DATA.total) * chips.length);
                for (let i = 0; i < chips.length; i++) chips[i].classList.toggle('is-lit', i < lit && i > lit - 8);
            } }, 0)
            .fromTo(colEls[0], { yPercent: 0 }, { yPercent: -38, duration: 1 }, 0)
            .fromTo(colEls[1], { yPercent: -36 }, { yPercent: 0, duration: 1 }, 0)
            .fromTo(colEls[2], { yPercent: -6 }, { yPercent: -44, duration: 1 }, 0)
            .from('.count-label', { y: 40, opacity: 0, duration: 0.25 }, 0.05)
            .from('.count-note', { y: 30, opacity: 0, duration: 0.25 }, 0.15);

        /* ═════════ 6. Tres pasos: la ventana de la app cambia con cada uno ═════════ */
        const steps = $$('.step');
        const panes = [$('.pane-login'), $('.pane-pick'), $('.pane-done')];
        let current = 0;
        const show = i => {
            if (i === current) return;
            steps.forEach((s, k) => s.classList.toggle('is-active', k === i));
            const from = panes[current], to = panes[i];
            G.to(from, { autoAlpha: 0, y: i > current ? -24 : 24, duration: T.quick, ease: 'power2.in' });
            G.fromTo(to, { autoAlpha: 0, y: i > current ? 24 : -24 }, { autoAlpha: 1, y: 0, duration: 0.55, delay: 0.15 });
            if (i === 1) {
                G.fromTo($$('.tw', to), { x: 30, opacity: 0 }, { x: 0, opacity: 1, duration: 0.5, stagger: 0.07, delay: 0.2 });
                G.fromTo($('.applybar', to), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: T.std, delay: 0.55, ease: 'back.out(1.8)' });
            }
            if (i === 2) {
                G.fromTo($$('.log', to), { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 0.45, stagger: 0.22, delay: 0.25 });
                G.fromTo($$('.log i', to), { scale: 0 }, { scale: 1, duration: T.std, stagger: 0.22, delay: 0.35, ease: 'back.out(3)' });
                G.fromTo($('.bar span', to), { scaleX: 0 }, { scaleX: 1, duration: T.slow, delay: 0.25, ease: 'power2.inOut' });
                G.fromTo($('.toast-fake', to), { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: T.std, delay: 1, ease: 'back.out(1.6)' });
            }
            if (i === 0) G.fromTo($$('.pane-login > *'), { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, stagger: 0.06, delay: 0.15 });
            current = i;
        };
        ScrollTrigger.create({ trigger: '.how-inner', start: 'top top', end: '+=200%', pin: true, scrub: true, anticipatePin: 1, onUpdate: self => show(Math.min(2, Math.floor(self.progress * 3))) });
        G.from('.appwin', { y: 80, rotateX: 12, opacity: 0, transformPerspective: 1200, duration: T.slow, scrollTrigger: { trigger: '.how', start: 'top 75%' } });
        return () => { steps.forEach((s, k) => s.classList.toggle('is-active', k === 0)); };
    });
    mm.add('(max-width: 900px)', () => {
        const counter = { v: 0 };
        G.to(counter, { v: DATA.total, duration: 1.6, ease: 'power3.out', onUpdate: () => { $('#count-num').textContent = Math.round(counter.v); }, scrollTrigger: { trigger: '.stream', start: 'top 70%' } });
        G.to($$('.stream-col'), { yPercent: -30, ease: 'none', scrollTrigger: { trigger: '.stream', start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
        $$('.step').forEach(s => s.classList.add('is-active'));
    });

    /* ═════════ 7. Categorías: filas en cascada y contadores que suben ═════════ */
    ScrollTrigger.batch('.cat', {
        start: 'top 92%', once: true,
        onEnter: rows => {
            G.from(rows, { x: -40, autoAlpha: 0, duration: T.std, stagger: 0.05 });
            rows.forEach(r => { const n = $('.cat-count', r); G.from(n, { textContent: 0, duration: 1.1, ease: 'power2.out', snap: { textContent: 1 } }); });
        },
    });

    /* ═════════ 8. Deshacer: la línea se rellena y cada paso se enciende al alcanzarlo ═════════ */
    const flow = $('.undo-flow');
    const fill = document.createElement('i'); fill.className = 'flow-fill'; flow.prepend(fill);
    G.to(fill, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: flow, start: 'top 75%', end: 'bottom 55%', scrub: 0.6 } });
    $$('.undo-flow li').forEach(li => G.from(li, { x: 30, autoAlpha: 0, duration: T.std, scrollTrigger: { trigger: li, start: 'top 72%', toggleActions: 'play none none reverse' } }));

    /* ═════════ 9. Herramientas: entrada en lote + inclinación 3D con el ratón ═════════ */
    ScrollTrigger.batch('.tool-list > div', {
        start: 'top 90%', once: true,
        onEnter: els => G.from(els, { y: 50, rotateX: -18, transformPerspective: 900, autoAlpha: 0, duration: 0.8, stagger: 0.08 }),
    });
    if (FINE) $$('.tool-list > div').forEach(card => {
        const rx = G.quickTo(card, 'rotateX', { duration: 0.5, ease: 'power3.out' });
        const ry = G.quickTo(card, 'rotateY', { duration: 0.5, ease: 'power3.out' });
        G.set(card, { transformPerspective: 800 });
        card.addEventListener('pointermove', e => { const r = card.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - 0.5) * 12); rx(-((e.clientY - r.top) / r.height - 0.5) * 12); });
        card.addEventListener('pointerleave', () => { rx(0); ry(0); });
    });

    /* ═════════ 10. Gratis: el anillo se dibuja, llegan los 5 amigos y se desbloquea ═════════ */
    const unlockNum = $('#unlock-num'), counter3 = { v: 0 };
    unlockNum.textContent = '0';
    G.set('#ring-fill', { drawSVG: '0%' });
    G.set('.friend', { scale: 0 });
    G.set('#unlock-badge', { scale: 0, autoAlpha: 0 });
    const sparks = $('#unlock-sparks');
    const burst = () => {
        sparks.replaceChildren();
        for (let i = 0; i < 14; i++) {
            const d = document.createElement('i'); d.className = 'spark'; sparks.appendChild(d);
            const a = (i / 14) * Math.PI * 2, dist = 120 + Math.random() * 70;
            G.fromTo(d, { x: 0, y: 0, scale: 1, opacity: 1 }, { x: Math.cos(a) * dist, y: Math.sin(a) * dist, scale: 0, opacity: 0, duration: 0.9 + Math.random() * 0.4, ease: 'expo.out' });
        }
    };
    G.timeline({ scrollTrigger: { trigger: '.free', start: 'top 65%', once: true } })
        .from('.free-steps li', { x: -30, autoAlpha: 0, duration: T.std, stagger: 0.1 }, 0)
        .to('#ring-fill', { drawSVG: '100%', duration: 1.8, ease: 'power2.inOut' }, 0.2)
        .to(counter3, { v: 5, duration: 1.8, ease: 'power2.inOut', snap: { v: 1 }, onUpdate: () => { unlockNum.textContent = counter3.v; } }, 0.2)
        .to('.friend', { scale: 1, duration: 0.6, stagger: 0.34, ease: 'elastic.out(1, 0.45)' }, 0.45)
        .to('#unlock-badge', { scale: 1, autoAlpha: 1, duration: T.std, ease: 'back.out(2.4)', onStart: burst }, 2.1)
        .to('#ring-fill', { strokeWidth: 13, duration: 1.4, ease: 'sine.inOut', repeat: -1, yoyo: true }, 2.6)
        .to('.friend', { y: -6, duration: 1.6, ease: 'sine.inOut', stagger: 0.15, repeat: -1, yoyo: true }, 2.6);

    /* ═════════ 11. Final: el titular se descifra y el vídeo se acerca ═════════ */
    const fin = $('#final-title');
    ScrollTrigger.create({ trigger: fin, start: 'top 85%', once: true,
        onEnter: () => G.to(fin, { duration: 1.4, scrambleText: { text: fin.dataset.scramble, chars: 'naury0123456789', revealDelay: 0.25, speed: 0.5 } }) });
    G.fromTo('.final-video', { scale: 0.86, opacity: 0.4 }, { scale: 1, opacity: 1, ease: 'none', scrollTrigger: { trigger: '.final', start: 'top bottom', end: 'center center', scrub: 0.6 } });
    G.fromTo('.footer-video', { clipPath: 'inset(0% 45% 0% 45% round 20px)' }, { clipPath: 'inset(0% 0% 0% 0% round 20px)', ease: 'none',
        scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'bottom bottom', scrub: 0.6 } });

    /* ═════════ 12. Respuesta al ratón: botones magnéticos, pulsación, orbe y resplandor ═════════ */
    if (FINE) {
        $$('[data-magnetic]').forEach(b => {
            const qx = G.quickTo(b, 'x', { duration: 0.45, ease: 'power3.out' });
            const qy = G.quickTo(b, 'y', { duration: 0.45, ease: 'power3.out' });
            b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); qx((e.clientX - r.left - r.width / 2) * 0.25); qy((e.clientY - r.top - r.height / 2) * 0.35); });
            b.addEventListener('pointerleave', () => G.to(b, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1, 0.4)', overwrite: true }));
        });
        const orb = $('.hero-orb');
        const ox = G.quickTo(orb, 'x', { duration: 1.2, ease: 'power3.out' }), oy = G.quickTo(orb, 'rotateY', { duration: 1.2, ease: 'power3.out' });
        $('.hero').addEventListener('pointermove', e => { const k = e.clientX / innerWidth - 0.5; ox(k * 30); oy(k * 10); });
        const glow = $('#cursor-glow');
        const gx = G.quickTo(glow, 'x', { duration: 0.6, ease: 'power3.out' }), gy = G.quickTo(glow, 'y', { duration: 0.6, ease: 'power3.out' });
        addEventListener('pointermove', e => { gx(e.clientX); gy(e.clientY); if (!glow.dataset.on) { glow.dataset.on = 1; G.to(glow, { opacity: 1, duration: T.slow }); } }, { passive: true });
    }
    // Pulsación: se hunde un poco y vuelve con rebote (también en táctil)
    $$('.btn').forEach(b => {
        b.addEventListener('pointerdown', () => G.to(b, { scale: 0.96, duration: 0.12, ease: 'power2.out' }));
        const up = () => G.to(b, { scale: 1, duration: 0.5, ease: 'elastic.out(1, 0.5)' });
        b.addEventListener('pointerup', up); b.addEventListener('pointerleave', up);
    });

    // Fuentes y vídeos cambian alturas: recalcula al terminar de cargar
    addEventListener('load', () => ScrollTrigger.refresh());
})();

function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
