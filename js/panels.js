/* ============================================================
   LIMITLESS COAST — zone panels, Forge index, project dossiers
   ============================================================ */

import { profile, projects as curatedProjects, categories, statuses, skillGroups, milestones } from './data.js';
import { loadRepos, mergeAtlas, repoLanguage, repoUpdated, repoUrl, repoStars, repoHomepage } from './github.js';
import { emblem } from './emblems.js';
import { mountTicTacToe } from './lab.js';

const ZONES = {
    lookout: { kicker: 'ZONE 01 / LANDING', title: 'Limitless Lookout' },
    forge: { kicker: 'ZONE 02 / REPOSITORIES', title: 'Cursed Forge' },
    archive: { kicker: 'ZONE 03 / SKILLS & JOURNEY', title: 'Six Eyes Archive' },
    gate: { kicker: 'ZONE 04 / CONTACT', title: 'Domain Gate' }
};

const escapeHTML = (value) => String(value == null ? '' : value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));

const $ = (selector) => document.querySelector(selector);
const byRepo = (name) => curatedProjects.find((project) => project.repo.toLowerCase() === String(name).toLowerCase());

const panel = $('#zonePanel');
const panelBody = $('#panelBody');
const panelTitle = $('#panelTitle');
const panelKicker = $('#panelKicker');
const panelBackdrop = $('#panelBackdrop');
const modal = $('#projectModal');
const modalBody = $('#projectBody');
const modalKicker = $('#projectKicker');
const modalBackdrop = $('#projectBackdrop');

let allProjects = curatedProjects.slice();
let syncInfo = { source: 'offline', syncedAt: null };
let currentZoneId = null;
let currentProjectSlug = null;
let panelTimer = 0;
let modalTimer = 0;
let forgeState = { filter: 'all', query: '' };
let setInputEnabledRef = () => {};

function syncInput() {
    setInputEnabledRef(!currentZoneId && !currentProjectSlug);
}

function clockValue() {
    return new Intl.DateTimeFormat('en-GB', {
        timeZone: profile.timezone, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
    }).format(new Date());
}

function formatDate(value) {
    if (!value) return '—';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? '—' : date.toISOString().slice(0, 10);
}

function statusLabel(project) {
    return (statuses[project.status] || statuses.repo).label;
}

function categoryLabel(project) {
    return (categories[project.category] || categories.archive).label;
}

function stackChips(stack, className = 'ledger-stack') {
    return '<span class="' + className + '">' + (stack || [])
        .map((item) => '<span>' + escapeHTML(item) + '</span>')
        .join('') + '</span>';
}

function syncLabel() {
    if (syncInfo.source === 'live') return 'LIVE GITHUB';
    if (syncInfo.source === 'cache') return 'CACHED INDEX';
    return 'CURATED INDEX';
}

/* ------------------------------------------------------------
   Zone markup
   ------------------------------------------------------------ */

