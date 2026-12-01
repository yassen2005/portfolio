/* ============================================================
   SIGNAL ATLAS — application shell
   Navigation, hero canvas, command palette, contact, clocks.
   ============================================================ */

import { initAtlas, getProjects, openProject } from './atlas.js';
import { profile } from './data.js';

const $ = (selector, context = document) => context.querySelector(selector);
const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const escapeHTML = (value) => String(value == null ? '' : value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));

/* ============================================================
   TOAST
   ============================================================ */

const toastEl = $('#toast');
const toastText = $('#toastText');
let toastTimer = 0;

function toast(message, icon = 'fa-check') {
    if (!toastEl) return;
    const iconEl = toastEl.querySelector('i');
    if (iconEl) iconEl.className = 'fas ' + icon;
    if (toastText) toastText.textContent = message;
    toastEl.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastEl.classList.remove('is-visible'), 3600);
}

function copyText(value, message) {
    const done = () => toast(message || 'Copied to clipboard.', 'fa-copy');
    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(value).then(done).catch(() => legacyCopy(value, done));
    } else {
        legacyCopy(value, done);
    }
}

function legacyCopy(value, done) {
    const area = document.createElement('textarea');
    area.value = value;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    try {
        document.execCommand('copy');
        done();
    } catch (error) {
        toast('Could not copy — select it manually.', 'fa-triangle-exclamation');
    }
    area.remove();
}

window.addEventListener('atlas:notice', (event) => {
    const detail = event.detail || {};
    toast(detail.message || 'Atlas updated.', detail.icon || 'fa-satellite-dish');
});

/* ============================================================
   CLOCK / YEAR
   ============================================================ */

function tickClock() {
    const value = new Intl.DateTimeFormat('en-GB', {
        timeZone: profile.timezone,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
    }).format(new Date());

    $$('[data-clock]').forEach((el) => {
        el.textContent = value;
    });
}

tickClock();
window.setInterval(tickClock, 1000);

const yearEl = $('#year');
if (yearEl) yearEl.textContent = String(new Date().getFullYear());

/* ============================================================
   HEADER / SCROLL PROGRESS / ACTIVE NAV
   ============================================================ */

const header = $('#header');
const scrollBar = $('#scrollBar');
let scrollQueued = false;

function onScroll() {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollBar) {
        scrollBar.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')';
    }
    if (header) header.classList.toggle('is-scrolled', y > 24);
    scrollQueued = false;
}

window.addEventListener('scroll', () => {
    if (!scrollQueued) {
        scrollQueued = true;
        window.requestAnimationFrame(onScroll);
    }
}, { passive: true });
onScroll();

const navLinks = $$('.nav-link');
const tracked = ['briefing', 'capabilities', 'atlas', 'trace', 'contact']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

if ('IntersectionObserver' in window && tracked.length) {
    const navObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            navLinks.forEach((link) => {
                link.classList.toggle('is-active', link.getAttribute('href') === '#' + entry.target.id);
            });
        });
    }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });

    tracked.forEach((section) => navObserver.observe(section));
}

/* ============================================================
   MOBILE MENU
   ============================================================ */

const menuBtn = $('#menuBtn');
const mobileMenu = $('#mobileMenu');

function closeMenu() {
    if (!menuBtn || !mobileMenu) return;
    menuBtn.classList.remove('is-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    mobileMenu.classList.remove('is-open');
    mobileMenu.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('menu-open');
}

function openMenu() {
    if (!menuBtn || !mobileMenu) return;
    menuBtn.classList.add('is-open');
    menuBtn.setAttribute('aria-expanded', 'true');
    mobileMenu.classList.add('is-open');
    mobileMenu.setAttribute('aria-hidden', 'false');
    document.body.classList.add('menu-open');
}

if (menuBtn && mobileMenu) {
    menuBtn.addEventListener('click', () => {
        if (menuBtn.classList.contains('is-open')) closeMenu();
        else openMenu();
    });
    $$('a', mobileMenu).forEach((link) => link.addEventListener('click', closeMenu));
}

/* ============================================================
   ANCHOR SCROLLING
   ============================================================ */

document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    if (link.closest('.dossier')) return;

    const hash = link.getAttribute('href');
    if (!hash || hash === '#' || hash.startsWith('#/')) return;

    const target = document.querySelector(hash);
    if (!target) return;

    event.preventDefault();
    closeMenu();
    target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    try {
        window.history.replaceState(null, '', hash);
    } catch (error) {
        /* ignore */
    }
});

