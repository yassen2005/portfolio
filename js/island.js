/* ============================================================
   LIMITLESS COAST — the island engine
   Hand-drawn canvas world, Gojo Satoru movement, clicks, keys
   and a teleport dash. Two fully separate lighting palettes.
   ============================================================ */

const W = 1200;
const H = 680;
const TAU = Math.PI * 2;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ------------------------------------------------------------
   Palettes. These are real art-direction changes, not inversion.
   ------------------------------------------------------------ */

const PALETTES = {
    dark: {
        skyTop: '#030b13', skyBottom: '#123342', seaTop: '#0b3442', seaBottom: '#04161e',
        horizon: '#1b4a55', star: '#d8f4ee', cloud: '#1d4a58', glow: '#7fe0d2',
        sun: '#cfe9ee', moon: '#d9ece5', aurora: '#4bb9ad',
        wave: '#5fa8ad', foam: '#a9ddd8',
        sandA: '#d6b781', sandB: '#a28155', sandShade: '#704f37',
        grassA: '#20584b', grassB: '#12382f', contour: '#5aa592',
        pathBase: '#b19a72', pathLine: '#e7d2a4', stone: '#9ab0a8', stoneDark: '#46605d',
        wall: '#243d48', wallLight: '#34535d', roof: '#132a33', wood: '#8a6647',
        window: '#ffc874', windowDim: '#a97c42', accent: '#83e5d4',
        hair: '#eef8f6', hairShade: '#a9c6c4', coat: '#10212c', coatLight: '#1c3642',
        trim: '#6fd5c6', skin: '#e8c8a8', glass: '#0a141d', glint: '#9be9e0',
        particle: '#ffe0a3', shadow: '#020a0e', highlight: '#ffd08a'
    },
    light: {
        skyTop: '#7cc7dd', skyBottom: '#f8dfb2', seaTop: '#54adb9', seaBottom: '#1d7489',
        horizon: '#c9e6db', star: '#ffffff', cloud: '#fffaf0', glow: '#ffd89a',
        sun: '#fff3c9', moon: '#fff3c9', aurora: '#ffffff',
        wave: '#dcf5ed', foam: '#fffdf0',
        sandA: '#f2d9a6', sandB: '#d6ae73', sandShade: '#a58357',
        grassA: '#70ad6d', grassB: '#3f824f', contour: '#a9d29f',
        pathBase: '#e4cda2', pathLine: '#fff6df', stone: '#d9d2be', stoneDark: '#8d9b8b',
        wall: '#f1e6cf', wallLight: '#fff8e9', roof: '#b86c4a', wood: '#a16c43',
        window: '#fff0b8', windowDim: '#cba05e', accent: '#0d7d76',
        hair: '#ffffff', hairShade: '#d6e8e6', coat: '#142b35', coatLight: '#244653',
        trim: '#83d7c9', skin: '#f0cfae', glass: '#16242c', glint: '#d7fbf4',
        particle: '#fff4c4', shadow: '#2f4b45', highlight: '#c1682d'
    }
};

const hexToRgb = (hex) => {
    const value = hex.replace('#', '');
    return {
        r: parseInt(value.slice(0, 2), 16),
        g: parseInt(value.slice(2, 4), 16),
        b: parseInt(value.slice(4, 6), 16)
    };
};

const rgbToHex = (c) => '#' + [c.r, c.g, c.b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
const current = {};
Object.keys(PALETTES.dark).forEach((key) => { current[key] = hexToRgb(PALETTES.dark[key]); });
let targetPalette = PALETTES.dark;

function lerpPalette(dt) {
    const amount = Math.min(1, dt * 3.4);
    Object.keys(current).forEach((key) => {
        const to = hexToRgb(targetPalette[key]);
        const from = current[key];
        from.r += (to.r - from.r) * amount;
        from.g += (to.g - from.g) * amount;
        from.b += (to.b - from.b) * amount;
    });
}

function col(key, alpha = 1) {
    const c = current[key] || { r: 255, g: 255, b: 255 };
    return 'rgba(' + Math.round(c.r) + ',' + Math.round(c.g) + ',' + Math.round(c.b) + ',' + alpha + ')';
}

/* ------------------------------------------------------------
   Geometry helpers and world layout
   ------------------------------------------------------------ */

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

const STATIONS = {
    lookout: { id: 'lookout', name: 'Limitless Lookout', x: 300, y: 250, number: '01' },
    forge: { id: 'forge', name: 'Cursed Forge', x: 850, y: 245, number: '02' },
    archive: { id: 'archive', name: 'Six Eyes Archive', x: 390, y: 470, number: '03' },
    gate: { id: 'gate', name: 'Domain Gate', x: 875, y: 475, number: '04' }
};

const OUTER = [
    [92, 306], [118, 240], [186, 190], [272, 162], [370, 145], [486, 130], [596, 124],
    [704, 137], [812, 158], [912, 192], [995, 240], [1046, 302], [1062, 372],
    [1026, 444], [958, 502], [866, 548], [756, 574], [638, 586], [516, 580],
    [398, 558], [292, 522], [202, 468], [136, 404], [98, 350]
];
const CX = 580;
const CY = 355;
const INNER = OUTER.map(([x, y]) => [CX + (x - CX) * .925, CY + (y - CY) * .925]);

function pointInPoly(x, y, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const xi = poly[i][0], yi = poly[i][1];
        const xj = poly[j][0], yj = poly[j][1];
        const intersects = ((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi);
        if (intersects) inside = !inside;
    }
    return inside;
}

function closestOnSegment(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const lengthSq = dx * dx + dy * dy || 1;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / lengthSq, 0, 1);
    return { x: ax + dx * t, y: ay + dy * t };
}