function lookoutMarkup() {
    return `
        <div class="section-tag">The operator</div>
        <div class="intro-hero">
            <div class="intro-id">
                <h3>${escapeHTML(profile.name)}</h3>
                <p class="role">${escapeHTML(profile.role)} · ${escapeHTML(profile.location)}</p>
                <p>I build end-to-end applications with an eye for clean structure: layered backends, considered
                front ends, and data work that survives beyond a notebook. This island is a different way to
                present that work — somewhere you can walk instead of scrolling through identical cards.</p>
            </div>
            <figure class="portrait-frame">
                <img src="${profile.avatar}" alt="Portrait of Yassen Aboelhassan" loading="lazy">
            </figure>
        </div>

        <div class="section-tag">What I build</div>
        <div class="intro-grid">
            <div class="intro-cell"><span>01</span><b>Web & interfaces</b><p>Responsive front ends and layered services, from vanilla JavaScript to ASP.NET Core.</p></div>
            <div class="intro-cell"><span>02</span><b>Data & models</b><p>Python studies in classification and regression with honest evaluation and clear write-ups.</p></div>
            <div class="intro-cell"><span>03</span><b>Systems & tools</b><p>Java/SQL CRUD applications, desktop games, simulations and small experiments with real logic.</p></div>
        </div>

        <div class="section-tag">Coordinates</div>
        <div class="fact-strip">
            <div><span>EMAIL</span><b><a href="mailto:${profile.email}">${profile.email}</a></b></div>
            <div><span>BASE</span><b>${profile.location} · Africa/Cairo</b></div>
            <div><span>LOCAL TIME</span><b><span data-clock>${clockValue()}</span></b></div>
            <div><span>GITHUB</span><b><a href="${profile.github}" target="_blank" rel="noopener">@${profile.handle} ↗</a></b></div>
        </div>

        <div class="section-tag">Continue walking</div>
        <div class="route-cards">
            ${Object.values(ZONES).slice(1).map((zone) => {
                const id = zone.title === 'Cursed Forge' ? 'forge' : zone.title === 'Six Eyes Archive' ? 'archive' : 'gate';
                return `<button type="button" class="route-card" data-open-zone="${id}">
                    <span>${ZONES[id].kicker.slice(6, 8)}</span>
                    <span><b>${escapeHTML(zone.title)}</b><small>${id === 'forge' ? 'Every public repository' : id === 'archive' ? 'Skills, tools and milestones' : 'Email, phone, socials and CV'}</small></span>
                    <i aria-hidden="true">↗</i>
                </button>`;
            }).join('')}
        </div>`;
}

function forgeMarkup() {
    const counts = Object.keys(categories).map((key) => {
        const count = allProjects.filter((project) => project.category === key).length;
        return { key, count, label: categories[key].label };
    });
    return `
        <p class="panel-lede">The citadel holds <b>${allProjects.length} repositories</b> pulled from
        <a href="${profile.github}" target="_blank" rel="noopener">github.com/yassen2005</a>. Each entry opens a
        dossier with the full description, stack, highlights and a direct route to its source. Nothing is hidden —
        studies, prototypes and empty repositories are here too.</p>

        <div class="forge-toolbar">
            <input class="forge-search" id="forgeSearch" type="search" placeholder="Search the forge…" aria-label="Search repositories" value="${escapeHTML(forgeState.query)}">
            <span class="sync-pill" id="forgeSync">${syncLabel()} <button type="button" id="forgeRefresh" aria-label="Refresh GitHub index">↻</button></span>
        </div>
        <div class="filter-row" id="filterRow">
            <button type="button" class="filter-chip${forgeState.filter === 'all' ? ' is-active' : ''}" data-filter="all">All · ${allProjects.length}</button>
            ${counts.map((item) => `<button type="button" class="filter-chip${forgeState.filter === item.key ? ' is-active' : ''}" data-filter="${item.key}">${escapeHTML(item.label)} · ${item.count}</button>`).join('')}
        </div>
        <div class="ledger" id="ledger"></div>`;
}

function renderLedger() {
    const ledger = $('#ledger');
    if (!ledger) return;
    const query = forgeState.query.trim().toLowerCase();
    const filtered = allProjects.filter((project) => {
        const matchesFilter = forgeState.filter === 'all' || project.category === forgeState.filter;
        const haystack = [project.title, project.repo, project.summary, project.stack.join(' ')].join(' ').toLowerCase();
        return matchesFilter && (!query || haystack.includes(query));
    });

    if (!filtered.length) {
        ledger.innerHTML = '<div class="empty-state">No repository matches that signal. Try another filter or search term.</div>';
        return;
    }

    ledger.innerHTML = filtered.map((project, index) => `
        <button type="button" class="ledger-row" data-project="${escapeHTML(project.slug)}" style="--emblem-color:${escapeHTML(project.accent)}">
            <span class="ledger-emblem" aria-hidden="true">${emblem(project.emblem)}</span>
            <span>
                <span class="ledger-title"><b>${escapeHTML(project.title)}</b><small>${String(index + 1).padStart(2, '0')} / ${escapeHTML(project.year)} · ${escapeHTML(repoLanguage(project))}</small></span>
                <p>${escapeHTML(project.summary)}</p>
                ${stackChips(project.stack.slice(0, 5))}
            </span>
            <span class="ledger-end"><span class="status-stamp">${escapeHTML(statusLabel(project))}</span><i class="ledger-arrow" aria-hidden="true">↗</i></span>
        </button>`).join('');
}