/* ============================================================
   COPY EMAIL
   ============================================================ */

$$('#copyEmailHero, #copyEmailContact').forEach((button) => {
    button.addEventListener('click', () => {
        copyText(button.getAttribute('data-email') || profile.email, 'Email copied — talk soon.');
    });
});

/* ============================================================
   TYPEWRITER
   ============================================================ */

const typedEl = $('#typedRole');
const roles = ['.NET APIs', 'Node.js services', 'front-end detail', 'ML experiments'];

if (typedEl) {
    if (reduceMotion) {
        typedEl.textContent = roles[0];
    } else {
        let roleIndex = 0;
        let charIndex = 0;
        let deleting = false;

        const tick = () => {
            const phrase = roles[roleIndex];
            if (deleting) {
                charIndex -= 1;
                typedEl.textContent = phrase.slice(0, Math.max(0, charIndex));
            } else {
                charIndex += 1;
                typedEl.textContent = phrase.slice(0, charIndex);
            }

            let wait = deleting ? 34 : 72;

            if (!deleting && charIndex >= phrase.length) {
                deleting = true;
                wait = 2100;
            } else if (deleting && charIndex <= 0) {
                deleting = false;
                roleIndex = (roleIndex + 1) % roles.length;
                wait = 340;
            }

            window.setTimeout(tick, wait);
        };

        window.setTimeout(tick, 800);
    }
}

/* ============================================================
   REVEAL ON SCROLL
   ============================================================ */

const revealItems = $$('[data-reveal]');

revealItems.forEach((item) => {
    const parent = item.parentElement;
    if (!parent) return;
    const siblings = Array.from(parent.children).filter((child) => child.hasAttribute('data-reveal'));
    const index = siblings.indexOf(item);
    if (index > 0) item.style.setProperty('--reveal-delay', Math.min(index, 5) * 70 + 'ms');
});

if ('IntersectionObserver' in window && !reduceMotion) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -50px 0px' });

    revealItems.forEach((item) => revealObserver.observe(item));
} else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
}

/* ============================================================
   HERO NEURAL FIELD
   ============================================================ */

