/* ============================================================
   THE ATLAS
   Renders every public repository as a node, filters the index,
   and opens each project as a hash-routed dossier.
   ============================================================ */

import { categories, statuses, profile } from './data.js';
import {
    loadRepos,
    mergeAtlas,
    repoLanguage,
    repoUpdated,
    repoStars,
    repoUrl,
    repoHomepage
} from './github.js';
import { emblem } from './emblems.js';
import { mountTicTacToe } from './lab.js';

const FILTER_ORDER = ['all', 'web', 'ai', 'systems', 'lab', 'archive'];
const BASE_TITLE = document.title;

let allProjects = mergeAtlas([]);
let activeFilter = 'all';
let currentSlug = null;
let lastTrigger = null;
let source = 'curated';
let syncedAt = null;
let syncing = false;

let listEl = null;
let filtersEl = null;
let mapEl = null;
let visibleEl = null;
let syncTextEl = null;
let syncTimeEl = null;
let refreshEl = null;
let dossierEl = null;
let dossierBodyEl = null;

const escapeHTML = (value) => String(value == null ? '' : value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));

const safeHref = (value, fallback = '#') => {
    try {
        const url = new URL(value, window.location.href);
        if (url.protocol === 'http:' || url.protocol === 'https:') return url.href;
    } catch (error) {
        /* not a URL */
    }
    return fallback;
};

const projectIndex = (project) => allProjects.findIndex((item) => item.slug === project.slug);

function formatDate(value) {
    if (!value) return '—';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '—';
    return new Intl.DateTimeFormat('en-GB', {
        day: '2-digit', month: 'short', year: 'numeric'
    }).format(date);
}

function formatTime(value) {
    if (!value) return '';
    return new Intl.DateTimeFormat('en-GB', {
        hour: '2-digit', minute: '2-digit', hour12: false
    }).format(new Date(value));
}

function statusPill(project) {
    const meta = statuses[project.status] || statuses.repo;
    return '<span class="status-pill status-' + escapeHTML(project.status) + '">' +
        '<i aria-hidden="true"></i>' + escapeHTML(meta.label) + '</span>';
}

/* ============================================================
   FILTERS
   ============================================================ */

function counts() {
    const result = { all: allProjects.length };
    FILTER_ORDER.slice(1).forEach((id) => {
        result[id] = allProjects.filter((project) => project.category === id).length;
    });
    return result;
}

function renderFilters() {
    if (!filtersEl) return;
    const values = counts();

    filtersEl.innerHTML = FILTER_ORDER
        .filter((id) => id === 'all' || values[id] > 0)
        .map((id) => {
            const label = id === 'all' ? 'All' : categories[id].label;
            const on = id === activeFilter;
            return '<button class="filter-btn' + (on ? ' is-active' : '') +
                '" type="button" data-filter="' + id + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
                escapeHTML(label) + '<span class="filter-count">' +
                String(values[id]).padStart(2, '0') + '</span></button>';
        }).join('');
}

/* ============================================================
   INDEX ROWS
   ============================================================ */

function matches(project) {
    return activeFilter === 'all' || project.category === activeFilter;
}

function rowMarkup(project) {
    const index = projectIndex(project);
    const primary = repoLanguage(project);
    return '<a class="node-row" href="#/atlas/' + encodeURIComponent(project.slug) + '" ' +
        'data-slug="' + escapeHTML(project.slug) + '" data-reveal-node ' +
        'style="--accent:' + escapeHTML(project.accent) + ';--accent-soft:' + escapeHTML(project.accentSoft) + '" ' +
        'aria-label="Open dossier for ' + escapeHTML(project.title) + '">' +
        '<span class="node-index">' + String(index + 1).padStart(2, '0') + '</span>' +
        '<span class="node-emblem">' + emblem(project.emblem) + '</span>' +
        '<span class="node-main">' +
        '<span class="node-name">' + escapeHTML(project.title) + '</span>' +
        '<span class="node-meta">' + escapeHTML((categories[project.category] || categories.archive).label) +
        ' <i>·</i> ' + escapeHTML(primary) + ' <i>·</i> ' + escapeHTML(project.year) + '</span>' +
        '</span>' +
        '<span class="node-tags">' + project.stack.slice(0, 3).map((tag) =>
            '<span>' + escapeHTML(tag) + '</span>').join('') + '</span>' +
        statusPill(project) +
        '<span class="node-arrow" aria-hidden="true">↗</span>' +
        '</a>';
}