function archiveMarkup() {
    return `
        <p class="panel-lede">Six Eyes Archive is the index of how the work is made: the surfaces, structure,
        data practice and tools behind every landmark. Select a discipline to see the repositories connected to it,
        then open any project dossier from there.</p>

        <div class="section-tag">Disciplines</div>
        <div class="skill-map">
            ${skillGroups.map((group) => `
                <button type="button" class="skill-group" data-skill="${group.id}">
                    <span>${escapeHTML(group.label)}</span>
                    <h4>${escapeHTML(group.title)}</h4>
                    <p>${escapeHTML(group.description)}</p>
                    <span class="skill-chips">${group.chips.map((chip) => '<span>' + escapeHTML(chip) + '</span>').join('')}</span>
                    <span class="skill-related">${group.repos.map((repo) => {
                        const project = byRepo(repo);
                        return project ? `<button type="button" data-project="${escapeHTML(project.slug)}">${escapeHTML(project.title)} ↗</button>` : '';
                    }).join('')}</span>
                </button>`).join('')}
        </div>

        <div class="section-tag">Journey log</div>
        <div class="timeline">
            ${milestones.map((item) => {
                const project = byRepo(item.repo);
                return `<div class="timeline-item">
                    <time>${escapeHTML(item.year)}</time>
                    <h4>${escapeHTML(item.title)}</h4>
                    <p>${escapeHTML(item.text)}</p>
                    ${project ? `<button type="button" data-project="${escapeHTML(project.slug)}">Open ${escapeHTML(project.title)} ↗</button>` : ''}
                </div>`;
            }).join('')}
        </div>

        <div class="section-tag">Toolbelt</div>
        <div class="toolbelt">
            ${['Git', 'GitHub', 'VS Code', 'Jupyter', 'SQL Server', 'Flask', 'Tkinter', 'Pygame', 'EF Core', 'JUnit', 'Ant', 'GitHub Pages']
                .map((tool) => '<span>' + escapeHTML(tool) + '</span>').join('')}
        </div>

        <div class="section-tag">Currently learning</div>
        <p class="panel-lede">Software architecture and scalable applications — the thread running from the layered
        marketplace through the API-backed studies to this framework-free island.</p>`;
}

function contactTile(icon, label, value, href, external = false, rawValue = false) {
    const attrs = external ? ' target="_blank" rel="noopener"' : '';
    return `<a class="contact-tile" href="${escapeHTML(href)}"${attrs}>
        <span aria-hidden="true">${escapeHTML(icon)}</span>
        <span><small>${escapeHTML(label)}</small><b>${rawValue ? value : escapeHTML(value)}</b></span>
        <i aria-hidden="true">↗</i>
    </a>`;
}