function initNeuralField() {
    const canvas = $('#neuralCanvas');
    if (!canvas) return;
    const host = canvas.parentElement;
    const ctx = canvas.getContext('2d');
    if (!ctx || !host) return;

    const labels = ['LIBRARY', 'SENTINEL', 'SPAM', 'CANCER', 'GYM', 'ATLAS', 'TIC-TAC-TOE', 'VACUUM'];
    let width = 0;
    let height = 0;
    let nodes = [];
    let edges = [];
    let raf = 0;
    let time = 0;
    let inView = true;
    let pointer = { x: 0, y: 0, tx: 0, ty: 0 };

    function build() {
        const min = Math.min(width, height);
        const centerX = width / 2;
        const centerY = height / 2;
        const count = width < 430 ? 16 : 23;
        const golden = Math.PI * (3 - Math.sqrt(5));

        nodes = Array.from({ length: count }, (_, i) => {
            const radius = min * (0.16 + 0.34 * Math.sqrt((i + 1) / count));
            const angle = i * golden;
            return {
                x: centerX + Math.cos(angle) * radius,
                y: centerY + Math.sin(angle) * radius,
                phase: Math.random() * Math.PI * 2,
                speed: 0.35 + Math.random() * 0.5,
                size: 1.1 + Math.random() * 1.6,
                accent: i % 6 === 0 ? '157,255,214' : '180,150,255',
                label: width > 440 && i < labels.length ? labels[i] : ''
            };
        });

        edges = [];
        const seen = new Set();
        nodes.forEach((node, i) => {
            const nearest = nodes
                .map((other, j) => ({ j, d: Math.hypot(other.x - node.x, other.y - node.y) }))
                .filter((entry) => entry.j !== i)
                .sort((a, b) => a.d - b.d)
                .slice(0, 2);

            nearest.forEach((entry) => {
                const key = Math.min(i, entry.j) + '-' + Math.max(i, entry.j);
                if (seen.has(key)) return;
                seen.add(key);
                edges.push({
                    a: i,
                    b: entry.j,
                    phase: Math.random() * Math.PI * 2,
                    speed: 0.25 + Math.random() * 0.45
                });
            });
        });
    }

    function resize() {
        const rect = host.getBoundingClientRect();
        width = rect.width;
        height = rect.height;
        if (!width || !height) return;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        build();
        if (reduceMotion) draw(true);
    }

    function position(node) {
        return {
            x: node.x + Math.sin(time * node.speed + node.phase) * 2.6,
            y: node.y + Math.cos(time * node.speed * 0.8 + node.phase) * 2.6
        };
    }

    function draw(staticFrame = false) {
        if (!width || !height) return;
        ctx.clearRect(0, 0, width, height);

        const min = Math.min(width, height);
        pointer.x += (pointer.tx - pointer.x) * 0.05;
        pointer.y += (pointer.ty - pointer.y) * 0.05;
        const ox = pointer.x * 9;
        const oy = pointer.y * 9;

        ctx.save();
        ctx.translate(ox, oy);

        ctx.lineWidth = 1;
        [0.2, 0.3, 0.41].forEach((scale, index) => {
            ctx.beginPath();
            ctx.arc(width / 2, height / 2, min * scale, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(167,139,250,' + (0.11 - index * 0.02) + ')';
            ctx.setLineDash(index === 1 ? [2, 6] : []);
            ctx.stroke();
            ctx.setLineDash([]);
        });

        const positions = nodes.map(position);

        edges.forEach((edge, index) => {
            const a = positions[edge.a];
            const b = positions[edge.b];
            const alpha = 0.07 + 0.045 * (0.5 + 0.5 * Math.sin(time * 0.9 + edge.phase));

            const gradient = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
            gradient.addColorStop(0, 'rgba(176,148,255,0)');
            gradient.addColorStop(0.5, 'rgba(176,148,255,' + alpha + ')');
            gradient.addColorStop(1, 'rgba(125,240,200,0)');
            ctx.strokeStyle = gradient;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();

            if (!staticFrame && index % 3 === 0) {
                const progress = (time * edge.speed * 0.28 + edge.phase) % 1;
                const px = a.x + (b.x - a.x) * progress;
                const py = a.y + (b.y - a.y) * progress;
                ctx.beginPath();
                ctx.arc(px, py, 1.5, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(200,180,255,.65)';
                ctx.fill();
            }
        });

        nodes.forEach((node, index) => {
            const point = positions[index];
            const pulse = 0.5 + 0.5 * Math.sin(time * node.speed * 1.7 + node.phase);

            ctx.beginPath();
            ctx.arc(point.x, point.y, node.size + pulse * 1.2, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(' + node.accent + ',' + (0.5 + pulse * 0.35) + ')';
            ctx.shadowColor = 'rgba(' + node.accent + ',.75)';
            ctx.shadowBlur = 7 + pulse * 5;
            ctx.fill();
            ctx.shadowBlur = 0;

            if (node.label) {
                ctx.font = '500 8px "JetBrains Mono", monospace';
                ctx.fillStyle = 'rgba(206,196,236,.42)';
                ctx.fillText(node.label, point.x + 8, point.y + 3);
            }
        });

        ctx.restore();
    }

    function loop() {
        if (!inView) {
            raf = 0;
            return;
        }
        time += 0.006;
        draw();
        raf = window.requestAnimationFrame(loop);
    }

    function start() {
        if (reduceMotion) {
            draw(true);
            return;
        }
        if (!raf) raf = window.requestAnimationFrame(loop);
    }

    resize();
    start();

    if ('ResizeObserver' in window) {
        const resizeObserver = new ResizeObserver(() => {
            resize();
            if (reduceMotion) draw(true);
        });
        resizeObserver.observe(host);
    } else {
        window.addEventListener('resize', resize);
    }

    if ('IntersectionObserver' in window) {
        const visibilityObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                inView = entry.isIntersecting;
                if (inView && !raf) start();
            });
        }, { threshold: 0.05 });
        visibilityObserver.observe(host);
    }

    host.addEventListener('mousemove', (event) => {
        const rect = host.getBoundingClientRect();
        pointer.tx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
        pointer.ty = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    }, { passive: true });

    host.addEventListener('mouseleave', () => {
        pointer.tx = 0;
        pointer.ty = 0;
    });

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            window.cancelAnimationFrame(raf);
            raf = 0;
        } else if (!reduceMotion && inView) {
            start();
        }
    });
}

initNeuralField();

/* ============================================================
   COMMAND PALETTE
   ============================================================ */

const palette = $('#palette');
const paletteInput = $('#paletteInput');
const paletteList = $('#paletteList');
const paletteBtn = $('#paletteBtn');
let paletteCommands = [];
let paletteSelection = 0;
let paletteLastFocus = null;