function clampToIsland(x, y) {
    if (pointInPoly(x, y, INNER)) return { x, y };
    let best = { x: CX, y: CY };
    let bestDistance = Infinity;
    for (let i = 0; i < INNER.length; i += 1) {
        const a = INNER[i];
        const b = INNER[(i + 1) % INNER.length];
        const candidate = closestOnSegment(x, y, a[0], a[1], b[0], b[1]);
        const d = Math.hypot(x - candidate.x, y - candidate.y);
        if (d < bestDistance) { bestDistance = d; best = candidate; }
    }
    return { x: best.x, y: best.y };
}

function segmentDistance(px, py, ax, ay, bx, by) {
    const p = closestOnSegment(px, py, ax, ay, bx, by);
    return Math.hypot(px - p.x, py - p.y);
}

/* Walking network — BFS keeps travel smooth and readable. */
const NODES = {
    lookout: { x: 300, y: 250 },
    cross: { x: 600, y: 300 },
    forge: { x: 850, y: 245 },
    forgeDown: { x: 885, y: 355 },
    gate: { x: 875, y: 475 },
    lowerCross: { x: 620, y: 495 },
    archive: { x: 390, y: 470 },
    westTrail: { x: 285, y: 390 },
    middle: { x: 600, y: 400 }
};
const EDGES = [
    ['lookout', 'cross'], ['cross', 'forge'], ['forge', 'forgeDown'],
    ['forgeDown', 'gate'], ['gate', 'lowerCross'], ['lowerCross', 'archive'],
    ['archive', 'westTrail'], ['westTrail', 'lookout'], ['cross', 'middle'], ['middle', 'lowerCross']
];
const ADJ = {};
Object.keys(NODES).forEach((key) => { ADJ[key] = []; });
EDGES.forEach(([a, b]) => { ADJ[a].push(b); ADJ[b].push(a); });

function nearestNode(point) {
    let best = null;
    let bestDistance = Infinity;
    Object.keys(NODES).forEach((key) => {
        const d = dist(point, NODES[key]);
        if (d < bestDistance) { bestDistance = d; best = key; }
    });
    return best;
}

function nodePath(from, to) {
    if (!NODES[from] || !NODES[to]) return [];
    const queue = [from];
    const previous = { [from]: null };
    while (queue.length) {
        const node = queue.shift();
        if (node === to) break;
        ADJ[node].forEach((next) => {
            if (previous[next] !== undefined) return;
            previous[next] = node;
            queue.push(next);
        });
    }
    if (previous[to] === undefined) return [];
    const path = [];
    let cursor = to;
    while (cursor) { path.unshift(cursor); cursor = previous[cursor]; }
    return path;
}

/* Deterministic scenery so the island is stable between renders. */
let seed = 20261201;
function rnd() {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
}

const TREES = [
    { x: 232, y: 320, s: 1.05, type: 'pine' }, { x: 258, y: 438, s: .88, type: 'palm' },
    { x: 455, y: 215, s: .92, type: 'pine' }, { x: 520, y: 320, s: .72, type: 'pine' },
    { x: 700, y: 198, s: .95, type: 'palm' }, { x: 762, y: 335, s: .8, type: 'pine' },
    { x: 700, y: 530, s: 1, type: 'palm' }, { x: 535, y: 545, s: .86, type: 'pine' },
    { x: 445, y: 385, s: .68, type: 'palm' }, { x: 960, y: 330, s: 1.1, type: 'pine' },
    { x: 925, y: 405, s: .82, type: 'palm' }, { x: 330, y: 545, s: .78, type: 'pine' }
];
const ROCKS = [
    { x: 205, y: 370, s: 1 }, { x: 410, y: 305, s: .7 }, { x: 730, y: 285, s: .9 },
    { x: 800, y: 520, s: 1.1 }, { x: 570, y: 220, s: .65 }, { x: 320, y: 515, s: .8 }
];
const TUFTS = [];
for (let i = 0; i < 190; i += 1) {
    const x = 130 + rnd() * 940;
    const y = 155 + rnd() * 410;
    if (!pointInPoly(x, y, INNER)) continue;
    if (Object.values(STATIONS).some((s) => dist({ x, y }, s) < 86)) continue;
    if (EDGES.some(([a, b]) => segmentDistance(x, y, NODES[a].x, NODES[a].y, NODES[b].x, NODES[b].y) < 24)) continue;
    TUFTS.push({ x, y, s: .6 + rnd() * .8, hue: rnd() });
}
const PARTICLES = [];
for (let i = 0; i < 34; i += 1) {
    PARTICLES.push({ x: 120 + rnd() * 960, y: 170 + rnd() * 415, phase: rnd() * TAU, speed: .25 + rnd() * .5, s: .7 + rnd() * 1.2 });
}
const STARS = [];
for (let i = 0; i < 76; i += 1) {
    STARS.push({ x: rnd() * W, y: rnd() * 175, s: .4 + rnd() * 1.3, phase: rnd() * TAU });
}
const CLOUDS = [
    { x: 120, y: 72, s: 1.1, speed: 3.5 }, { x: 520, y: 46, s: .8, speed: 2.2 },
    { x: 830, y: 92, s: 1.25, speed: 4.2 }, { x: 1120, y: 38, s: .7, speed: 2.8 }
];

/* ------------------------------------------------------------
   Drawing helpers
   ------------------------------------------------------------ */

function roundRect(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
}

function polygon(ctx, points, offsetX = 0, offsetY = 0) {
    ctx.beginPath();
    points.forEach(([x, y], index) => {
        if (index === 0) ctx.moveTo(x + offsetX, y + offsetY);
        else ctx.lineTo(x + offsetX, y + offsetY);
    });
    ctx.closePath();
}

function scaledPolygon(points, factor) {
    return points.map(([x, y]) => [CX + (x - CX) * factor, CY + (y - CY) * factor]);
}