function gateMarkup() {
    return `
        <div class="gate-intro">
            <img src="${profile.avatar}" alt="Portrait of Yassen Aboelhassan" loading="lazy">
            <div>
                <span class="section-tag">The person behind the map</span>
                <p class="panel-lede">The Domain Gate is open. I’m Yassen — a computer science student and junior
                full-stack engineer who likes building things that feel considered, from layered APIs to small
                details in the interface. Every channel from the original portfolio is preserved here. Pick
                whichever route reaches me fastest.</p>
            </div>
        </div>

        <div class="gate-visual" aria-hidden="true">
            <svg viewBox="0 0 320 120" fill="none" stroke="currentColor">
                <path d="M35 105h250M60 100V22M260 100V22M32 28h256M48 46h224" stroke-width="5"/>
                <path d="M100 46c30 24 90 24 120 0" stroke-width="1.5" stroke-dasharray="4 6"/>
                <path d="M120 48v20M160 54v20M200 48v20" stroke-width="1.5"/>
            </svg>
            <b>DOMAIN / OPEN</b>
        </div>

        <div class="section-tag">Direct channels</div>
        <div class="contact-list">
            ${contactTile('@', 'Email', profile.email, 'mailto:' + profile.email)}
            ${contactTile('✆', 'Phone', '+20 115 947 8308', 'tel:' + profile.phoneIntl)}
            ${contactTile('WA', 'WhatsApp', '+20 115 947 8308', profile.whatsapp, true)}
            ${contactTile('GH', 'GitHub', '@' + profile.handle, profile.github, true)}
            ${contactTile('in', 'LinkedIn', 'yassen-aboelhassan', profile.linkedin, true)}
            ${contactTile('CV', 'Human résumé', 'Read the story behind the CV', profile.resume)}
            ${contactTile('PDF', 'Human CV PDF', 'Yassen_Shazly_CV_Human.pdf', profile.cvHuman)}
            ${contactTile('DOC', 'Original PDF', 'Yassen_Shazly_CV.pdf', profile.cv)}
            ${contactTile('EG', 'Base', 'Egypt · <span data-clock>' + clockValue() + '</span> local', '#world', false, true)}
            ${contactTile('WEB', 'Live site', 'yassen2005.github.io/portfolio', profile.site, true)}
        </div>
        <button type="button" class="filter-chip" data-copy-email="${escapeHTML(profile.email)}">COPY EMAIL ADDRESS</button>

        <div class="section-tag">Send a transmission</div>
        <form class="contact-form" id="gateForm" novalidate>
            <div class="form-top"><span>COMPOSE MESSAGE</span><span class="form-status" id="gateFormStatus" aria-live="polite"></span></div>
            <div class="form-grid">
                <label>Your name<input type="text" id="gateName" name="name" placeholder="Ada Lovelace" required></label>
                <label>Your email<input type="email" id="gateEmail" name="email" placeholder="ada@example.com" required></label>
            </div>
            <label>Subject<input type="text" id="gateSubject" name="subject" placeholder="Let's build something" required></label>
            <label>Message<textarea id="gateMessage" name="message" rows="5" placeholder="Tell me what you're working on…" required></textarea></label>
            <button type="submit" class="btn btn-primary btn-full">Open in email app <span aria-hidden="true">↗</span></button>
            <p class="form-note">This opens your mail client with everything filled in. No server, no tracking, no false “message sent” state.</p>
        </form>`;
}

function zoneContent(id) {
    if (id === 'lookout') return lookoutMarkup();
    if (id === 'forge') return forgeMarkup();
    if (id === 'archive') return archiveMarkup();
    return gateMarkup();
}

/* ------------------------------------------------------------
   Project dossier markup
   ------------------------------------------------------------ */

