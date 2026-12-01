/* ============================================================
   LIMITLESS COAST — application shell
   Theme, clocks, HUD, station travel and toast notifications.
   ============================================================ */

import { initIsland, STATIONS } from './island.js';
import { initPanels } from './panels.js';
import { profile } from './data.js';

const $ = (selector, context = document) => context.querySelector(selector);
const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));

const themeToggle = $('#themeToggle');
const themeLabel = $('[data-theme-label]');
const themeMeta = $('meta[name="theme-color"]');
const arrivalToast = $('#arrivalToast');
const toast = $('#toast');
const toastText = $('#toastText');
const coordsReadout = $('#coordsReadout');
const dashReadout = $('#dashReadout');
const syncBadge = $('#syncBadge');
const menuToggle = $('#menuToggle');
const mobileNav = $('#mobileNav');

let panels;

/* ------------------------------------------------------------
   Theme — two authored lighting states, persisted locally
   ------------------------------------------------------------ */

function applyTheme(theme, persist = true) {
    const next = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    if (themeToggle) {
        themeToggle.setAttribute('aria-pressed', String(next === 'light'));
        themeToggle.setAttribute('aria-label', next === 'light' ? 'Switch to moonlit dark mode' : 'Switch to sunlit light mode');
    }
    if (themeLabel) themeLabel.textContent = next === 'light' ? 'Sun' : 'Night';
    if (themeMeta) themeMeta.setAttribute('content', next === 'light' ? '#f2ecdd' : '#06131a');
    if (persist) {
        try { localStorage.setItem('lc-theme', next); } catch (error) { /* storage blocked */ }
    }
    if (window.islandController) window.islandController.setTheme(next);
}

applyTheme(document.documentElement.getAttribute('data-theme') || 'dark', false);

if (themeToggle) {
    themeToggle.addEventListener('click', () => {
        const next = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
        applyTheme(next);
        showToast(next === 'light' ? 'Sunlit coast activated.' : 'Moonlit coast activated.');
    });
}

/* ------------------------------------------------------------
   Toast helpers
   ------------------------------------------------------------ */

let toastTimer = 0;
function showToast(message) {
    if (!toast || !toastText) return;
    toastText.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 3200);
}

let arrivalTimer = 0;
function showArrival(name) {
    if (!arrivalToast) return;
    arrivalToast.textContent = 'Arrived · ' + name;
    arrivalToast.classList.add('is-visible');
    window.clearTimeout(arrivalTimer);
    arrivalTimer = window.setTimeout(() => arrivalToast.classList.remove('is-visible'), 2400);
}

window.addEventListener('coast:toast', (event) => showToast(event.detail || 'Copied.'));

/* ------------------------------------------------------------
   World + panels
   ------------------------------------------------------------ */

const island = initIsland({
    onArrive: (id) => {
        const station = STATIONS[id];
        if (!station || !panels) return;
        showArrival(station.name);
        panels.openZone(id);
    }
});
window.islandController = island;
applyTheme(document.documentElement.getAttribute('data-theme') || 'dark', false);

panels = initPanels({
    setInputEnabled: (enabled) => island.setInputEnabled(enabled)
});

$$('[data-travel]').forEach((button) => {
    button.addEventListener('click', () => {
        const id = button.getAttribute('data-travel');
        if (!STATIONS[id]) return;
        island.travelTo(id);
        showArrival('Walking to ' + STATIONS[id].name);
        $$('[data-travel]').forEach((item) => item.classList.toggle('is-active', item === button));
    });
});

/* Pin buttons travel; top-nav buttons open the zone immediately. */
$$('[data-station]').forEach((button) => {
    button.addEventListener('click', () => {
        const id = button.getAttribute('data-station');
        if (!STATIONS[id]) return;
        island.travelTo(id);
        showArrival('Walking to ' + STATIONS[id].name);
    });
});

/* ------------------------------------------------------------
   HUD, clocks, menu
   ------------------------------------------------------------ */

function tickClock() {
    const value = new Intl.DateTimeFormat('en-GB', {
        timeZone: profile.timezone, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
    }).format(new Date());
    $$('[data-clock]').forEach((element) => { element.textContent = value; });
}
tickClock();
window.setInterval(tickClock, 1000);

const year = $('#year');
if (year) year.textContent = String(new Date().getFullYear());

window.setInterval(() => {
    const state = island.getState();
    if (coordsReadout) coordsReadout.textContent = 'X ' + state.x + ' · Y ' + state.y;
    if (dashReadout) {
        dashReadout.textContent = state.dashReady ? 'DASH READY' : 'DASH ' + state.dashCooldown.toFixed(1) + 's';
        dashReadout.classList.toggle('is-cooling', !state.dashReady);
    }
}, 120);

window.addEventListener('coast:sync', (event) => {
    const detail = event.detail || {};
    const count = detail.count || 0;
    if (syncBadge) syncBadge.textContent = 'REPOS · ' + count + ' · ' + String(detail.source || 'offline').toUpperCase();
    $$('[data-repo-count]').forEach((element) => { element.textContent = String(count); });
});

if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => {
        const open = mobileNav.hidden;
        mobileNav.hidden = !open;
        menuToggle.setAttribute('aria-expanded', String(open));
    });
    mobileNav.addEventListener('click', (event) => {
        if (event.target.closest('button')) {
            mobileNav.hidden = true;
            menuToggle.setAttribute('aria-expanded', 'false');
        }
    });
}

/* Keep the near-station pin visually linked to the character. */
window.setInterval(() => {
    const near = island.getState().near;
    $$('[data-station]').forEach((pin) => pin.classList.toggle('is-near', pin.getAttribute('data-station') === near));
}, 300);
