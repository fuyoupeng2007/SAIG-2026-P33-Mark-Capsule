// 由固定路径绘制，不插入用户文字。
export function landscape(night: boolean) {
  const c = night
    ? [
        "#15294d",
        "#92689d",
        "#fdac86",
        "#815e91",
        "#514f80",
        "#303e69",
        "#152e4a",
        "#f8dea7",
        "#42547e",
        "#242c4d",
      ]
    : [
        "#80bac3",
        "#f6d6a5",
        "#ffc48d",
        "#c18570",
        "#627f86",
        "#285765",
        "#113c48",
        "#fff1b4",
        "#72a9a6",
        "#153e43",
      ];
  const pine = (x: number, y: number, h: number) =>
    `<path fill="${c[9]}" transform="translate(${x} ${y}) scale(${h / 100})" d="M0 -100 L-10 -68 -5 -71 -17 -46 -9 -49 -22 -18 -3 -21 -3 0 3 0 3 -21 21 -18 10 -47 16 -46 5 -70 10 -68Z"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="490" viewBox="0 0 800 490">
 <defs>
 <linearGradient id="sky" x2="0" y2="1"><stop stop-color="${c[0]}"/><stop offset=".69" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></linearGradient>
 <linearGradient id="lake" x2="0.1" y2="1"><stop stop-color="${c[1]}"/><stop offset=".42" stop-color="${c[8]}"/><stop offset="1" stop-color="${c[5]}"/></linearGradient>
 <filter id="grain"><feTurbulence baseFrequency=".54" numOctaves="3" stitchTiles="stitch"/></filter>
 </defs>
 <path fill="url(#sky)" d="M0 0H800V300H0Z"/>
 <circle cx="503" cy="150" r="72" fill="${c[7]}"/>
 ${night ? Array.from({ length: 50 }, (_, i) => `<circle fill="white" cx="${(i * 233) % 811}" cy="${(i * i * 13) % 187}" r="${i % 4 === 0 ? 1.6 : 0.9}"/>`).join("") : `<path fill="#fff4da" opacity=".65" d="M0 105Q55 89 111 104Q164 74 218 106L328 114H0ZM432 166L578 157Q646 112 698 145L800 133V167Z"/>`}
 <path fill="${c[3]}" d="M0 240L223 145 282 180 314 173 425 224 482 204 509 212 634 158 800 199V300H0Z"/>
 <path fill="${c[4]}" d="M0 160L82 122 156 174 185 170 293 232 372 223 473 265 521 243 555 242 702 173 800 142V302H0Z"/>
 <path fill="${c[5]}" d="M0 184L101 209 214 246 263 242 415 292H0ZM800 167L714 195 692 221 590 257 540 278 800 280Z"/>
 <path fill="url(#lake)" d="M0 275H800V490H0Z"/>
 ${Array.from({ length: 66 }, (_, i) => `<rect opacity="${i % 2 ? 0.3 : 0.6}" x="${i % 3 === 0 ? 450 + ((i * 17) % 79) : (i * 131) % 800}" y="${278 + ((i * 47) % 210)}" width="${8 + ((i * 13) % 72)}" height="${(i % 3) + 1}" rx="1" fill="${c[7]}"/>`).join("")}
 <path fill="${c[6]}" d="M0 211L71 245 116 259 208 276 298 290H0ZM800 232L730 268 677 279 597 298 800 293Z"/>
 <path fill="none" stroke="${c[6]}" stroke-width="3.5" stroke-linecap="round" d="M280 98q16 -2 23 10q7 -15 22 -16M335 79q12 0 17 7q5 -10 15 -11M331 121q8 -1 12 5q4 -8 11 -8"/>
 <path fill="#fff4ce" d="M414 275L414 345H365Z"/><path fill="#ec7952" d="M419 298L449 345H419Z"/>
 <path fill="${c[6]}" d="M355 350H459L443 362H372Z"/><path fill="#f4d09c" opacity=".48" d="M372 368H437L401 371 441 377H388L413 381 368 380 409 375Z"/>
 <path fill="${c[9]}" d="M0 337Q100 351 205 421L301 446 416 490H0ZM800 373L744 401 657 421 612 447 515 490H800Z"/>
 ${[
   [8, 380, 228],
   [60, 388, 143],
   [114, 415, 172],
   [150, 432, 94],
   [196, 444, 112],
   [220, 460, 70],
   [703, 425, 91],
   [760, 430, 166],
   [791, 421, 199],
   [651, 457, 78],
 ]
   .map(([x, y, h]) => pine(x, y, h))
   .join("")}
 <rect width="800" height="490" filter="url(#grain)" opacity=".12"/>
 <rect x="17" y="441" width="166" height="36" rx="4" fill="#102f39" opacity=".9"/>
 <text x="29" y="466" font-family="sans-serif" font-size="21" fill="#fff9e6">AI 生成 · 插画</text>
 </svg>`;
}
export const illustration = (mode: number) =>
  "data:image/svg+xml;charset=utf-8," +
  encodeURIComponent(landscape(mode === 1));