function drawSky(ctx, t) {
    const g = ctx.createLinearGradient(0, 0, 0, 205);
    g.addColorStop(0, col('skyTop'));
    g.addColorStop(1, col('skyBottom'));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, 210);

    const darkness = current.skyTop.r < 60;
    if (darkness) {
        STARS.forEach((star) => {
            const alpha = .3 + Math.sin(t * 1.4 + star.phase) * .22;
            ctx.fillStyle = col('star', clamp(alpha, .06, .65));
            ctx.beginPath();
            ctx.arc(star.x, star.y, star.s, 0, TAU);
            ctx.fill();
        });
        for (let band = 0; band < 3; band += 1) {
            ctx.beginPath();
            for (let x = 0; x <= W; x += 24) {
                const y = 48 + band * 26 + Math.sin(x * .007 + t * .4 + band) * 14;
                if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
            }
            ctx.strokeStyle = col('aurora', .07);
            ctx.lineWidth = 16;
            ctx.stroke();
        }
    }

    const orbX = 1025;
    const orbY = 96;
    ctx.save();
    ctx.shadowBlur = darkness ? 40 : 60;
    ctx.shadowColor = col(darkness ? 'moon' : 'sun', darkness ? .5 : .8);
    ctx.fillStyle = col(darkness ? 'moon' : 'sun', .95);
    ctx.beginPath();
    ctx.arc(orbX, orbY, darkness ? 30 : 38, 0, TAU);
    ctx.fill();
    ctx.restore();
    if (darkness) {
        ctx.fillStyle = col('skyTop', .92);
        ctx.beginPath();
        ctx.arc(orbX + 13, orbY - 9, 27, 0, TAU);
        ctx.fill();
    } else {
        ctx.save();
        ctx.translate(orbX, orbY);
        ctx.rotate(t * .08);
        ctx.strokeStyle = col('sun', .42);
        ctx.lineWidth = 2;
        for (let i = 0; i < 12; i += 1) {
            const angle = i * TAU / 12;
            ctx.beginPath();
            ctx.moveTo(Math.cos(angle) * 48, Math.sin(angle) * 48);
            ctx.lineTo(Math.cos(angle) * 62, Math.sin(angle) * 62);
            ctx.stroke();
        }
        ctx.restore();
    }

    CLOUDS.forEach((cloud) => {
        const x = ((cloud.x + t * cloud.speed) % (W + 260)) - 130;
        ctx.fillStyle = col('cloud', darkness ? .3 : .58);
        ctx.beginPath();
        ctx.ellipse(x, cloud.y, 52 * cloud.s, 13 * cloud.s, 0, 0, TAU);
        ctx.ellipse(x - 28 * cloud.s, cloud.y + 4, 30 * cloud.s, 10 * cloud.s, 0, 0, TAU);
        ctx.ellipse(x + 32 * cloud.s, cloud.y + 3, 36 * cloud.s, 11 * cloud.s, 0, 0, TAU);
        ctx.fill();
    });

    ctx.fillStyle = col('horizon', .7);
    ctx.fillRect(0, 192, W, 12);
}

function drawOcean(ctx, t) {
    const g = ctx.createLinearGradient(0, 190, 0, H);
    g.addColorStop(0, col('seaTop'));
    g.addColorStop(1, col('seaBottom'));
    ctx.fillStyle = g;
    ctx.fillRect(0, 190, W, H - 190);

    ctx.lineWidth = 1.4;
    for (let row = 0; row < 27; row += 1) {
        const y = 196 + row * 19;
        const alpha = .06 + (row % 4) * .035;
        ctx.strokeStyle = col('wave', alpha);
        ctx.beginPath();
        for (let x = -20; x <= W + 20; x += 28) {
            const waveY = y + Math.sin(x * .014 + t * .75 + row * .8) * (2.5 + row * .09);
            if (x === -20) ctx.moveTo(x, waveY); else ctx.lineTo(x, waveY);
        }
        ctx.stroke();
    }

    for (let i = 0; i < 15; i += 1) {
        const y = 205 + i * 28;
        const width = 86 - i * 3.4;
        ctx.fillStyle = col('sun', .1 - i * .004);
        ctx.beginPath();
        ctx.ellipse(1025 + Math.sin(t * .5 + i) * 16, y, Math.max(width, 8), 2.2, 0, 0, TAU);
        ctx.fill();
    }
}

function drawIsland(ctx, t) {
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    polygon(ctx, OUTER, 14, 20);
    ctx.fillStyle = col('shadow', .42);
    ctx.fill();
    ctx.restore();

    const sandGradient = ctx.createLinearGradient(180, 180, 1040, 560);
    sandGradient.addColorStop(0, col('sandA'));
    sandGradient.addColorStop(1, col('sandB'));
    polygon(ctx, OUTER);
    ctx.fillStyle = sandGradient;
    ctx.fill();

    polygon(ctx, scaledPolygon(OUTER, .975));
    ctx.strokeStyle = col('sandShade', .45);
    ctx.lineWidth = 2;
    ctx.stroke();

    const grassGradient = ctx.createLinearGradient(240, 170, 960, 570);
    grassGradient.addColorStop(0, col('grassA'));
    grassGradient.addColorStop(1, col('grassB'));
    polygon(ctx, INNER);
    ctx.fillStyle = grassGradient;
    ctx.fill();

    ctx.save();
    polygon(ctx, INNER);
    ctx.clip();
    [.9, .78, .64, .48].forEach((factor, index) => {
        polygon(ctx, scaledPolygon(INNER, factor));
        ctx.strokeStyle = col('contour', .09 + index * .015);
        ctx.lineWidth = 1;
        ctx.stroke();
    });
    TUFTS.forEach((tuft) => {
        const sway = Math.sin(t * 1.2 + tuft.x * .03) * 1.2;
        ctx.strokeStyle = col('contour', .16 + tuft.hue * .12);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(tuft.x, tuft.y);
        ctx.lineTo(tuft.x - 2 * tuft.s + sway, tuft.y - 7 * tuft.s);
        ctx.moveTo(tuft.x, tuft.y);
        ctx.lineTo(tuft.x + 2.5 * tuft.s + sway, tuft.y - 5.5 * tuft.s);
        ctx.stroke();
        if (tuft.hue > .86) {
            ctx.fillStyle = col('highlight', .55);
            ctx.beginPath();
            ctx.arc(tuft.x + sway, tuft.y - 7 * tuft.s, 1.6, 0, TAU);
            ctx.fill();
        }
    });
    ctx.restore();

    ctx.setLineDash([12, 10]);
    ctx.lineDashOffset = -t * 6;
    polygon(ctx, OUTER);
    ctx.strokeStyle = col('foam', .75);
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.setLineDash([]);
}