function projectMarkup(project, index) {
    const url = repoUrl(project);
    const homepage = repoHomepage(project);
    const pushed = formatDate(repoUpdated(project));
    const isLab = project.lab === 'ttt';
    const demoUrl = /^https?:\/\//i.test(project.demo || '') ? project.demo : '';

    return `
        <div class="project-layout">
            <div>
                <div class="dossier-emblem" style="--emblem-color:${escapeHTML(project.accent)}" aria-hidden="true">${emblem(project.emblem)}</div>
                <h3 class="project-title" id="projectTitle">${escapeHTML(project.title)}</h3>
                <p class="project-tagline">${escapeHTML(project.tagline)}</p>

                <div class="dossier-block">
                    <h4>Field notes</h4>
                    ${(project.story || []).map((paragraph) => '<p>' + escapeHTML(paragraph) + '</p>').join('')}
                </div>

                <div class="dossier-block">
                    <h4>Highlights</h4>
                    <ul>${(project.highlights || []).map((item) => '<li>' + escapeHTML(item) + '</li>').join('')}</ul>
                </div>

                <div class="dossier-note">${escapeHTML(project.note || '')}</div>

                ${isLab ? `
                <div class="lab-card" id="lab">
                    <h4>Playable specimen</h4>
                    <p>A browser port of the Tkinter minimax opponent. Hard mode cannot be beaten; chill mode takes random moves.</p>
                    <div class="ttt-modes" data-ttt-modes>
                        <button type="button" data-mode="hard" class="is-active">HARD / MINIMAX</button>
                        <button type="button" data-mode="chill">CHILL / RANDOM</button>
                    </div>
                    <div class="ttt-board" data-ttt-board></div>
                    <div class="ttt-side">
                        <p data-ttt-status aria-live="polite">Your move — you are X.</p>
                        <p><span>RECORD</span> <span data-ttt-score></span></p>
                        <button type="button" class="ttt-reset" data-ttt-reset>Reset board</button>
                    </div>
                </div>` : ''}
            </div>

            <aside class="readout">
                <div class="readout-head">SIGNAL READOUT / ${String(index + 1).padStart(2, '0')}</div>
                <dl>
                    <div><dt>Status</dt><dd>${escapeHTML(statusLabel(project))}</dd></div>
                    <div><dt>Category</dt><dd>${escapeHTML(categoryLabel(project))}</dd></div>
                    <div><dt>Year</dt><dd>${escapeHTML(project.year || '—')}</dd></div>
                    <div><dt>Language</dt><dd>${escapeHTML(repoLanguage(project))}</dd></div>
                    <div><dt>Pushed</dt><dd>${escapeHTML(pushed)}</dd></div>
                    <div><dt>Stars</dt><dd>${repoStars(project)}</dd></div>
                    <div><dt>Source</dt><dd>${syncInfo.source === 'live' ? 'GitHub API' : 'Curated index'}</dd></div>
                </dl>
                <div class="stack-cloud">${(project.stack || []).map((item) => '<span>' + escapeHTML(item) + '</span>').join('')}</div>
                <div class="readout-actions">
                    <a href="${escapeHTML(url)}" target="_blank" rel="noopener"><span>OPEN REPOSITORY</span><span>↗</span></a>
                    ${homepage ? `<a href="${escapeHTML(homepage)}" target="_blank" rel="noopener"><span>PROJECT HOMEPAGE</span><span>↗</span></a>` : ''}
                    ${demoUrl ? `<a href="${escapeHTML(demoUrl)}" target="_blank" rel="noopener"><span>LIVE DEMO</span><span>↗</span></a>` : ''}
                    ${isLab ? '<button type="button" class="filter-chip" id="jumpToLab">PLAY THE WEB PORT ↓</button>' : ''}
                    <a href="${profile.github}" target="_blank" rel="noopener"><span>ALL REPOSITORIES</span><span>↗</span></a>
                </div>
            </aside>
        </div>`;
}

/* ------------------------------------------------------------
   Panel state, hash routes, focus
   ------------------------------------------------------------ */

function setHash(hash) {
    if (window.location.hash === hash) return;
    window.history.pushState(null, '', hash);
    window.dispatchEvent(new HashChangeEvent('hashchange'));
}

function copyEmail(text) {
    const done = () => window.dispatchEvent(new CustomEvent('coast:toast', { detail: 'Email copied.' }));
    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done).catch(() => copyEmailFallback(text, done));
    } else {
        copyEmailFallback(text, done);
    }
}

function copyEmailFallback(text, done) {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    try { document.execCommand('copy'); done(); } catch (error) { /* leave it to manual selection */ }
    area.remove();
}

function trapFocus(container, event) {
    const focusable = Array.from(container.querySelectorAll('button:not([disabled]), a[href], input, textarea, select, [tabindex]:not([tabindex="-1"])'))
        .filter((element) => element.offsetParent !== null);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
}

function openZone(id, updateHash = true) {
    if (!ZONES[id]) return;
    window.clearTimeout(panelTimer);
    currentZoneId = id;
    panelKicker.textContent = ZONES[id].kicker;
    panelTitle.textContent = ZONES[id].title;
    panelBody.innerHTML = zoneContent(id);
    panelBody.scrollTop = 0;
    panel.hidden = false;
    panelBackdrop.hidden = false;
    document.body.classList.add('has-panel');
    window.requestAnimationFrame(() => {
        panel.classList.add('is-open');
        panelBackdrop.classList.add('is-open');
    });
    panel.focus({ preventScroll: true });

    if (id === 'forge') {
        renderLedger();
        bindForgeEvents();
    }
    if (id === 'gate') bindGateEvents();
    if (currentProjectSlug) closeProject(false);
    document.querySelectorAll('[data-open-zone]').forEach((button) => {
        button.classList.toggle('is-active', button.getAttribute('data-open-zone') === id);
    });
    if (updateHash && !currentProjectSlug) setHash('#/zone/' + id);
    syncInput();
}