function renderRows(animate = true) {
    if (!listEl) return;
    const visible = allProjects.filter(matches);
    listEl.innerHTML = visible.map(rowMarkup).join('');

    if (visibleEl) {
        visibleEl.textContent = String(visible.length).padStart(2, '0') + ' / ' +
            String(allProjects.length).padStart(2, '0');
    }

    if (!animate) {
        Array.from(listEl.children).forEach((row) => row.classList.add('is-in'));
        return;
    }

    window.requestAnimationFrame(() => {
        Array.from(listEl.children).forEach((row, index) => {
            row.style.setProperty('--row-delay', Math.min(index, 8) * 38 + 'ms');
            row.classList.add('is-in');
        });
    });
}

/* ============================================================
   NEURAL MAP
   ============================================================ */

function nodePositions(count) {
    const cx = 210;
    const cy = 210;
    const innerCount = Math.min(4, count);
    const positions = [];

    for (let i = 0; i < innerCount; i += 1) {
        const angle = (-Math.PI / 2) + (i * Math.PI * 2) / innerCount;
        positions.push({
            x: cx + Math.cos(angle) * 68,
            y: cy + Math.sin(angle) * 68
        });
    }

    const outerCount = count - innerCount;
    for (let i = 0; i < outerCount; i += 1) {
        const angle = (-Math.PI / 2) + (i * Math.PI * 2) / Math.max(outerCount, 1) +
            (outerCount > 6 ? Math.PI / outerCount : 0);
        positions.push({
            x: cx + Math.cos(angle) * 142,
            y: cy + Math.sin(angle) * 142
        });
    }

    return positions;
}

function renderMap() {
    if (!mapEl) return;
    const positions = nodePositions(allProjects.length);

    const nodes = allProjects.map((project, index) => {
        const point = positions[index];
        return '<a class="map-node" href="#/atlas/' + encodeURIComponent(project.slug) + '" ' +
            'data-slug="' + escapeHTML(project.slug) + '" ' +
            'style="color:' + escapeHTML(project.accent) + '" ' +
            'aria-label="Node ' + (index + 1) + ': ' + escapeHTML(project.title) + '">' +
            '<title>' + escapeHTML(project.title) + '</title>' +
            '<line x1="210" y1="210" x2="' + point.x.toFixed(1) + '" y2="' + point.y.toFixed(1) +
            '" class="map-link" />' +
            '<circle class="map-halo" cx="' + point.x.toFixed(1) + '" cy="' + point.y.toFixed(1) + '" r="15" />' +
            '<circle class="map-dot" cx="' + point.x.toFixed(1) + '" cy="' + point.y.toFixed(1) + '" r="9" />' +
            '<text class="map-index" x="' + point.x.toFixed(1) + '" y="' + point.y.toFixed(1) + '">' +
            String(index + 1).padStart(2, '0') + '</text>' +
            '</a>';
    }).join('');

    mapEl.innerHTML =
        '<svg class="map-svg" viewBox="0 0 420 420" role="img" aria-label="Neural map of ' +
        allProjects.length + ' public repositories">' +
        '<defs>' +
        '<radialGradient id="mapCoreGradient" cx="50%" cy="45%" r="55%">' +
        '<stop offset="0%" stop-color="#b99cff" stop-opacity=".55"/>' +
        '<stop offset="70%" stop-color="#7c4dff" stop-opacity=".08"/>' +
        '<stop offset="100%" stop-color="#7c4dff" stop-opacity="0"/>' +
        '</radialGradient>' +
        '</defs>' +
        '<circle class="map-orbit" cx="210" cy="210" r="68"/>' +
        '<circle class="map-orbit map-orbit-outer" cx="210" cy="210" r="142"/>' +
        '<circle class="map-core-glow" cx="210" cy="210" r="82" fill="url(#mapCoreGradient)"/>' +
        '<g class="map-core" aria-hidden="true">' +
        '<circle cx="210" cy="210" r="30"/>' +
        '<text x="210" y="207" class="map-core-mark">YS</text>' +
        '<text x="210" y="221" class="map-core-sub">CORE</text>' +
        '</g>' +
        '<g class="map-nodes">' + nodes + '</g>' +
        '</svg>';

    applyMapFilter();
}

function applyMapFilter() {
    if (!mapEl) return;
    const visible = new Set(allProjects.filter(matches).map((project) => project.slug));
    Array.from(mapEl.querySelectorAll('.map-node')).forEach((node) => {
        node.classList.toggle('is-dimmed', !visible.has(node.getAttribute('data-slug')));
    });
}