function drawSegments(ctx, t) {
    EDGES.forEach(([a, b], index) => {
        const from = NODES[a];
        const to = NODES[b];
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(to.x, to.y);
        ctx.strokeStyle = col('sandShade', .4);
        ctx.lineWidth = 24;
        ctx.stroke();
        ctx.strokeStyle = col('pathBase', .95);
        ctx.lineWidth = 18;
        ctx.stroke();
        ctx.setLineDash([5, 12]);
        ctx.lineDashOffset = -t * 3 + index;
        ctx.strokeStyle = col('pathLine', .5);
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.setLineDash([]);

        const length = dist(from, to);
        const stones = Math.floor(length / 46);
        for (let i = 1; i < stones; i += 1) {
            const f = i / stones;
            const x = from.x + (to.x - from.x) * f + (i % 2 ? 4 : -4);
            const y = from.y + (to.y - from.y) * f;
            ctx.fillStyle = col('stone', .28);
            ctx.beginPath();
            ctx.ellipse(x, y, 4.5, 2.6, .3, 0, TAU);
            ctx.fill();
        }
    });
}

function drawTree(ctx, tree, t) {
    const sway = Math.sin(t * .8 + tree.x * .02) * 2.2 * tree.s;
    ctx.save();
    ctx.translate(tree.x, tree.y);
    ctx.scale(tree.s, tree.s);
    ctx.fillStyle = col('shadow', .18);
    ctx.beginPath();
    ctx.ellipse(2, 2, 15, 5, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = col('wood', .95);
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(sway * .4, -18, sway, -34);
    ctx.stroke();
    if (tree.type === 'pine') {
        for (let i = 0; i < 3; i += 1) {
            const y = -20 - i * 12;
            const w = 19 - i * 4;
            ctx.beginPath();
            ctx.moveTo(sway + .5, y - 18);
            ctx.lineTo(sway - w, y + 8);
            ctx.lineTo(sway + w, y + 8);
            ctx.closePath();
            ctx.fillStyle = col(i % 2 ? 'grassA' : 'grassB', .98);
            ctx.fill();
        }
    } else {
        ctx.fillStyle = col('grassA', .98);
        for (let i = -2; i <= 2; i += 1) {
            ctx.beginPath();
            ctx.moveTo(sway, -34);
            ctx.quadraticCurveTo(sway + i * 10, -50 - Math.abs(i) * 2, sway + i * 17, -38 + Math.abs(i) * 2);
            ctx.lineWidth = 5;
            ctx.strokeStyle = col('grassA', .95);
            ctx.stroke();
        }
    }
    ctx.restore();
}

function drawScenery(ctx, t) {
    ROCKS.forEach((rock) => {
        ctx.fillStyle = col('shadow', .2);
        ctx.beginPath();
        ctx.ellipse(rock.x + 3, rock.y + 2, 13 * rock.s, 5 * rock.s, 0, 0, TAU);
        ctx.fill();
        ctx.fillStyle = col('stoneDark', .9);
        ctx.beginPath();
        ctx.moveTo(rock.x - 12 * rock.s, rock.y);
        ctx.lineTo(rock.x - 5 * rock.s, rock.y - 13 * rock.s);
        ctx.lineTo(rock.x + 7 * rock.s, rock.y - 10 * rock.s);
        ctx.lineTo(rock.x + 12 * rock.s, rock.y);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = col('stone', .55);
        ctx.beginPath();
        ctx.moveTo(rock.x - 5 * rock.s, rock.y - 13 * rock.s);
        ctx.lineTo(rock.x + 7 * rock.s, rock.y - 10 * rock.s);
        ctx.lineTo(rock.x + 2 * rock.s, rock.y - 4 * rock.s);
        ctx.closePath();
        ctx.fill();
    });

    TREES.forEach((tree) => drawTree(ctx, tree, t));

    /* Small jetties reaching into the sea. */
    [[150, 400, -1], [955, 500, 1]].forEach(([x, y, direction]) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(direction < 0 ? -.28 : .18);
        for (let i = 0; i < 6; i += 1) {
            ctx.fillStyle = i % 2 ? col('wood', .95) : col('wood', .78);
            roundRect(ctx, i * 15, 0, 14, 34, 2);
            ctx.fill();
        }
        ctx.restore();
    });
}

function drawLantern(ctx, x, y, t, offset = 0) {
    const pulse = .55 + Math.sin(t * 2 + offset) * .16;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = col('wood', .95);
    roundRect(ctx, -2, -10, 4, 18, 1);
    ctx.fill();
    ctx.shadowBlur = 16;
    ctx.shadowColor = col('window', pulse);
    ctx.fillStyle = col('wallLight', .95);
    roundRect(ctx, -9, -30, 18, 21, 3);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = col('window', pulse + .3);
    roundRect(ctx, -5, -26, 10, 12, 2);
    ctx.fill();
    ctx.fillStyle = col('roof', .95);
    ctx.beginPath();
    ctx.moveTo(-12, -30);
    ctx.lineTo(0, -38);
    ctx.lineTo(12, -30);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
}