function closeZone(updateHash = true) {
    if (!currentZoneId && panel.hidden) return;
    currentZoneId = null;
    panel.classList.remove('is-open');
    panelBackdrop.classList.remove('is-open');
    document.body.classList.remove('has-panel');
    window.clearTimeout(panelTimer);
    panelTimer = window.setTimeout(() => {
        if (!panel.classList.contains('is-open')) { panel.hidden = true; panelBody.innerHTML = ''; }
        if (!panel.classList.contains('is-open')) panelBackdrop.hidden = true;
    }, 400);
    document.querySelectorAll('[data-open-zone]').forEach((button) => button.classList.remove('is-active'));
    if (updateHash && !currentProjectSlug) setHash('#/world');
    syncInput();
}

function openProject(slug, updateHash = true) {
    if (currentZoneId !== 'forge') openZone('forge', false);
    const index = allProjects.findIndex((project) => project.slug === slug);
    const project = allProjects.find((item) => item.slug === slug);
    if (!project) return;
    window.clearTimeout(modalTimer);
    currentProjectSlug = slug;
    modalKicker.textContent = 'DOSSIER / ' + String(index + 1).padStart(2, '0') + ' OF ' + allProjects.length;
    modalBody.innerHTML = projectMarkup(project, index);
    modalBody.scrollTop = 0;
    modal.hidden = false;
    modalBackdrop.hidden = false;
    window.requestAnimationFrame(() => {
        modal.classList.add('is-open');
        modalBackdrop.classList.add('is-open');
    });
    modal.focus({ preventScroll: true });

    if (project.lab === 'ttt') {
        mountTicTacToe(modalBody);
        const jump = $('#jumpToLab');
        if (jump) jump.addEventListener('click', () => $('#lab').scrollIntoView({ behavior: 'smooth', block: 'center' }));
    }
    if (updateHash) setHash('#/project/' + slug);
    syncInput();
}

function closeProject(updateHash = true) {
    if (!currentProjectSlug && modal.hidden) return;
    currentProjectSlug = null;
    modal.classList.remove('is-open');
    modalBackdrop.classList.remove('is-open');
    window.clearTimeout(modalTimer);
    modalTimer = window.setTimeout(() => {
        if (!modal.classList.contains('is-open')) { modal.hidden = true; modalBody.innerHTML = ''; }
        if (!modal.classList.contains('is-open')) modalBackdrop.hidden = true;
    }, 400);
    if (updateHash) setHash('#/zone/forge');
    syncInput();
}