function setHot(slug) {
    if (!mapEl) return;
    mapEl.classList.toggle('has-hot', Boolean(slug));
    Array.from(mapEl.querySelectorAll('.map-node')).forEach((node) => {
        node.classList.toggle('is-hot', node.getAttribute('data-slug') === slug);
    });
    if (!listEl) return;
    Array.from(listEl.querySelectorAll('.node-row')).forEach((row) => {
        row.classList.toggle('is-hot', row.getAttribute('data-slug') === slug);
    });
}

/* ============================================================
   SYNC STATUS
   ============================================================ */

function setSyncStatus(message, tone) {
    if (!syncTextEl) return;
    syncTextEl.textContent = message;
    syncTextEl.className = 'sync-status' + (tone ? ' is-' + tone : '');
}

function updateSyncUI(result) {
    const count = allProjects.length;
    const languageCount = new Set(
        allProjects.map(repoLanguage).filter((language) => language && language !== '—')
    ).size;
    const years = allProjects
        .map((project) => project.repoData && project.repoData.created_at)
        .filter(Boolean)
        .map((value) => new Date(value).getFullYear());
    const since = years.length ? Math.min.apply(null, years) : 2023;

    const repoCountEl = document.getElementById('statRepos');
    const languageCountEl = document.getElementById('statLanguages');
    const sinceEl = document.getElementById('statSince');
    const heroCountEl = document.getElementById('heroRepoCount');
    const heroSyncEl = document.getElementById('heroSync');
    const mapCountEl = document.getElementById('mapCount');

    if (repoCountEl) repoCountEl.textContent = String(count).padStart(2, '0');
    if (languageCountEl) languageCountEl.textContent = String(languageCount || 4).padStart(2, '0');
    if (sinceEl) sinceEl.textContent = String(since);
    if (heroCountEl) heroCountEl.textContent = String(count).padStart(2, '0');
    if (mapCountEl) mapCountEl.textContent = String(count).padStart(2, '0') + ' NODES';

    if (heroSyncEl) {
        const labels = {
            live: 'github / live',
            cache: 'github / cached',
            offline: 'github / fallback',
            curated: 'curated index'
        };
        heroSyncEl.textContent = labels[result.source] || labels.curated;
        heroSyncEl.className = 'field-sync is-' + (result.source === 'live' ? 'live' :
            result.source === 'offline' ? 'offline' : 'cache');
    }

    if (syncedAt) {
        if (syncTimeEl) syncTimeEl.textContent = 'SYNCED ' + formatTime(syncedAt);
        if (result.source === 'live') {
            setSyncStatus('LIVE INDEX', 'live');
        } else if (result.source === 'cache') {
            setSyncStatus('CACHED INDEX', 'cache');
        } else if (result.source === 'offline') {
            setSyncStatus('CURATED FALLBACK', 'offline');
        }
    } else {
        if (syncTimeEl) syncTimeEl.textContent = 'CURATED CONTEXT';
        setSyncStatus('CURATED INDEX', 'cache');
    }

    if (refreshEl) {
        refreshEl.classList.remove('is-loading');
        refreshEl.disabled = false;
        refreshEl.setAttribute('aria-label', 'Refresh repositories from GitHub');
    }
}

/* ============================================================
   DOSSIER
   ============================================================ */

function metaRow(label, value) {
    return '<div class="meta-row"><span>' + escapeHTML(label) + '</span><b>' +
        escapeHTML(value) + '</b></div>';
}

function demoLink(project) {
    if (project.demo === '#lab') {
        return '<a class="btn btn-ghost dossier-action" href="#ttt-lab">' +
            '<i class="fas fa-gamepad" aria-hidden="true"></i> Play the demo</a>';
    }
    if (project.demo && /^https?:\/\//i.test(project.demo)) {
        return '<a class="btn btn-accent dossier-action" href="' + escapeHTML(safeHref(project.demo)) +
            '" target="_blank" rel="noopener">' +
            '<i class="fas fa-arrow-up-right-from-square" aria-hidden="true"></i> Open live build</a>';
    }
    return '<p class="dossier-no-demo">No live build for this node. The source is the artefact.</p>';
}