function drawLookout(ctx, station, t, active) {
    const { x, y } = station;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = col('shadow', .25);
    ctx.beginPath();
    ctx.ellipse(0, 4, 48, 13, 0, 0, TAU);
    ctx.fill();

    ctx.fillStyle = col('stoneDark', .95);
    ctx.beginPath();
    ctx.moveTo(-38, 0);
    ctx.lineTo(-28, -52);
    ctx.lineTo(28, -52);
    ctx.lineTo(38, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = col('wall', .98);
    ctx.beginPath();
    ctx.moveTo(-34, -2);
    ctx.lineTo(-24, -50);
    ctx.lineTo(24, -50);
    ctx.lineTo(34, -2);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = col('wallLight', .9);
    ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i += 1) {
        ctx.beginPath();
        ctx.moveTo(i * 12, -46);
        ctx.lineTo(i * 13.5, -6);
        ctx.stroke();
    }

    ctx.fillStyle = col('stone', .95);
    roundRect(ctx, -42, -60, 84, 10, 3);
    ctx.fill();
    ctx.strokeStyle = col('stoneDark', .95);
    ctx.lineWidth = 2;
    for (let i = -36; i <= 36; i += 12) {
        ctx.beginPath();
        ctx.moveTo(i, -60);
        ctx.lineTo(i, -74);
        ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(-42, -74);
    ctx.lineTo(42, -74);
    ctx.stroke();

    /* Telescope on a tripod. */
    ctx.strokeStyle = col('wood', .95);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-4, -58);
    ctx.lineTo(-12, -45);
    ctx.moveTo(-4, -58);
    ctx.lineTo(6, -45);
    ctx.moveTo(-4, -58);
    ctx.lineTo(-2, -43);
    ctx.stroke();
    ctx.save();
    ctx.translate(-2, -62);
    ctx.rotate(-.28);
    ctx.fillStyle = col('coatLight', .98);
    roundRect(ctx, -16, -6, 32, 12, 4);
    ctx.fill();
    ctx.fillStyle = col('trim', .95);
    roundRect(ctx, 12, -7, 6, 14, 2);
    ctx.fill();
    ctx.restore();

    /* Flag. */
    ctx.strokeStyle = col('wood', .95);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(31, -74);
    ctx.lineTo(31, -116);
    ctx.stroke();
    ctx.fillStyle = col('accent', .95);
    ctx.beginPath();
    ctx.moveTo(31, -114);
    for (let i = 0; i <= 5; i += 1) {
        ctx.lineTo(31 + i * 8, -112 + Math.sin(t * 2.4 + i * .8) * 3);
    }
    for (let i = 5; i >= 0; i -= 1) {
        ctx.lineTo(31 + i * 8, -98 + Math.sin(t * 2.4 + i * .8 + .6) * 3);
    }
    ctx.closePath();
    ctx.fill();

    if (active) {
        ctx.strokeStyle = col('highlight', .55 + Math.sin(t * 2) * .15);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, 58, 22, 0, 0, TAU);
        ctx.stroke();
    }
    ctx.restore();
}

function drawForge(ctx, station, t, active) {
    const { x, y } = station;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = col('shadow', .28);
    ctx.beginPath();
    ctx.ellipse(0, 4, 68, 16, 0, 0, TAU);
    ctx.fill();

    ctx.fillStyle = col('stoneDark', .95);
    roundRect(ctx, -62, -12, 124, 14, 3);
    ctx.fill();
    ctx.fillStyle = col('wall', .98);
    roundRect(ctx, -52, -70, 104, 60, 3);
    ctx.fill();
    ctx.fillStyle = col('roof', .98);
    ctx.beginPath();
    ctx.moveTo(-60, -70);
    ctx.lineTo(0, -94);
    ctx.lineTo(60, -70);
    ctx.closePath();
    ctx.fill();

    for (let i = -2; i <= 2; i += 1) {
        ctx.fillStyle = col('wallLight', .95);
        roundRect(ctx, i * 22 - 8, -84 + Math.abs(i) * 5, 16, 10, 2);
        ctx.fill();
    }

    /* Side towers. */
    [-58, 50].forEach((tx, index) => {
        ctx.fillStyle = col('wall', .98);
        roundRect(ctx, tx, -86 - index * 8, 20, 84 + index * 8, 2);
        ctx.fill();
        ctx.fillStyle = col('roof', .98);
        ctx.beginPath();
        ctx.moveTo(tx - 4, -86 - index * 8);
        ctx.lineTo(tx + 10, -104 - index * 8);
        ctx.lineTo(tx + 24, -86 - index * 8);
        ctx.closePath();
        ctx.fill();
    });

    /* Furnace mouth and pulsing glow. */
    const pulse = .6 + Math.sin(t * 3.4) * .22;
    ctx.shadowBlur = 30;
    ctx.shadowColor = col('window', pulse);
    ctx.fillStyle = col('window', .92);
    ctx.beginPath();
    ctx.moveTo(-14, -12);
    ctx.lineTo(-14, -34);
    ctx.quadraticCurveTo(0, -50, 14, -34);
    ctx.lineTo(14, -12);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = col('windowDim', .95);
    roundRect(ctx, -19, -14, 38, 5, 2);
    ctx.fill();

    /* Chimney smoke. */
    ctx.fillStyle = col('cloud', .28);
    for (let i = 0; i < 3; i += 1) {
        const rise = (t * 9 + i * 18) % 56;
        ctx.beginPath();
        ctx.arc(28 + Math.sin(t + i) * 6, -100 - rise, 7 + i * 2, 0, TAU);
        ctx.fill();
    }

    /* Anvil silhouette. */
    ctx.fillStyle = col('coat', .95);
    roundRect(ctx, -88, -14, 24, 7, 2);
    ctx.fill();
    roundRect(ctx, -82, -7, 12, 7, 1);
    ctx.fill();

    if (active) {
        ctx.strokeStyle = col('highlight', .55 + Math.sin(t * 2) * .15);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, 76, 24, 0, 0, TAU);
        ctx.stroke();
    }
    ctx.restore();
}