function handleHash() {
    const match = window.location.hash.match(/^#\/(zone|project)\/([a-z0-9-]+)/i);
    if (!match) {
        if (currentProjectSlug) closeProject(false);
        if (currentZoneId) closeZone(false);
        return;
    }
    if (match[1] === 'project') {
        if (currentZoneId !== 'forge') openZone('forge', false);
        if (currentProjectSlug !== match[2]) openProject(match[2], false);
    } else if (currentZoneId !== match[2]) {
        if (currentProjectSlug) closeProject(false);
        openZone(match[2], false);
    }
}

/* ------------------------------------------------------------
   Event binding inside panels
   ------------------------------------------------------------ */

function bindForgeEvents() {
    const search = $('#forgeSearch');
    if (search) {
        search.addEventListener('input', (event) => {
            forgeState.query = event.target.value;
            renderLedger();
        });
    }
    const filterRow = $('#filterRow');
    if (filterRow) {
        filterRow.addEventListener('click', (event) => {
            const button = event.target.closest('[data-filter]');
            if (!button) return;
            forgeState.filter = button.getAttribute('data-filter');
            filterRow.querySelectorAll('[data-filter]').forEach((item) => item.classList.toggle('is-active', item === button));
            renderLedger();
        });
    }
    const refresh = $('#forgeRefresh');
    if (refresh) refresh.addEventListener('click', () => refreshRepos(true));
    const sync = $('#forgeSync');
    if (sync) {
        sync.classList.toggle('is-live', syncInfo.source === 'live');
        sync.firstChild.textContent = syncLabel() + ' ';
    }
}

function bindGateEvents() {
    const form = $('#gateForm');
    if (!form) return;
    form.addEventListener('submit', (event) => {
        event.preventDefault();
        const name = $('#gateName').value.trim();
        const email = $('#gateEmail').value.trim();
        const subject = $('#gateSubject').value.trim();
        const message = $('#gateMessage').value.trim();
        const status = $('#gateFormStatus');
        if (!name || !email || !subject || !message || !/^\S+@\S+\.\S+$/.test(email)) {
            status.textContent = 'Please complete every field with a valid email.';
            return;
        }
        const body = message + '\n\n— ' + name + '\nReply to: ' + email;
        status.textContent = 'Opening your email app…';
        window.location.href = 'mailto:' + profile.email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    });
}

function bindGlobalEvents() {
    panelBackdrop.addEventListener('click', () => closeZone());
    modalBackdrop.addEventListener('click', () => closeProject());
    $('#panelClose').addEventListener('click', () => closeZone());
    $('#projectClose').addEventListener('click', () => closeProject());

    document.addEventListener('click', (event) => {
        const zoneButton = event.target.closest('[data-open-zone]');
        if (zoneButton) { openZone(zoneButton.getAttribute('data-open-zone')); return; }
        const projectButton = event.target.closest('[data-project]');
        if (projectButton) { openProject(projectButton.getAttribute('data-project')); return; }
        const copyButton = event.target.closest('[data-copy-email]');
        if (copyButton) {
            copyEmail(copyButton.getAttribute('data-copy-email') || profile.email);
        }
    });

    [panel, modal].forEach((container) => {
        container.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') {
                event.preventDefault();
                if (container === modal) closeProject(); else closeZone();
            }
            if (event.key === 'Tab') trapFocus(container, event);
        });
    });

    window.addEventListener('hashchange', handleHash);
    window.addEventListener('popstate', handleHash);
}

/* ------------------------------------------------------------
   GitHub sync
   ------------------------------------------------------------ */

async function refreshRepos(force = false) {
    const result = await loadRepos({ force });
    syncInfo = { source: result.source, syncedAt: result.syncedAt };
    const merged = mergeAtlas(result.repos || []);
    allProjects = merged.length ? merged : curatedProjects.slice();
    if (currentZoneId === 'forge') {
        panelBody.innerHTML = forgeMarkup();
        renderLedger();
        bindForgeEvents();
    }
    if (currentProjectSlug) {
        const current = allProjects.find((project) => project.slug === currentProjectSlug);
        if (current) {
            const index = allProjects.findIndex((project) => project.slug === currentProjectSlug);
            modalBody.innerHTML = projectMarkup(current, index);
            if (current.lab === 'ttt') {
                mountTicTacToe(modalBody);
                const jump = $('#jumpToLab');
                if (jump) jump.addEventListener('click', () => $('#lab').scrollIntoView({ behavior: 'smooth', block: 'center' }));
            }
        }
    }
    window.dispatchEvent(new CustomEvent('coast:sync', {
        detail: { count: allProjects.length, source: syncInfo.source, syncedAt: syncInfo.syncedAt }
    }));
    return allProjects;
}

export function initPanels({ setInputEnabled } = {}) {
    setInputEnabledRef = setInputEnabled || (() => {});
    bindGlobalEvents();
    handleHash();
    syncInput();
    refreshRepos(false);

    return {
        openZone,
        closeZone,
        openProject,
        closeProject,
        refreshRepos,
        getZone: () => currentZoneId,
        getProject: () => currentProjectSlug
    };
}
