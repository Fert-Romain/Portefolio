// Portfolio Romain Fert : menu mobile et filtres des projets
{
const menuBtn = document.getElementById('mobileMenu'), navLinks = document.getElementById('navLinks');
if (menuBtn && navLinks) {
    const setMenu = open => {
        navLinks.classList.toggle('open', open);
        menuBtn.setAttribute('aria-expanded', open);
        menuBtn.textContent = open ? '✕' : '☰';
    };
    menuBtn.addEventListener('click', () => setMenu(!navLinks.classList.contains('open')));
    navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
}

const filters = document.querySelectorAll('.filters button');
filters.forEach(b => b.addEventListener('click', () => {
    filters.forEach(o => o.setAttribute('aria-pressed', o === b));
    document.querySelectorAll('.card').forEach(c => { c.hidden = b.dataset.f !== 'all' && c.dataset.cat !== b.dataset.f; });
}));
}