function drawArchive(ctx, station, t, active) {
    const { x, y } = station;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = col('shadow', .25);
    ctx.beginPath();
    ctx.ellipse(0, 4, 60, 14, 0, 0, TAU);
    ctx.fill();

    for (let i = 0; i < 3; i += 1) {
        ctx.fillStyle = col(i % 2 ? 'stone' : 'stoneDark', .95);
        roundRect(ctx, -44 - i * 3, -i * 4, 88 + i * 6, 5, 1);
        ctx.fill();
    }

    ctx.fillStyle = col('wallLight', .98);
    roundRect(ctx, -46, -68, 92, 58, 3);
    ctx.fill();
    ctx.fillStyle = col('roof', .95);
    ctx.beginPath();
    ctx.arc(0, -66, 48, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = col('trim', .8);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -66, 48, Math.PI, 0);
    ctx.stroke();

    for (let i = -2; i <= 2; i += 1) {
        ctx.fillStyle = col('stone', .95);
        roundRect(ctx, i * 18 - 4, -58, 8, 48, 2);
        ctx.fill();
    }
    ctx.fillStyle = col('wall', .98);
    roundRect(ctx, -14, -54, 28, 44, 2);
    ctx.fill();
    ctx.fillStyle = col('window', .6 + Math.sin(t * 1.8) * .12);
    roundRect(ctx, -9, -48, 18, 32, 2);
    ctx.fill();

    /* Floating open book. */
    ctx.save();
    ctx.translate(0, -104 + Math.sin(t * 1.5) * 3);
    ctx.rotate(Math.sin(t * .9) * .04);
    ctx.shadowBlur = 18;
    ctx.shadowColor = col('highlight', .5);
    ctx.fillStyle = col('wallLight', .98);
    ctx.beginPath();
    ctx.moveTo(-24, 0);
    ctx.quadraticCurveTo(-12, -5, 0, 2);
    ctx.quadraticCurveTo(12, -5, 24, 0);
    ctx.lineTo(24, 12);
    ctx.quadraticCurveTo(12, 7, 0, 14);
    ctx.quadraticCurveTo(-12, 7, -24, 12);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = col('accent', .8);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.lineTo(0, 14);
    ctx.stroke();
    ctx.restore();

    if (active) {
        ctx.strokeStyle = col('highlight', .55 + Math.sin(t * 2) * .15);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, 66, 22, 0, 0, TAU);
        ctx.stroke();
    }
    ctx.restore();
}

function drawGate(ctx, station, t, active) {
    const { x, y } = station;
    ctx.save();
    ctx.translate(x, y);

    /* Bridge planks. */
    for (let i = 0; i < 5; i += 1) {
        ctx.fillStyle = i % 2 ? col('wood', .96) : col('wood', .78);
        roundRect(ctx, -30 + i * 13, 8 + i * 7, 24, 8, 2);
        ctx.fill();
    }

    ctx.fillStyle = col('shadow', .2);
    ctx.beginPath();
    ctx.ellipse(0, 0, 56, 12, 0, 0, TAU);
    ctx.fill();

    ctx.fillStyle = col('wood', .98);
    roundRect(ctx, -44, -78, 12, 80, 2);
    ctx.fill();
    roundRect(ctx, 32, -78, 12, 80, 2);
    ctx.fill();
    ctx.fillStyle = col('roof', .98);
    roundRect(ctx, -58, -84, 116, 11, 3);
    ctx.fill();
    roundRect(ctx, -50, -66, 100, 7, 2);
    ctx.fill();
    ctx.fillStyle = col('wallLight', .9);
    roundRect(ctx, -8, -83, 16, 7, 2);
    ctx.fill();

    ctx.strokeStyle = col('trim', .75);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-38, -62);
    ctx.quadraticCurveTo(0, -44, 38, -62);
    ctx.stroke();
    for (let i = -2; i <= 2; i += 1) {
        const sx = i * 14;
        ctx.strokeStyle = col('wallLight', .85);
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(sx, -58 + Math.abs(i) * 3);
        ctx.lineTo(sx + Math.sin(t * 2 + i) * 2, -42 + Math.abs(i) * 3);
        ctx.stroke();
    }

    drawLantern(ctx, -62, -6, t, 0);
    drawLantern(ctx, 62, -6, t, 1.6);

    if (active) {
        ctx.strokeStyle = col('highlight', .55 + Math.sin(t * 2) * .15);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, 74, 24, 0, 0, TAU);
        ctx.stroke();
    }
    ctx.restore();
}

function drawLandmarks(ctx, t, activeId) {
    const draw = { lookout: drawLookout, forge: drawForge, archive: drawArchive, gate: drawGate };
    Object.values(STATIONS).forEach((station) => {
        draw[station.id](ctx, station, t, station.id === activeId);
    });
}