const SECTIONS = [
    { label: 'The brief', hint: 'section · about', glyph: '01', hash: '#briefing', keywords: 'about bio me story' },
    { label: 'Capabilities', hint: 'section · stack', glyph: '02', hash: '#capabilities', keywords: 'stack skills tools capabilities' },
    { label: 'The atlas', hint: 'section · work', glyph: '03', hash: '#atlas', keywords: 'projects work repositories github' },
    { label: 'The trace', hint: 'section · timeline', glyph: '04', hash: '#trace', keywords: 'journey timeline history path' },
    { label: 'Contact', hint: 'section · signal', glyph: '05', hash: '#contact', keywords: 'email hire talk connect' }
];

function goTo(hash) {
    const target = document.querySelector(hash);
    if (!target) return;
    closeMenu();
    target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    try {
        window.history.replaceState(null, '', hash);
    } catch (error) {
        /* ignore */
    }
}

function buildCommands() {
    const commands = SECTIONS.map((section) => ({
        label: section.label,
        hint: section.hint,
        glyph: section.glyph,
        keywords: section.keywords,
        run: () => goTo(section.hash)
    }));

    getProjects().forEach((project, index) => {
        commands.push({
            label: project.title,
            hint: 'project · ' + project.year,
            glyph: String(index + 1).padStart(2, '0'),
            keywords: [project.repo, project.tagline, project.stack.join(' '), project.category].join(' '),
            run: () => openProject(project.slug)
        });
    });

    commands.push(
        {
            label: 'Copy email address',
            hint: 'action · clipboard',
            icon: 'far fa-copy',
            keywords: 'email copy clipboard',
            run: () => copyText(profile.email, 'Email copied — talk soon.')
        },
        {
            label: 'Download CV',
            hint: 'action · pdf',
            icon: 'fas fa-file-arrow-down',
            keywords: 'cv resume download pdf',
            run: () => {
                const link = document.createElement('a');
                link.href = profile.cv;
                link.download = 'Yassen_Shazly_CV.pdf';
                document.body.appendChild(link);
                link.click();
                link.remove();
            }
        },
        {
            label: 'Refresh GitHub index',
            hint: 'action · sync',
            icon: 'fas fa-rotate',
            keywords: 'refresh sync github api atlas',
            run: () => {
                const button = document.getElementById('atlasRefresh');
                if (button) button.click();
            }
        },
        {
            label: 'Open GitHub profile',
            hint: 'external',
            icon: 'fab fa-github',
            keywords: 'github code repos',
            run: () => window.open(profile.github, '_blank', 'noopener')
        },
        {
            label: 'Open LinkedIn',
            hint: 'external',
            icon: 'fab fa-linkedin-in',
            keywords: 'linkedin work social',
            run: () => window.open(profile.linkedin, '_blank', 'noopener')
        },
        {
            label: 'Message on WhatsApp',
            hint: 'external',
            icon: 'fab fa-whatsapp',
            keywords: 'whatsapp phone message',
            run: () => window.open(profile.whatsapp, '_blank', 'noopener')
        }
    );

    return commands;
}

function renderPalette(query = '') {
    if (!paletteList) return;
    const needle = query.trim().toLowerCase();
    paletteCommands = buildCommands();

    const visible = needle
        ? paletteCommands.filter((command) =>
            (command.label + ' ' + command.hint + ' ' + command.keywords).toLowerCase().includes(needle))
        : paletteCommands;

    paletteSelection = 0;

    if (!visible.length) {
        paletteList.innerHTML = '<li class="palette-empty">No signal for “' +
            escapeHTML(query) + '”. Try “python”, “atlas” or “cv”.</li>';
        paletteCommands = [];
        return;
    }

    paletteCommands = visible;
    paletteList.innerHTML = visible.map((command, index) => {
        const icon = command.icon
            ? '<i class="' + escapeHTML(command.icon) + '" aria-hidden="true"></i>'
            : escapeHTML(command.glyph || '·');
        return '<li class="palette-item' + (index === 0 ? ' is-selected' : '') +
            '" role="option" data-index="' + index + '" aria-selected="' + (index === 0) + '">' +
            '<span class="palette-icon">' + icon + '</span>' +
            '<span class="palette-label">' + escapeHTML(command.label) + '</span>' +
            '<small>' + escapeHTML(command.hint) + '</small>' +
            '</li>';
    }).join('');

    paletteList.scrollTop = 0;
}

function setPaletteSelection(next) {
    if (!paletteCommands.length) return;
    paletteSelection = (next + paletteCommands.length) % paletteCommands.length;
    $$('.palette-item', paletteList).forEach((item, index) => {
        const on = index === paletteSelection;
        item.classList.toggle('is-selected', on);
        item.setAttribute('aria-selected', on ? 'true' : 'false');
        if (on) item.scrollIntoView({ block: 'nearest' });
    });
}