function labMarkup() {
    return '<section class="lab-section" id="ttt-lab">' +
        '<div class="lab-intro">' +
        '<span class="mono-label">LIVE SPECIMEN / MINIMAX</span>' +
        '<p>The original is a Tkinter desktop app. This is the same hard-mode minimax opponent, ported to the browser. Try to beat it — you cannot.</p>' +
        '</div>' +
        '<div class="lab-console" data-ttt>' +
        '<div class="lab-console-head">' +
        '<span class="lab-dots" aria-hidden="true"><i></i><i></i><i></i></span>' +
        '<span class="lab-title">xo://minimax</span>' +
        '<div class="lab-modes" data-ttt-modes role="group" aria-label="AI difficulty">' +
        '<button type="button" data-mode="hard" class="is-active">Hard</button>' +
        '<button type="button" data-mode="chill">Chill</button>' +
        '</div>' +
        '</div>' +
        '<div class="lab-console-body">' +
        '<div class="ttt-board" data-ttt-board aria-label="Tic tac toe board"></div>' +
        '<div class="lab-side">' +
        '<p class="lab-status" data-ttt-status aria-live="polite">Your move — you are X.</p>' +
        '<p class="lab-score" data-ttt-score>You <b>0</b> · Draw <b>0</b> · AI <b>0</b></p>' +
        '<button class="lab-reset" type="button" data-ttt-reset>Reset board</button>' +
        '</div>' +
        '</div>' +
        '</div>' +
        '</section>';
}

function renderDossier(project) {
    if (!dossierBodyEl) return;

    const index = projectIndex(project);
    const total = allProjects.length;
    const language = repoLanguage(project);
    const sourceHref = safeHref(repoUrl(project));
    const demo = demoLink(project);
    const updated = repoUpdated(project);
    const created = project.repoData && project.repoData.created_at;
    const stars = repoStars(project);
    const projectCategory = categories[project.category] || categories.archive;

    const previous = allProjects[(index - 1 + total) % total];
    const next = allProjects[(index + 1) % total];

    dossierBodyEl.innerHTML =
        '<div class="dossier-hero" style="--accent:' + escapeHTML(project.accent) +
        ';--accent-soft:' + escapeHTML(project.accentSoft) + '">' +
        '<div class="dossier-topline">' +
        '<span class="mono-label">ATLAS / NODE ' + String(index + 1).padStart(2, '0') + '</span>' +
        '<span class="dossier-sync">' + escapeHTML(sourceLabel()) + '</span>' +
        '</div>' +
        '<div class="dossier-title-row">' +
        '<div class="dossier-emblem" aria-hidden="true">' + emblem(project.emblem) + '</div>' +
        '<div class="dossier-title-wrap">' +
        '<p class="dossier-kicker">' + escapeHTML(projectCategory.label) + ' <span>/</span> ' +
        escapeHTML(project.year) + ' <span>/</span> ' + escapeHTML(language) + '</p>' +
        '<h2 id="dossierTitle">' + escapeHTML(project.title) + '</h2>' +
        '<p class="dossier-tagline">' + escapeHTML(project.tagline) + '</p>' +
        '</div>' +
        statusPill(project) +
        '</div>' +
        '</div>' +

        '<div class="dossier-grid">' +
        '<div class="dossier-main">' +
        '<section class="dossier-section">' +
        '<h3><span>01</span> The brief</h3>' +
        project.story.map((paragraph) => '<p>' + escapeHTML(paragraph) + '</p>').join('') +
        '</section>' +

        '<section class="dossier-section">' +
        '<h3><span>02</span> Signal notes</h3>' +
        '<ol class="signal-notes">' +
        project.highlights.map((point, pointIndex) =>
            '<li><span>' + String(pointIndex + 1).padStart(2, '0') + '</span><p>' +
            escapeHTML(point) + '</p></li>').join('') +
        '</ol>' +
        '</section>' +

        (project.lab === 'ttt' ? labMarkup() : '') +

        '<nav class="dossier-pager" aria-label="Move between projects">' +
        '<a href="#/atlas/' + encodeURIComponent(previous.slug) + '" class="pager-link">' +
        '<span>Previous node</span><b>← ' + escapeHTML(previous.title) + '</b></a>' +
        '<a href="#/atlas/' + encodeURIComponent(next.slug) + '" class="pager-link pager-next">' +
        '<span>Next node</span><b>' + escapeHTML(next.title) + ' →</b></a>' +
        '</nav>' +
        '</div>' +

        '<aside class="dossier-side">' +
        '<div class="dossier-meta">' +
        '<div class="meta-head"><span>NODE READOUT</span><span>#' +
        String(index + 1).padStart(2, '0') + '</span></div>' +
        metaRow('status', (statuses[project.status] || statuses.repo).label) +
        metaRow('category', projectCategory.label) +
        metaRow('language', language) +
        metaRow('repository', project.repo) +
        metaRow('created', formatDate(created)) +
        metaRow('last push', formatDate(updated)) +
        (stars > 0 ? metaRow('stars', String(stars)) : '') +
        metaRow('position', String(index + 1) + ' of ' + total) +
        '</div>' +

        '<div class="dossier-actions">' +
        '<a class="btn btn-accent dossier-action" href="' + escapeHTML(sourceHref) +
        '" target="_blank" rel="noopener">' +
        '<i class="fab fa-github" aria-hidden="true"></i> Source on GitHub</a>' +
        demo +
        '</div>' +

        '<div class="dossier-stack">' +
        '<h4>Stack</h4>' +
        '<div class="chip-row">' + project.stack.map((tag) =>
            '<span class="chip">' + escapeHTML(tag) + '</span>').join('') + '</div>' +
        '</div>' +

        '<p class="dossier-note">' + escapeHTML(project.note) + '</p>' +
        '<p class="dossier-footnote">Metadata pulled from the public GitHub API' +
        (syncedAt ? ' · ' + formatTime(syncedAt) : '') + '.</p>' +
        '</aside>' +
        '</div>';

    const lab = dossierBodyEl.querySelector('[data-ttt]');
    if (lab) mountTicTacToe(lab);
}