/* Gojo: white spiked hair, dark glasses, high collar, idle/walk cycle. */
function drawGojo(ctx, x, y, facing, walking, phase, t, alpha = 1) {
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.translate(x, y);
    ctx.scale(facing < 0 ? -1 : 1, 1);

    ctx.fillStyle = col('shadow', .3);
    ctx.beginPath();
    ctx.ellipse(0, 2, 17, 5.5, 0, 0, TAU);
    ctx.fill();

    const bob = walking ? Math.abs(Math.sin(phase)) * 2.4 : Math.sin(t * 2.1) * 1;
    ctx.translate(0, -bob);

    const swing = walking ? Math.sin(phase) * 7 : Math.sin(t * 1.4) * 1;

    /* Legs and shoes. */
    [-1, 1].forEach((side) => {
        const offset = side === -1 ? swing : -swing;
        ctx.fillStyle = col('coat', .98);
        roundRect(ctx, side * 5 - 4 + offset * .4, -22, 8, 23, 3);
        ctx.fill();
        ctx.fillStyle = col('coatLight', .95);
        roundRect(ctx, side * 5 - 5 + offset * .4, -2, 12, 5, 2);
        ctx.fill();
    });

    /* Coat body with high collar. */
    ctx.fillStyle = col('coat', .99);
    ctx.beginPath();
    ctx.moveTo(-13, -50);
    ctx.lineTo(-9, -62);
    ctx.lineTo(9, -62);
    ctx.lineTo(13, -50);
    ctx.lineTo(11, -20);
    ctx.lineTo(-11, -20);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = col('coatLight', .98);
    ctx.beginPath();
    ctx.moveTo(-9, -62);
    ctx.lineTo(0, -52);
    ctx.lineTo(9, -62);
    ctx.lineTo(6, -46);
    ctx.lineTo(-6, -46);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = col('trim', .85);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, -50);
    ctx.lineTo(0, -21);
    ctx.stroke();

    /* Arms. */
    [-1, 1].forEach((side) => {
        const armSwing = side === -1 ? -swing : swing;
        ctx.strokeStyle = col('coat', .99);
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(side * 12, -54);
        ctx.lineTo(side * 15 + armSwing * .45, -35);
        ctx.lineTo(side * 13 + armSwing, -25);
        ctx.stroke();
    });

    /* Head, raised collar, hair and glasses. */
    ctx.fillStyle = col('skin', .98);
    roundRect(ctx, -10, -76, 20, 20, 7);
    ctx.fill();

    ctx.fillStyle = col('coat', .99);
    ctx.beginPath();
    ctx.moveTo(-13, -62);
    ctx.lineTo(-9, -72);
    ctx.lineTo(-5, -60);
    ctx.lineTo(5, -60);
    ctx.lineTo(9, -72);
    ctx.lineTo(13, -62);
    ctx.closePath();
    ctx.fill();

    const hairSway = Math.sin(t * 1.7) * 1.2;
    ctx.fillStyle = col('hair', .99);
    const spikes = [
        [-13, -72], [-18, -83], [-9, -79], [-8, -92], [-2, -82], [4, -94],
        [8, -81], [16, -88], [13, -74], [18, -69], [8, -66], [-8, -66]
    ];
    ctx.beginPath();
    spikes.forEach(([sx, sy], index) => {
        const px = sx + (sx < 0 ? hairSway : -hairSway * .4);
        if (index === 0) ctx.moveTo(px, sy); else ctx.lineTo(px, sy);
    });
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = col('hairShade', .55);
    ctx.beginPath();
    ctx.moveTo(-12, -71);
    ctx.quadraticCurveTo(0, -78, 13, -70);
    ctx.lineTo(11, -66);
    ctx.lineTo(-11, -66);
    ctx.closePath();
    ctx.fill();

    /* Dark glasses band with a Six Eyes glint. */
    ctx.fillStyle = col('glass', .98);
    roundRect(ctx, -13, -75, 26, 9, 3);
    ctx.fill();
    ctx.strokeStyle = col('trim', .8);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-13, -71);
    ctx.lineTo(13, -71);
    ctx.stroke();
    ctx.fillStyle = col('glint', .95);
    ctx.beginPath();
    ctx.ellipse(-5, -72.5, 3.4, 1.3, -.2, 0, TAU);
    ctx.ellipse(6, -72.5, 2.6, 1.1, .2, 0, TAU);
    ctx.fill();

    ctx.restore();
}

function drawParticles(ctx, t) {
    PARTICLES.forEach((particle) => {
        const drift = Math.sin(t * particle.speed + particle.phase);
        const x = particle.x + drift * 12;
        const y = particle.y + Math.cos(t * particle.speed * .7 + particle.phase) * 9;
        const alpha = .22 + Math.sin(t * 1.6 + particle.phase) * .2;
        ctx.fillStyle = col('particle', clamp(alpha, .04, .5));
        ctx.beginPath();
        ctx.arc(x, y, particle.s * 1.5, 0, TAU);
        ctx.fill();
    });
}

/* ------------------------------------------------------------
   Engine state and interaction
   ------------------------------------------------------------ */