function openPalette() {
    if (!palette) return;
    paletteLastFocus = document.activeElement;
    renderPalette('');
    palette.classList.add('is-open');
    palette.setAttribute('aria-hidden', 'false');
    document.body.classList.add('palette-open');
    if (paletteInput) {
        paletteInput.value = '';
        window.setTimeout(() => paletteInput.focus(), 60);
    }
}

function closePalette() {
    if (!palette || !palette.classList.contains('is-open')) return;
    palette.classList.remove('is-open');
    palette.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('palette-open');
    if (paletteLastFocus && typeof paletteLastFocus.focus === 'function') {
        paletteLastFocus.focus({ preventScroll: true });
    }
}

function runPalette(index) {
    const command = paletteCommands[index];
    if (!command) return;
    closePalette();
    window.setTimeout(command.run, 90);
}

if (paletteBtn) paletteBtn.addEventListener('click', openPalette);

if (palette) {
    $$('[data-close-palette]', palette).forEach((el) => el.addEventListener('click', closePalette));

    if (paletteInput) {
        paletteInput.addEventListener('input', () => renderPalette(paletteInput.value));
        paletteInput.addEventListener('keydown', (event) => {
            if (event.key === 'ArrowDown') {
                event.preventDefault();
                setPaletteSelection(paletteSelection + 1);
            } else if (event.key === 'ArrowUp') {
                event.preventDefault();
                setPaletteSelection(paletteSelection - 1);
            } else if (event.key === 'Enter') {
                event.preventDefault();
                runPalette(paletteSelection);
            } else if (event.key === 'Tab') {
                event.preventDefault();
            }
        });
    }

    if (paletteList) {
        paletteList.addEventListener('click', (event) => {
            const item = event.target.closest('.palette-item');
            if (!item) return;
            runPalette(Number(item.getAttribute('data-index')));
        });
        paletteList.addEventListener('mouseover', (event) => {
            const item = event.target.closest('.palette-item');
            if (!item) return;
            setPaletteSelection(Number(item.getAttribute('data-index')));
        });
    }
}

document.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();

    if ((event.metaKey || event.ctrlKey) && key === 'k') {
        event.preventDefault();
        if (palette && palette.classList.contains('is-open')) closePalette();
        else openPalette();
        return;
    }

    if (event.key === 'Escape') {
        if (palette && palette.classList.contains('is-open')) closePalette();
        if (mobileMenu && mobileMenu.classList.contains('is-open')) closeMenu();
    }
});

/* ============================================================
   CONTACT FORM — opens the visitor's mail app
   ============================================================ */

const contactForm = $('#contactForm');
const formStatus = $('#formStatus');

if (contactForm) {
    $$('input, textarea', contactForm).forEach((field) => {
        field.addEventListener('input', () => {
            field.classList.remove('is-invalid');
            if (formStatus) formStatus.textContent = '';
        });
    });

    contactForm.addEventListener('submit', (event) => {
        event.preventDefault();

        if (!contactForm.checkValidity()) {
            contactForm.reportValidity();
            $$('input, textarea', contactForm).forEach((field) => {
                field.classList.toggle('is-invalid', !field.checkValidity());
            });
            if (formStatus) formStatus.textContent = 'Check the highlighted fields.';
            return;
        }

        const name = $('#contactName', contactForm).value.trim();
        const email = $('#contactEmail', contactForm).value.trim();
        const subject = $('#contactSubject', contactForm).value.trim();
        const message = $('#contactMessage', contactForm).value.trim();

        const body = 'Hi Yassen,\n\n' + message + '\n\n— ' + name + '\n' + email;
        const mailto = 'mailto:' + profile.email +
            '?subject=' + encodeURIComponent(subject) +
            '&body=' + encodeURIComponent(body);

        if (formStatus) formStatus.textContent = 'Opening your mail app…';
        window.location.href = mailto;
        toast('Opening your email app — just hit send.', 'fa-paper-plane');

        window.setTimeout(() => {
            contactForm.reset();
            if (formStatus) formStatus.textContent = '';
        }, 1600);
    });
}

/* ============================================================
   BACK TO TOP
   ============================================================ */

const backTop = $('#backTop');
if (backTop) {
    backTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
}

/* ============================================================
   BOOT THE ATLAS
   ============================================================ */

initAtlas();
