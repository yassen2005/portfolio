/* ============================================================
   Custom emblems — one hand-drawn SVG per node
   ============================================================ */

const EMBLEMS = {
    book: `
        <path d="M9.5 13.5c4.6-2 9.7-2 14.5.4v24c-4.8-2.4-9.9-2.4-14.5-.4z"/>
        <path d="M24 13.9c4.8-2.4 9.9-2.4 14.5-.4v24c-4.6-2-9.7-2-14.5.4z"/>
        <path d="M14 19.5h6M14 24.5h6M29 19.5h5M29 24.5h5"/>
        <circle cx="33.5" cy="31" r="1.1" fill="currentColor" stroke="none"/>`,
    dumbbell: `
        <path d="M7 19v10M11.5 15v18M36.5 15v18M41 19v10M11.5 24h25"/>
        <path d="M17 10.5h5M20 8v5M31 38h5M33.5 35.5v5" opacity=".45"/>`,
    cell: `
        <circle cx="24" cy="24" r="6.5"/>
        <circle cx="24" cy="24" r="13.5" stroke-dasharray="2 4"/>
        <circle cx="38" cy="17" r="2.1" fill="currentColor" stroke="none"/>
        <circle cx="10.5" cy="30.5" r="1.7" fill="currentColor" stroke="none"/>
        <circle cx="28.5" cy="20" r="1.4" fill="currentColor" stroke="none"/>
        <path d="M24 17.5c4.5 1.8 7 5.4 6 9.3" opacity=".55"/>`,
    grid: `
        <rect x="8.5" y="8.5" width="31" height="31" rx="3.5"/>
        <path d="M19 8.5v31M29 8.5v31M8.5 19h31M8.5 29h31"/>
        <path d="M11.5 11.5l5 5M16.5 11.5l-5 5"/>
        <circle cx="24" cy="24" r="2.2"/>
        <circle cx="34" cy="34" r="3.2"/>`,
    envelope: `
        <rect x="7" y="13" width="34" height="23" rx="3.5"/>
        <path d="m8.5 15.5 15.5 11.5 15.5-11.5"/>
        <circle cx="37" cy="35" r="5.5" fill="#0b081c" stroke="currentColor"/>
        <path d="M37 32.5v3.2M37 38.2v.4"/>`,
    shield: `
        <path d="M24 5.5 38 11v11.5c0 8.8-5.7 15.7-14 19.5-8.3-3.8-14-10.7-14-19.5V11z"/>
        <circle cx="24" cy="21" r="3"/>
        <circle cx="16.5" cy="29" r="2"/>
        <circle cx="31.5" cy="29" r="2"/>
        <path d="M21.4 23.2 18.1 27M26.6 23.2 29.9 27M18.5 29h11"/>`,
    browser: `
        <rect x="6" y="8.5" width="36" height="31" rx="3.5"/>
        <path d="M6 16.5h36M10.5 12.5h.01M14.5 12.5h.01M18.5 12.5h.01"/>
        <circle cx="16" cy="28" r="3"/>
        <circle cx="32.5" cy="23.5" r="2.1"/>
        <circle cx="26.5" cy="34" r="2.1"/>
        <path d="m19 28 11-3.5M18.5 30.2l6.2 2.8M30.8 25.4l-3.3 6.6" opacity=".6"/>`,
    cart: `
        <path d="M7 11h5.2l3.8 20h19.7L40 16.5H13"/>
        <circle cx="18" cy="37" r="2.4"/>
        <circle cx="33.5" cy="37" r="2.4"/>
        <path d="m26.5 20.5 4 2.4v4.8l-4 2.4-4-2.4v-4.8z"/>`,
    key: `
        <circle cx="16.5" cy="16.5" r="7"/>
        <path d="m21.5 21.5 16 16M30 30l4.2-4.2M34.2 34.2l4.2-4.2"/>
        <path d="M12.5 16.5h8M16.5 12.5v8" opacity=".45"/>`,
    robot: `
        <circle cx="24" cy="23" r="10"/>
        <circle cx="20.2" cy="21.2" r="1.4" fill="currentColor" stroke="none"/>
        <circle cx="27.8" cy="21.2" r="1.4" fill="currentColor" stroke="none"/>
        <path d="M20 27h8M24 13v-4M19 8.5h10"/>
        <path d="M14 33h20M16.5 38.5h3.5M28 38.5h3.5"/>
        <path d="M5 35.5c5-3.5 9.5-3 12 1" opacity=".45"/>`,
    id: `
        <rect x="5.5" y="11" width="37" height="26" rx="4"/>
        <circle cx="17" cy="22" r="4.2"/>
        <path d="M9.5 32.5c1.2-4.2 4-6.4 7.5-6.4s6.3 2.2 7.5 6.4"/>
        <path d="M29 19.5h8M29 24h8M29 28.5h5"/>`,
    archive: `
        <path d="M8 15.5h32v24H8z"/>
        <path d="M5.5 8.5h37v7h-37z"/>
        <path d="M17 24h14"/>
        <circle cx="19" cy="33" r="1" fill="currentColor" stroke="none"/>
        <circle cx="24" cy="33" r="1" fill="currentColor" stroke="none"/>
        <circle cx="29" cy="33" r="1" fill="currentColor" stroke="none"/>`,
    node: `
        <circle cx="24" cy="24" r="5"/>
        <circle cx="10" cy="12" r="3"/>
        <circle cx="38" cy="14" r="3"/>
        <circle cx="34" cy="36" r="3"/>
        <path d="m13 14 7 7M35 16l-7 6M31 33l-5-6"/>`
};

/**
 * @param {string} name
 * @returns {string} inline SVG markup (decorative)
 */
export function emblem(name) {
    const art = EMBLEMS[name] || EMBLEMS.node;
    return '<svg class="emblem-svg" viewBox="0 0 48 48" fill="none" stroke="currentColor" ' +
        'stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" ' +
        'aria-hidden="true" focusable="false">' + art + '</svg>';
}