export function initIsland({ onArrive } = {}) {
    const canvas = document.getElementById('islandCanvas');
    if (!canvas) return { travelTo() {}, setTheme() {}, setInputEnabled() {}, getState: () => ({}) };
    const ctx = canvas.getContext('2d');

    const player = { x: 330, y: 292, facing: 1, walking: false, phase: 0 };
    let route = [];
    let routeTarget = null;
    const keys = new Set();
    let inputEnabled = true;
    let dashCooldown = 0;
    let afterimages = [];
    let ripples = [];
    let lastArrived = 'lookout';
    let activeStation = 'lookout';
    let frameId = 0;
    let lastTime = performance.now();

    function resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    function travelTo(id) {
        const station = STATIONS[id];
        if (!station) return;
        const start = nearestNode(player);
        const path = nodePath(start, id);
        route = path.map((node) => ({ ...NODES[node] }));
        if (!route.length) route = [{ x: station.x, y: station.y }];
        else route[route.length - 1] = { x: station.x, y: station.y };
        routeTarget = id;
        keys.clear();
        ripples.push({ x: player.x, y: player.y, life: 1 });
    }

    function dash() {
        if (dashCooldown > 0) return;
        let dx = player.facing;
        let dy = 0;
        if (keys.size) {
            dx = (keys.has('ArrowRight') || keys.has('d') ? 1 : 0) - (keys.has('ArrowLeft') || keys.has('a') ? 1 : 0);
            dy = (keys.has('ArrowDown') || keys.has('s') ? 1 : 0) - (keys.has('ArrowUp') || keys.has('w') ? 1 : 0);
        } else if (route.length) {
            dx = route[0].x - player.x;
            dy = route[0].y - player.y;
        }
        const length = Math.hypot(dx, dy) || 1;
        dx /= length;
        dy /= length;

        for (let i = 3; i >= 1; i -= 1) {
            afterimages.push({
                x: player.x - dx * i * 26,
                y: player.y - dy * i * 26,
                facing: dx < 0 ? -1 : 1,
                life: .26 + i * .11
            });
        }
        const destination = clampToIsland(player.x + dx * 135, player.y + dy * 135);
        player.x = destination.x;
        player.y = destination.y;
        route = [];
        routeTarget = null;
        dashCooldown = 2.4;
        ripples.push({ x: player.x, y: player.y, life: 1 });
    }

    function onCanvasPointer(event) {
        if (!inputEnabled) return;
        const rect = canvas.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const x = (event.clientX - rect.left) / rect.width * W;
        const y = (event.clientY - rect.top) / rect.height * H;
        const station = Object.values(STATIONS).find((item) => dist(item, { x, y }) < 74);
        if (station) { travelTo(station.id); return; }
        const point = clampToIsland(x, y);
        route = [point];
        routeTarget = null;
        keys.clear();
    }
    canvas.addEventListener('pointerdown', onCanvasPointer);

    function keyName(event) {
        const key = event.key;
        if (key === ' ' || key === 'Spacebar') return 'space';
        if (key.length === 1) return key.toLowerCase();
        return key;
    }

    function onKeyDown(event) {
        if (!inputEnabled) return;
        const tag = (event.target && event.target.tagName || '').toLowerCase();
        if (tag === 'input' || tag === 'textarea' || event.metaKey || event.ctrlKey || event.altKey) return;
        const key = keyName(event);
        if (['w', 'a', 's', 'd', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'space'].includes(key)) {
            event.preventDefault();
        }
        if (key === 'space') { if (!event.repeat) dash(); return; }
        if (['w', 'a', 's', 'd', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(key)) {
            keys.add(key);
            route = [];
            routeTarget = null;
        }
    }
    function onKeyUp(event) { keys.delete(keyName(event)); }
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', () => keys.clear());

    function update(dt) {
        if (dashCooldown > 0) dashCooldown = Math.max(0, dashCooldown - dt);
        afterimages = afterimages.filter((image) => {
            image.life -= dt;
            return image.life > 0;
        });
        ripples = ripples.filter((ripple) => {
            ripple.life -= dt * .9;
            return ripple.life > 0;
        });

        let dx = 0;
        let dy = 0;
        player.walking = false;

        if (route.length) {
            const target = route[0];
            dx = target.x - player.x;
            dy = target.y - player.y;
            const length = Math.hypot(dx, dy);
            if (length < 5) {
                player.x = target.x;
                player.y = target.y;
                route.shift();
            } else {
                const speed = Math.min(length, 182 * dt);
                player.x += dx / length * speed;
                player.y += dy / length * speed;
                player.facing = dx < 0 ? -1 : 1;
                player.walking = true;
            }
        } else if (keys.size) {
            dx = (keys.has('ArrowRight') || keys.has('d') ? 1 : 0) - (keys.has('ArrowLeft') || keys.has('a') ? 1 : 0);
            dy = (keys.has('ArrowDown') || keys.has('s') ? 1 : 0) - (keys.has('ArrowUp') || keys.has('w') ? 1 : 0);
            if (dx || dy) {
                const length = Math.hypot(dx, dy);
                const step = 178 * dt;
                const nx = player.x + dx / length * step;
                const ny = player.y + dy / length * step;
                if (pointInPoly(nx, ny, INNER)) {
                    player.x = nx; player.y = ny;
                } else {
                    if (pointInPoly(nx, player.y, INNER)) player.x = nx;
                    if (pointInPoly(player.x, ny, INNER)) player.y = ny;
                }
                player.facing = dx < 0 ? -1 : 1;
                player.walking = true;
            }
        }

        if (player.walking) player.phase += dt * 10.5;

        let nearest = null;
        let nearestDistance = Infinity;
        Object.values(STATIONS).forEach((station) => {
            const d = dist(player, station);
            if (d < nearestDistance) { nearestDistance = d; nearest = station.id; }
        });
        activeStation = nearestDistance < 100 ? nearest : routeTarget;
        if (nearestDistance < 52 && !route.length && lastArrived !== nearest) {
            lastArrived = nearest;
            if (typeof onArrive === 'function') onArrive(nearest);
        }
        if (nearestDistance > 110) lastArrived = null;
    }

    function render(t) {
        ctx.clearRect(0, 0, W, H);
        drawSky(ctx, t);
        drawOcean(ctx, t);
        drawIsland(ctx, t);
        drawSegments(ctx, t);
        drawScenery(ctx, t);
        drawLandmarks(ctx, t, activeStation);
        drawParticles(ctx, t);

        ripples.forEach((ripple) => {
            ctx.strokeStyle = col('highlight', ripple.life * .6);
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(ripple.x, ripple.y - 12, 12 + (1 - ripple.life) * 62, 0, TAU);
            ctx.stroke();
        });
        afterimages.forEach((image) => {
            drawGojo(ctx, image.x, image.y, image.facing, true, image.life * 8, t, image.life * .55);
        });
        drawGojo(ctx, player.x, player.y, player.facing, player.walking, player.phase, t);
    }

    function frame(now) {
        const dt = Math.min((now - lastTime) / 1000, .05);
        lastTime = now;
        lerpPalette(dt);
        update(dt);
        render(reduceMotion ? 0 : now / 1000);
        frameId = window.requestAnimationFrame(frame);
    }
    frameId = window.requestAnimationFrame(frame);

    return {
        travelTo,
        setTheme(theme) { targetPalette = PALETTES[theme] || PALETTES.dark; },
        setInputEnabled(value) {
            inputEnabled = Boolean(value);
            if (!inputEnabled) keys.clear();
        },
        getState() {
            return {
                x: Math.round(player.x),
                y: Math.round(player.y),
                dashReady: dashCooldown <= 0,
                dashCooldown: Math.ceil(dashCooldown * 10) / 10,
                near: activeStation
            };
        },
        destroy() {
            window.cancelAnimationFrame(frameId);
            window.removeEventListener('resize', resize);
            window.removeEventListener('keydown', onKeyDown);
            window.removeEventListener('keyup', onKeyUp);
            canvas.removeEventListener('pointerdown', onCanvasPointer);
        }
    };
}

export { STATIONS };