function sourceLabel() {
    if (source === 'live') return 'LIVE GITHUB INDEX';
    if (source === 'cache') return 'CACHED GITHUB INDEX';
    if (source === 'offline') return 'CURATED FALLBACK';
    return 'CURATED INDEX';
}

function openDossier(slug, options = {}) {
    const project = allProjects.find((item) => item.slug === slug);
    if (!project || !dossierEl) return;

    const alreadyOpen = dossierEl.classList.contains('is-open');
    if (!alreadyOpen) {
        lastTrigger = document.activeElement;
    }

    currentSlug = slug;
    renderDossier(project);

    dossierEl.classList.add('is-open');
    dossierEl.setAttribute('aria-hidden', 'false');
    document.documentElement.classList.add('is-locked');
    document.title = project.title + ' — ' + profile.name;

    const panel = dossierEl.querySelector('.dossier-panel');
    if (panel) {
        panel.scrollTop = 0;
        window.setTimeout(() => panel.focus({ preventScroll: true }), 40);
    }

    if (alreadyOpen) {
        const close = dossierEl.querySelector('.dossier-close');
        if (close) window.setTimeout(() => close.focus({ preventScroll: true }), 40);
    }
}

function closeDossier(options = {}) {
    if (!dossierEl || !dossierEl.classList.contains('is-open')) return;

    const slug = currentSlug;
    dossierEl.classList.remove('is-open');
    dossierEl.setAttribute('aria-hidden', 'true');
    document.documentElement.classList.remove('is-locked');
    document.title = BASE_TITLE;
    currentSlug = null;

    if (!options.fromRoute) {
        try {
            window.history.replaceState(null, '', '#atlas');
        } catch (error) {
            window.location.hash = '#atlas';
        }
        const atlasSection = document.getElementById('atlas');
        if (atlasSection) {
            atlasSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }

    const target = lastTrigger && lastTrigger.isConnected ? lastTrigger :
        document.querySelector('.node-row[data-slug="' + slug + '"]');
    lastTrigger = null;
    if (target && typeof target.focus === 'function') {
        window.setTimeout(() => target.focus({ preventScroll: true }), 60);
    }
}

function route() {
    const match = window.location.hash.match(/^#\/atlas\/([a-z0-9-]+)$/i);
    if (match) {
        openDossier(match[1].toLowerCase(), { fromRoute: true });
    } else {
        closeDossier({ fromRoute: true });
    }
}

/* ============================================================
   PUBLIC API
   ============================================================ */

export function getProjects() {
    return allProjects.slice();
}

export function openProject(slug) {
    if (!slug) return;
    const next = '#/atlas/' + slug;
    if (window.location.hash === next) openDossier(slug, { fromRoute: false });
    else window.location.hash = next;
}

/* ============================================================
   SYNC + BOOT
   ============================================================ */

async function sync(force = false) {
    if (syncing) return;
    syncing = true;

    if (refreshEl) {
        refreshEl.disabled = true;
        refreshEl.classList.add('is-loading');
    }
    if (source === 'curated') setSyncStatus('CONNECTING…', 'cache');

    const result = await loadRepos({ force });
    allProjects = mergeAtlas(result.repos);
    source = result.source;
    syncedAt = result.syncedAt;
    syncing = false;

    renderFilters();
    renderRows();
    renderMap();
    updateSyncUI(result);

    if (currentSlug) {
        const project = allProjects.find((item) => item.slug === currentSlug);
        if (project) renderDossier(project);
        else closeDossier({ fromRoute: true });
    }

    window.dispatchEvent(new CustomEvent('atlas:update', {
        detail: {
            projects: allProjects,
            source: result.source,
            syncedAt: result.syncedAt,
            error: result.error || null
        }
    }));

    if (force) {
        const message = result.source === 'live'
            ? 'Atlas re-synced from GitHub — ' + allProjects.length + ' nodes.'
            : result.source === 'cache'
                ? 'GitHub said slow down; using the cached index.'
                : 'GitHub unreachable; showing the curated index.';
        window.dispatchEvent(new CustomEvent('atlas:notice', {
            detail: { message, icon: result.source === 'live' ? 'fa-satellite-dish' : 'fa-triangle-exclamation' }
        }));
    }
}

export function initAtlas() {
    listEl = document.getElementById('atlasList');
    filtersEl = document.getElementById('atlasFilters');
    mapEl = document.getElementById('atlasMap');
    visibleEl = document.getElementById('atlasVisibleCount');
    syncTextEl = document.getElementById('atlasSyncText');
    syncTimeEl = document.getElementById('atlasSyncTime');
    refreshEl = document.getElementById('atlasRefresh');
    dossierEl = document.getElementById('dossier');
    dossierBodyEl = document.getElementById('dossierBody');

    if (!listEl || !filtersEl) return;

    renderFilters();
    renderRows(false);
    renderMap();
    updateSyncUI({ source: 'curated' });

    filtersEl.addEventListener('click', (event) => {
        const button = event.target.closest('[data-filter]');
        if (!button) return;
        const next = button.getAttribute('data-filter');
        if (!next || next === activeFilter) return;
        activeFilter = next;

        Array.from(filtersEl.querySelectorAll('[data-filter]')).forEach((item) => {
            const on = item === button;
            item.classList.toggle('is-active', on);
            item.setAttribute('aria-pressed', on ? 'true' : 'false');
        });

        renderRows();
        applyMapFilter();
        setHot(null);
    });

    if (mapEl) {
        mapEl.addEventListener('mouseover', (event) => {
            const node = event.target.closest('.map-node');
            if (node) setHot(node.getAttribute('data-slug'));
        });
        mapEl.addEventListener('mouseleave', () => setHot(null));
        mapEl.addEventListener('focusin', (event) => {
            const node = event.target.closest('.map-node');
            if (node) setHot(node.getAttribute('data-slug'));
        });
        mapEl.addEventListener('focusout', () => setHot(null));
    }

    if (listEl) {
        listEl.addEventListener('mouseover', (event) => {
            const row = event.target.closest('.node-row');
            if (row) setHot(row.getAttribute('data-slug'));
        });
        listEl.addEventListener('mouseleave', () => setHot(null));
        listEl.addEventListener('focusin', (event) => {
            const row = event.target.closest('.node-row');
            if (row) setHot(row.getAttribute('data-slug'));
        });
        listEl.addEventListener('focusout', () => setHot(null));
    }

    if (refreshEl) {
        refreshEl.addEventListener('click', () => sync(true));
    }

    if (dossierEl) {
        dossierEl.addEventListener('click', (event) => {
            if (event.target.closest('[data-close-dossier]')) {
                event.preventDefault();
                closeDossier();
                return;
            }

            const internal = event.target.closest('a[href^="#"]');
            if (internal) {
                const href = internal.getAttribute('href');
                if (href === '#ttt-lab') {
                    event.preventDefault();
                    event.stopPropagation();
                    const lab = document.getElementById('ttt-lab');
                    if (lab) lab.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            }
        });

        dossierEl.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') {
                event.preventDefault();
                closeDossier();
                return;
            }

            if (event.key !== 'Tab') return;
            const focusables = Array.from(dossierEl.querySelectorAll(
                'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
            )).filter((element) => element.offsetParent !== null);
            if (!focusables.length) return;

            const first = focusables[0];
            const last = focusables[focusables.length - 1];
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        });
    }

    window.addEventListener('hashchange', route);

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && dossierEl.classList.contains('is-open')) {
            closeDossier();
        }
    });

    route();

    sync(false);
}
