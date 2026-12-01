/* ============================================================
   GitHub integration for the Cursed Forge
   - pulls every public repository from the profile
   - caches for 15 minutes to stay kind to the anonymous API limit
   - falls back to the curated index when the network says no
   ============================================================ */

import { projects as curatedProjects, createProjectFromRepo } from './data.js';

const API_URL = 'https://api.github.com/users/yassen2005/repos?per_page=100&type=owner&sort=updated';
const CACHE_KEY = 'limitless-coast-github-v1';
const CACHE_TTL = 15 * 60 * 1000;

function readCache() {
    try {
        const raw = window.sessionStorage.getItem(CACHE_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (!parsed || !Array.isArray(parsed.repos)) return null;
        return parsed;
    } catch (error) {
        return null;
    }
}

function writeCache(repos) {
    try {
        window.sessionStorage.setItem(CACHE_KEY, JSON.stringify({ syncedAt: Date.now(), repos }));
    } catch (error) {
        /* private mode or storage full — the live response still works */
    }
}

/**
 * Fetch the public repository index.
 * @param {{ force?: boolean }} options
 * @returns {Promise<{ repos: Array, source: 'live'|'cache'|'offline', syncedAt: number|null, error?: string }>}
 */
export async function loadRepos({ force = false } = {}) {
    const cached = readCache();

    if (cached && !force && Date.now() - cached.syncedAt < CACHE_TTL) {
        return { repos: cached.repos, source: 'cache', syncedAt: cached.syncedAt };
    }

    try {
        const response = await fetch(API_URL, {
            headers: { Accept: 'application/vnd.github+json' },
            cache: 'no-store'
        });

        if (!response.ok) {
            throw new Error('GitHub API responded with ' + response.status);
        }

        const data = await response.json();
        if (!Array.isArray(data)) {
            throw new Error('Unexpected GitHub API payload');
        }

        writeCache(data);
        return { repos: data, source: 'live', syncedAt: Date.now() };
    } catch (error) {
        if (cached) {
            return {
                repos: cached.repos,
                source: 'cache',
                syncedAt: cached.syncedAt,
                error: error.message
            };
        }
        return {
            repos: [],
            source: 'offline',
            syncedAt: null,
            error: error.message
        };
    }
}

/**
 * Combine the live repository facts with curated project identities.
 * Unknown repositories are generated automatically so nothing is hidden.
 */
export function mergeAtlas(repos) {
    if (!Array.isArray(repos) || repos.length === 0) {
        return curatedProjects.map((project) => ({ ...project, repoData: null }));
    }

    const byName = new Map(
        repos.map((repo) => [String(repo.name || '').toLowerCase(), repo])
    );
    const merged = [];

    curatedProjects.forEach((project) => {
        const key = project.repo.toLowerCase();
        const repoData = byName.get(key);
        if (!repoData) return;
        byName.delete(key);
        merged.push({ ...project, repoData });
    });

    let index = 0;
    byName.forEach((repoData) => {
        merged.push({ ...createProjectFromRepo(repoData, index), repoData });
        index += 1;
    });

    return merged;
}

/** Small helpers that keep UI code readable. */
export function repoLanguage(project) {
    return (project.repoData && project.repoData.language) || project.stack[0] || '—';
}

export function repoUpdated(project) {
    return (project.repoData && project.repoData.updated_at) || '';
}

export function repoUrl(project) {
    return (project.repoData && project.repoData.html_url) ||
        'https://github.com/yassen2005/' + encodeURIComponent(project.repo);
}

export function repoStars(project) {
    return Number(project.repoData && project.repoData.stargazers_count) || 0;
}

export function repoHomepage(project) {
    const homepage = (project.repoData && project.repoData.homepage) || '';
    if (/^https?:\/\//i.test(homepage)) return homepage;
    return '';
}
