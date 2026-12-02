/* Páginas legales: rellena los datos del titular desde js/config.js y cambia de idioma.
   Sin cookies ni almacenamiento: el idioma viaja en la URL (?lang=es). */
(() => {
    'use strict';
    const L = (window.NAURY_CONFIG && window.NAURY_CONFIG.legal) || {};
    const missing = { en: 'pending', es: 'pendiente' };

    document.querySelectorAll('[data-legal]').forEach(el => {
        const key = el.dataset.legal;
        let v = L[key];
        if (key === 'email' && v) { const a = document.createElement('a'); a.href = 'mailto:' + v; a.textContent = v; el.replaceChildren(a); return; }
        if (v) el.textContent = v;
        else { el.textContent = missing[el.closest('[lang]').getAttribute('lang')] || 'pending'; el.classList.add('lg-missing'); }
    });
    // Etiquetas de columna para la vista apilada de las tablas en móvil
    document.querySelectorAll('table').forEach(t => {
        const heads = [...t.querySelectorAll('thead th')].map(th => th.textContent);
        t.querySelectorAll('tbody tr').forEach(tr => [...tr.children].forEach((td, i) => { if (i > 0 && heads[i]) td.dataset.label = heads[i]; }));
    });
    // Bloques que dependen de la configuración
    document.querySelectorAll('[data-if]').forEach(el => {
        const c = el.dataset.if;
        el.hidden = !(c === 'registry' ? !!L.registry : true);
    });

    const articles = document.querySelectorAll('article[lang]');
    const buttons = document.querySelectorAll('.lg-lang button');
    function setLang(l) {
        if (l !== 'es') l = 'en';
        articles.forEach(a => { a.hidden = a.getAttribute('lang') !== l; });
        buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === l)));
        document.documentElement.lang = l;
        const t = document.querySelector(`article[lang="${l}"] h1`);
        if (t) document.title = t.textContent + ' — Naury Utility';
        document.querySelectorAll('.lg-tabs a').forEach(a => {
            const u = new URL(a.getAttribute('href'), location.href); u.searchParams.set('lang', l); a.href = u.pathname.split('/').pop() + u.search + u.hash;
        });
        const u = new URL(location.href); u.searchParams.set('lang', l); history.replaceState(null, '', u);
    }
    buttons.forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang)));
    setLang(new URLSearchParams(location.search).get('lang') || (/^es\b/i.test(navigator.language) ? 'es' : 'en'));
})();
