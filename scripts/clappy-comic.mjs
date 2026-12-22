// Draws the four-episode comic strip that opens the LeClap articles, with Clappy, the LeClap mascot.
//   node scripts/clappy-comic.mjs
//
// Episode 0 (August): one JSON file meets three machines, and the phone does not have every filter.
// Episode 1 (September): merge requests jam in the neck of the "review" bottle, and Clappy picks up a camera.
// Episode 2 (October): he lays out a card, plays a sound and renders on the phone, while the bottle slips away.
// Episode 3 (December): the review flows, the bottle has moved, and it now waits in front of what to build.
//
// Clappy's shapes and colours come from the LeClap repository (packages/leclap-creative-kit/src/clappy.ts and
// apps/leclap-web/src/presentation/components/clappy/clappy.tsx): only his pose and his mood change here.
//
// 1600x600 (8:3) is the ratio of the post covers. The article banner shows only part of that height and phones
// trim the sides, so everything that tells the story stays inside x 160-1440 and y 120-490, and all four posts set
// bannerPosition to "50% 80%" to show that band.
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import sharp from "sharp";

const posts = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../public/images/posts");

const INK = "#5E51AC";
const DARK = "#2a1f55";
const PAPER = "#FFFBF2";
const PINK = "#EE6184";
const PINK_LIGHT = "#FFA0B7";
const CHEEK = "#FF6F97";
const YELLOW = "#FEF0A6";
const PERI = "#8C80D8";
const GLASS = "#BFE8DC";
const GREEN = "#3F9C78";

const HINGE = "140 250";
const BOARD =
  "M136 302 L464 302 C488 302 504 318 506 342 L511 452 C513 488 490 510 454 511 L146 511 C110 510 87 488 89 452 L94 342 C96 318 112 302 136 302 Z";
const ARM =
  "M-17 -4 C-19 26 -30 46 -29 68 C-28 88 -14 100 0 100 C14 100 28 88 29 68 C30 46 19 26 17 -4 Z";

/* ---- Clappy ---- */

const stick = (y) => `
  <rect x="137" y="${y + 5}" width="372" height="58" rx="18" fill="url(#stripes)"/>
  <rect x="132" y="${y}" width="372" height="58" rx="18" fill="none" stroke="${INK}" stroke-width="22"/>`;

const arm = (x, angle) => `
  <g transform="translate(${x} 344) rotate(${angle})">
    <path d="${ARM}" fill="url(#board)" transform="translate(4 4)"/>
    <path d="${ARM}" fill="none" stroke="${INK}" stroke-width="13" stroke-linejoin="round"/>
  </g>`;

const foot = (cx, cy) => `
  <ellipse cx="${cx + 4}" cy="${cy + 4}" rx="44" ry="22" fill="${PINK}"/>
  <ellipse cx="${cx}" cy="${cy}" rx="44" ry="22" fill="none" stroke="${INK}" stroke-width="13"/>`;

const eye = (cx, mood, lookX, lookY) =>
  mood === "proud"
    ? `<path d="M${cx - 26} 406 Q${cx} 378 ${cx + 26} 406" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>`
    : `<g transform="translate(${cx} 396)">
        <ellipse rx="33" ry="38" fill="#fff" stroke="${INK}" stroke-width="9"/>
        <ellipse cx="${lookX * 10}" cy="${lookY * 11 + 3}" rx="22" ry="25" fill="${DARK}"/>
        <circle cx="${lookX * 10 + 9}" cy="${lookY * 11 - 8}" r="9" fill="#fff"/>
        <circle cx="${lookX * 10 - 8}" cy="${lookY * 11 + 13}" r="4.5" fill="#fff"/>
      </g>`;

const blush = (cx) =>
  `<ellipse cx="${cx}" cy="444" rx="27" ry="14" fill="${CHEEK}" opacity="0.6"/>`;

const MOUTHS = {
  wow: `<ellipse cx="300" cy="452" rx="16" ry="19" fill="${DARK}"/>`,
  grin: `<path d="M274 440 Q300 480 326 440 Z" fill="${DARK}"/><path d="M286 451 Q300 466 314 451 Q300 448 286 451 Z" fill="${CHEEK}"/><path d="M274 440 Q300 480 326 440 Z" fill="none" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`,
  smile: `<path d="M278 442 Q289 458 300 445 Q311 458 322 442" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`,
};

const clappy = ({
  x,
  y,
  s,
  angle = -24,
  armL = 50,
  armR = 50,
  mood = "smile",
  lookX = 0,
  lookY = 0,
  tilt = 0,
}) => `
  <g transform="translate(${x} ${y}) rotate(${tilt}) scale(${s}) translate(-300 -546)">
    ${foot(222, 524)}${foot(378, 524)}${arm(98, armL)}${arm(502, -armR)}
    <path d="${BOARD}" fill="url(#board)" transform="translate(6 5)"/>
    <path d="${BOARD}" fill="none" stroke="${INK}" stroke-width="22" stroke-linejoin="round"/>
    ${stick(252)}<g transform="rotate(${angle} ${HINGE})">${stick(192)}</g>
    <rect x="95" y="221" width="80" height="96" rx="24" fill="url(#board)"/>
    <rect x="90" y="216" width="80" height="96" rx="24" fill="none" stroke="${INK}" stroke-width="22"/>
    <circle cx="130" cy="264" r="17" fill="#FFF6D0" stroke="${INK}" stroke-width="7"/>
    <g transform="translate(${lookX * 10} ${lookY * 6})">
      ${eye(240, mood, lookX, lookY)}${eye(360, mood, lookX, lookY)}${blush(186)}${blush(414)}
      ${MOUTHS[mood === "proud" ? "smile" : mood]}
    </g>
  </g>`;

/* ---- Props ---- */

const sheet = ({ x, y, r = 0, s = 1 }) => `
  <g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">
    <path d="M-27 -34 L15 -34 L29 -20 L29 34 L-27 34 Z" fill="${PAPER}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M15 -34 L15 -20 L29 -20" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <text x="0" y="6" class="lettering" font-size="25" text-anchor="middle" fill="${INK}">MR</text>
    <path d="M-16 16 H8" stroke="${GREEN}" stroke-width="5" stroke-linecap="round"/>
    <path d="M-16 25 H-2" stroke="${PINK}" stroke-width="5" stroke-linecap="round"/>
  </g>`;

/** A coding agent: `run` leans it forward and opens its legs, `sheets` is what it carries overhead. */
const robot = ({ x, y, s = 1, color = PERI, run = false, sheets = 0, bored = false }) => {
  const legs = run
    ? `<path d="M-14 -22 L-34 -4 L-46 -10 M14 -22 L30 -10 L44 0"/>`
    : `<path d="M-14 -22 V0 H-24 M14 -22 V0 H24"/>`;
  const arms = sheets
    ? `<path d="M-32 -58 C-50 -78 -42 -104 -28 -122 M32 -58 C50 -78 42 -104 28 -122"/>`
    : `<path d="M-32 -58 C-46 -50 -46 -38 -40 -30 M32 -58 C46 -50 46 -38 40 -30"/>`;
  const eyes = bored
    ? `<path d="M-17 -100 H-5 M5 -100 H17" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`
    : `<circle cx="-11" cy="-101" r="6" fill="#fff"/><circle cx="11" cy="-101" r="6" fill="#fff"/>`;
  const load = Array.from({ length: sheets }, (_, i) =>
    sheet({ x: (i % 2 ? 7 : -5) + i * 2, y: -156 - i * 24, r: i % 2 ? 7 : -8, s: 0.92 }),
  ).join("");

  return `
  <g transform="translate(${x} ${y}) scale(${s}) rotate(${run ? 9 : 0})">
    <g fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round">${legs}${arms}</g>
    <rect x="-32" y="-74" width="64" height="54" rx="16" fill="${color}" stroke="${INK}" stroke-width="7"/>
    <circle cx="0" cy="-47" r="8" fill="${YELLOW}" stroke="${INK}" stroke-width="4"/>
    ${sheets ? "" : `<path d="M0 -126 V-140" stroke="${INK}" stroke-width="6"/><circle cx="0" cy="-146" r="8" fill="${YELLOW}" stroke="${INK}" stroke-width="5"/>`}
    <rect x="-38" y="-128" width="76" height="54" rx="20" fill="${PAPER}" stroke="${INK}" stroke-width="7"/>
    <rect x="-26" y="-115" width="52" height="28" rx="13" fill="${DARK}"/>${eyes}
    ${load}
  </g>`;
};

const BOTTLE =
  "M-190 -74 C-190 -100 -172 -112 -148 -112 L24 -112 C74 -112 84 -50 120 -44 L176 -44 C186 -44 190 -38 190 -30 L190 30 C190 38 186 44 176 44 L120 44 C84 50 74 112 24 112 L-148 112 C-172 112 -190 100 -190 74 Z";

/** The bottleneck, lying on its side with its neck to the right. Turn it by -90 to stand it up. */
const bottle = ({ x, y, s = 1, r = 0, inside = "", ghost = false }) => `
  <g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">
    ${
      ghost
        ? `<path d="${BOTTLE}" fill="${PAPER}" fill-opacity="0.35" stroke="${INK}" stroke-width="7" stroke-dasharray="22 17" stroke-linecap="round" opacity="0.7"/>
           <text x="-62" y="17" class="lettering" font-size="46" text-anchor="middle" fill="${INK}" opacity="0.55">REVIEW</text>`
        : `<path d="${BOTTLE}" fill="${GLASS}" fill-opacity="0.8"/>${inside}
           <path d="M-150 -86 H10" stroke="#fff" stroke-width="13" stroke-linecap="round" opacity="0.85"/>
           <path d="${BOTTLE}" fill="none" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>
           <path d="M158 -44 V44" stroke="${INK}" stroke-width="7"/>`
    }
  </g>`;

const label = ({ x, y, text, r = 0, size = 36, width }) => `
  <g transform="translate(${x} ${y}) rotate(${r})">
    <rect x="${-width / 2}" y="${-size * 0.8}" width="${width}" height="${size * 1.6}" rx="8" fill="${PAPER}" stroke="${INK}" stroke-width="6"/>
    <text y="${size * 0.35}" class="lettering" font-size="${size}" text-anchor="middle" fill="${DARK}">${text}</text>
  </g>`;

/** A narration box, square and yellow as in a printed strip. */
const caption = ({ x, y, text, width, size = 30 }) => `
  <rect x="${x + 5}" y="${y + 6}" width="${width}" height="${size * 1.6}" fill="${INK}"/>
  <rect x="${x}" y="${y}" width="${width}" height="${size * 1.6}" fill="${YELLOW}" stroke="${INK}" stroke-width="5"/>
  <text x="${x + width / 2}" y="${y + size * 1.13}" class="lettering" font-size="${size}" text-anchor="middle" fill="${DARK}">${text}</text>`;

/** A speech balloon; `tail` is the point it speaks from, relative to its centre. */
const balloon = ({ x, y, lines, rx, ry, tail, size = 34 }) => {
  const [tx, ty] = tail;
  const side = Math.sign(tx) || 1;
  const base = Math.sign(ty) * ry * 0.8;
  const text = lines
    .map(
      (line, i) =>
        `<tspan x="0" y="${(i - (lines.length - 1) / 2) * size * 1.08 + size * 0.34}">${line}</tspan>`,
    )
    .join("");
  const wedge = `M${side * rx * 0.12} ${base} L${tx} ${ty} L${side * rx * 0.48} ${base * 0.9}`;

  return `
  <g transform="translate(${x} ${y})">
    <ellipse rx="${rx}" ry="${ry}" fill="${PAPER}" stroke="${INK}" stroke-width="6"/>
    <path d="${wedge}" fill="${PAPER}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
    <ellipse rx="${rx - 3}" ry="${ry - 3}" fill="${PAPER}"/>
    <text class="lettering" font-size="${size}" text-anchor="middle" fill="${DARK}">${text}</text>
  </g>`;
};

const burst = ({ x, y, outer, inner, points = 14, fill = YELLOW }) => {
  const corners = Array.from({ length: points * 2 }, (_, i) => {
    const radius = (i % 2 ? inner : outer) * (i % 4 === 0 ? 1.1 : 1);
    const angle = (Math.PI * i) / points - Math.PI / 2;
    return `${(x + Math.cos(angle) * radius * 1.25).toFixed(1)},${(y + Math.sin(angle) * radius).toFixed(1)}`;
  });
  return `<polygon points="${corners.join(" ")}" fill="${fill}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`;
};

const sweat = (x, y, r = 0) =>
  `<path transform="translate(${x} ${y}) rotate(${r})" d="M0 -17 C12 0 12 14 0 14 C-12 14 -12 0 0 -17 Z" fill="#9AD9F2" stroke="${INK}" stroke-width="5"/>`;

const strokes = (d, width = 7, color = INK) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;

const camera = (x, y) => `
  <g transform="translate(${x} ${y})">
    ${strokes("M0 30 L-46 142 M0 30 V146 M0 30 L46 142", 9)}
    <circle cx="-34" cy="-56" r="25" fill="${PERI}" stroke="${INK}" stroke-width="7"/><circle cx="-34" cy="-56" r="6" fill="${INK}"/>
    <circle cx="22" cy="-60" r="30" fill="${PERI}" stroke="${INK}" stroke-width="7"/><circle cx="22" cy="-60" r="7" fill="${INK}"/>
    <path d="M-54 -16 L-90 -32 V28 L-54 12 Z" fill="${PERI}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>
    <rect x="-56" y="-34" width="112" height="66" rx="13" fill="${DARK}" stroke="${INK}" stroke-width="7"/>
    <circle cx="34" cy="-14" r="8" fill="${CHEEK}"/>
  </g>`;

/** The evidence video on a screen: two panes, the change ringed on the right one. */
const screen = (x, y, s) => {
  const pane = (px, tag, color, after) => `
    <rect x="${px}" y="-44" width="104" height="98" rx="7" fill="${PAPER}"/>
    <rect x="${px}" y="-78" width="104" height="27" rx="6" fill="${color}"/>
    <text x="${px + 52}" y="-57" class="lettering" font-size="21" text-anchor="middle" fill="#fff">${tag}</text>
    <path d="M${px + 13} -26 H${px + 74} M${px + 13} -10 H${px + 54}" stroke="${PERI}" stroke-width="7" stroke-linecap="round"/>
    ${
      after
        ? `<rect x="${px + 16}" y="12" width="72" height="26" rx="9" fill="${PINK}"/><rect x="${px + 7}" y="3" width="90" height="44" rx="13" fill="none" stroke="${GREEN}" stroke-width="6"/>`
        : `<path d="M${px + 13} 24 H${px + 40}" stroke="#CFC8EC" stroke-width="7" stroke-linecap="round"/>`
    }`;
  return `
  <g transform="translate(${x} ${y}) scale(${s})">
    ${strokes("M0 84 V118 M-48 120 H48", 11)}
    <rect x="-126" y="-94" width="252" height="176" rx="16" fill="${DARK}" stroke="${INK}" stroke-width="8"/>
    ${pane(-112, "BEFORE", PINK, false)}${pane(8, "AFTER", PERI, true)}
  </g>`;
};

/** The bottle on its feet, with a face; (x, y) is the ground between its shoes. `sneak` sends it off on tiptoe. */
const walkingBottle = ({ x, y, s = 1, sneak = false }) => {
  const legs = sneak
    ? "M-22 -44 L-38 -20 L-56 -26 M20 -44 L32 -20 V0 H48"
    : "M-17 -26 V0 H-31 M17 -26 V0 H31";
  const look = sneak ? 7 : -4;
  const mouth = sneak
    ? `<ellipse cx="14" cy="15" rx="6" ry="7" fill="${DARK}"/>`
    : strokes("M-13 14 Q4 27 18 9", 6);

  return `
  <g transform="translate(${x} ${y}) scale(${s})">
    ${strokes(legs, 9)}
    <g transform="${sneak ? "translate(0 -20) rotate(8 0 -26)" : ""}">
      ${bottle({ x: 0, y: -128, s: 0.56, r: -90 })}
      <g transform="translate(0 -94)">
        <circle cx="-22" cy="-14" r="13" fill="#fff" stroke="${INK}" stroke-width="5"/><circle cx="22" cy="-14" r="13" fill="#fff" stroke="${INK}" stroke-width="5"/>
        <circle cx="${look - 22}" cy="-13" r="6" fill="${DARK}"/><circle cx="${look + 22}" cy="-13" r="6" fill="${DARK}"/>
        ${mouth}
      </g>
      ${sneak ? label({ x: 0, y: -44, text: "REVIEW", width: 98, size: 22 }) : ""}
    </g>
  </g>`;
};

/** A card laid out in HTML, on its easel, with one block still missing. */
const htmlCard = (x, y) => `
  <g transform="translate(${x} ${y})">
    ${strokes("M-52 84 L-68 132 M52 84 L68 132 M0 84 V122", 9)}
    <rect x="-88" y="-98" width="176" height="184" rx="18" fill="${PAPER}" stroke="${INK}" stroke-width="8"/>
    <path d="M-88 -58 V-80 Q-88 -98 -70 -98 H70 Q88 -98 88 -80 V-58 Z" fill="${PERI}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>
    <text x="0" y="-69" class="lettering" font-size="25" text-anchor="middle" fill="#fff">HTML</text>
    <rect x="-22" y="-42" width="90" height="26" rx="13" fill="${PINK}"/>
    <rect x="-68" y="-2" width="136" height="36" rx="9" fill="none" stroke="${INK}" stroke-width="5" stroke-dasharray="11 9" stroke-linecap="round"/>
    ${strokes("M-62 52 H44 M-62 68 H10", 7, PERI)}
  </g>`;

/** A small synthesiser on its stand: keys, knobs, and the wave it is playing. */
const synth = (x, y) => {
  const keys = Array.from(
    { length: 9 },
    (_, i) =>
      `<rect x="${-117 + i * 26}" y="2" width="26" height="42" rx="4" fill="${i === 5 ? YELLOW : PAPER}" stroke="${INK}" stroke-width="4"/>`,
  ).join("");
  const knobs = [-98, -58, -18]
    .map(
      (cx) =>
        `<circle cx="${cx}" cy="-22" r="13" fill="${YELLOW}" stroke="${INK}" stroke-width="5"/>${strokes(`M${cx} -22 L${cx + 6} -30`, 5)}`,
    )
    .join("");

  return `
  <g transform="translate(${x} ${y})">
    ${strokes("M-84 56 L-40 126 M84 56 L40 126 M-40 56 L-84 126 M40 56 L84 126", 9)}
    <rect x="-132" y="-48" width="264" height="106" rx="16" fill="${PINK_LIGHT}" stroke="${INK}" stroke-width="8"/>
    ${knobs}<rect x="18" y="-36" width="98" height="28" rx="7" fill="${DARK}"/>
    ${strokes("M28 -22 Q36 -40 45 -22 T62 -22 T79 -22 T96 -22 L106 -22", 4, YELLOW)}
    ${keys}
  </g>`;
};

const note = (x, y, r = 0) => `
  <g transform="translate(${x} ${y}) rotate(${r})">
    ${strokes("M8 0 V-36 L24 -28", 6)}<ellipse rx="10" ry="8" fill="${INK}" transform="rotate(-18)"/>
  </g>`;

/** A phone rendering its own video: Clappy on screen, the progress bar full. */
const phone = (x, y) => `
  <g transform="translate(${x} ${y})">
    <rect x="-74" y="-128" width="148" height="256" rx="24" fill="${DARK}" stroke="${INK}" stroke-width="9"/>
    <rect x="-60" y="-108" width="120" height="216" rx="12" fill="#FFF0C2"/>
    <rect x="-22" y="-119" width="44" height="8" rx="4" fill="${INK}"/>
    ${clappy({ x: 0, y: 44, s: 0.2, angle: -26, armL: 104, armR: 104, mood: "grin" })}
    <rect x="-48" y="66" width="96" height="14" rx="7" fill="${PAPER}" stroke="${INK}" stroke-width="4"/>
    <rect x="-45" y="69" width="90" height="8" rx="4" fill="${GREEN}"/>
    <path d="M-7 86 L9 95 L-7 104 Z" fill="${INK}"/>
  </g>`;

/** The one JSON file every machine receives. */
const descriptor = (x, y, r) => `
  <g transform="translate(${x} ${y}) rotate(${r})">
    <path d="M-66 -86 L32 -86 L66 -52 L66 86 L-66 86 Z" fill="${PAPER}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>
    <path d="M32 -86 V-52 H66" fill="${PERI}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>
    <text x="-17" y="-38" class="lettering" font-size="29" text-anchor="middle" fill="${PINK}">JSON</text>
    <text x="0" y="50" class="lettering" font-size="82" text-anchor="middle" fill="${INK}">{ }</text>
  </g>`;

const playing = `<path d="M-13 -17 L17 0 L-13 17 Z" fill="${PAPER}" stroke="${PAPER}" stroke-width="5" stroke-linejoin="round"/>`;

const laptop = (x, y) => `
  <g transform="translate(${x} ${y})">
    <rect x="-60" y="-86" width="120" height="82" rx="10" fill="${DARK}" stroke="${INK}" stroke-width="8"/>
    <g transform="translate(0 -45)">${playing}</g>
    <path d="M-60 -4 H60 L80 18 H-80 Z" fill="${PERI}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>
  </g>`;

const browserWindow = (x, y) => `
  <g transform="translate(${x} ${y})">
    <rect x="-66" y="-92" width="132" height="110" rx="12" fill="${DARK}" stroke="${INK}" stroke-width="8"/>
    <path d="M-66 -64 V-80 Q-66 -92 -54 -92 H54 Q66 -92 66 -80 V-64 Z" fill="${PINK_LIGHT}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>
    <circle cx="-48" cy="-78" r="5" fill="${INK}"/><circle cx="-32" cy="-78" r="5" fill="${INK}"/><circle cx="-16" cy="-78" r="5" fill="${INK}"/>
    <g transform="translate(0 -23)">${playing}</g>
  </g>`;

/** A phone with a face and feet; (x, y) is the ground between its shoes. */
const phoneFellow = ({ x, y, s = 1 }) => `
  <g transform="translate(${x} ${y}) scale(${s})">
    ${strokes("M-16 -24 V0 H-30 M16 -24 V0 H30 M-46 -84 L-66 -100 M46 -84 L66 -100", 9)}
    <rect x="-46" y="-170" width="92" height="150" rx="18" fill="${DARK}" stroke="${INK}" stroke-width="8"/>
    <rect x="-34" y="-154" width="68" height="118" rx="8" fill="${GLASS}"/>
    <circle cx="-15" cy="-108" r="12" fill="#fff" stroke="${INK}" stroke-width="5"/><circle cx="15" cy="-108" r="12" fill="#fff" stroke="${INK}" stroke-width="5"/>
    <circle cx="-20" cy="-108" r="5.5" fill="${DARK}"/><circle cx="10" cy="-108" r="5.5" fill="${DARK}"/>
    ${strokes("M-12 -76 Q0 -86 12 -76", 6)}
  </g>`;

const magnifier = (x, y, r) => `
  <g transform="translate(${x} ${y}) rotate(${r})">
    ${strokes("M0 40 V96", 17)}
    <circle r="41" fill="#DFF5FF" fill-opacity="0.75" stroke="${INK}" stroke-width="10"/>
    ${strokes("M-20 -12 Q-12 -25 4 -26", 7, "#fff")}
  </g>`;

/** The bottle's own little shoe prints, in pairs, walking right. */
const prints = (points) =>
  points
    .map(
      ([x, y, r]) =>
        `<g transform="translate(${x} ${y}) rotate(${r})" fill="${INK}" opacity="0.75"><ellipse rx="13" ry="7"/><circle cx="-19" r="5.5"/></g>`,
    )
    .join("");

/* ---- Panels ---- */

// The panels run past the canvas on every side: the site rounds and crops the covers, so an outer frame would be
// cut in the corners. Only the paper gutters separate them.
const PANELS = [
  "M-20 -20 H541 L507 620 H-20 Z",
  "M559 -20 H1090 L1058 620 H525 Z",
  "M1108 -20 H1620 V620 H1076 Z",
];

const panel = (index, { sky, ground, dots }, art) => `
  <clipPath id="panel${index}"><path d="${PANELS[index]}"/></clipPath>
  <g clip-path="url(#panel${index})">
    <rect x="-20" y="-20" width="1640" height="640" fill="${sky}"/>
    <rect x="-20" y="-20" width="1640" height="640" fill="url(#${dots})"/>
    <g transform="translate(0 34)">
      <path d="M-20 424 Q400 410 800 422 T1620 418 V620 H-20 Z" fill="${ground}"/>
      ${strokes("M-20 424 Q400 410 800 422 T1620 418", 5)}
      ${art}
    </g>
  </g>`;

const PEACH = { sky: "#FFE3C9", ground: "#F9CFA9", dots: "dots-warm" };
const LILAC = { sky: "#E2DDFB", ground: "#CBC3F1", dots: "dots-cool" };
const ROSE = { sky: "#FFD5DE", ground: "#F8B6C6", dots: "dots-warm" };
const SUN = { sky: "#FFF0C2", ground: "#F6D98C", dots: "dots-warm" };
const MINT = { sky: "#D8F1E6", ground: "#B5DFCF", dots: "dots-cool" };

const jam = [
  [-138, -52, -14],
  [-142, 28, 18],
  [-84, -16, 6],
  [-92, 62, -22],
  [-30, -58, 24],
  [-34, 14, -10],
  [-26, 74, 12],
  [26, -20, -26],
  [30, 46, 20],
  [76, 4, -8],
]
  .map(([x, y, r]) => sheet({ x, y, r, s: 0.95 }))
  .join("");

const check = (x, y) => strokes(`M${x - 16} ${y} l12 13 l24 -31`, 11, GREEN);

const episode0 =
  panel(
    0,
    MINT,
    `${bottle({ x: 184, y: 404, s: 0.22, r: -90 })}
     ${descriptor(428, 318, 5)}
     ${clappy({ x: 290, y: 448, s: 0.28, angle: -26, armL: 40, armR: 118, mood: "grin", lookX: 0.7, lookY: -0.3 })}
     ${caption({ x: 180, y: 92, text: "EPISODE 0", width: 186 })}`,
  ) +
  panel(
    1,
    PEACH,
    `${caption({ x: 612, y: 90, text: "ONE JSON, THREE BUILDS", width: 416, size: 30 })}
     ${check(646, 236)}${check(808, 236)}
     <text x="968" y="256" class="lettering" font-size="62" text-anchor="middle" fill="${PINK}" stroke="${INK}" stroke-width="3">?</text>
     ${laptop(646, 402)}${browserWindow(808, 404)}${phoneFellow({ x: 968, y: 446, s: 0.96 })}`,
  ) +
  panel(
    2,
    LILAC,
    `${balloon({ x: 1204, y: 140, lines: ["GOT EQ?"], rx: 96, ry: 42, tail: [18, 142], size: 34 })}
     ${balloon({ x: 1366, y: 206, lines: ["NOPE."], rx: 74, ry: 36, tail: [14, 66], size: 32 })}
     ${clappy({ x: 1206, y: 448, s: 0.28, angle: -20, armL: 40, armR: 100, mood: "wow", lookX: 1, lookY: 0 })}
     ${phoneFellow({ x: 1370, y: 448, s: 0.92 })}`,
  );

const episode1 =
  panel(
    0,
    PEACH,
    `${strokes("M56 262 H150 M30 322 H132 M66 382 H146", 8, "#E9A877")}
     ${robot({ x: 226, y: 446, s: 0.92, color: "#F7B267", run: true, sheets: 2 })}
     ${robot({ x: 332, y: 452, s: 1, color: PERI, run: true, sheets: 3 })}
     ${robot({ x: 438, y: 446, s: 0.92, color: "#7CC6A8", run: true, sheets: 2 })}
     ${caption({ x: 180, y: 92, text: "EPISODE 1", width: 186 })}`,
  ) +
  panel(
    1,
    LILAC,
    `${bottle({ x: 728, y: 326, s: 0.93, inside: jam })}
     ${label({ x: 688, y: 186, text: "REVIEW", width: 176, r: -3 })}
     ${sheet({ x: 902, y: 318, r: 74, s: 0.8 })}
     ${clappy({ x: 972, y: 446, s: 0.3, angle: -34, armL: 96, armR: 72, mood: "wow", lookX: -1, lookY: -0.2, tilt: 5 })}
     ${sweat(908, 224, -28)}${sweat(1046, 226, 26)}${sweat(944, 196, -8)}`,
  ) +
  panel(
    2,
    ROSE,
    `${burst({ x: 1340, y: 204, outer: 62, inner: 43 })}
     <text x="1340" y="216" class="lettering" font-size="36" text-anchor="middle" fill="${PINK}" stroke="${INK}" stroke-width="2.5" transform="rotate(-7 1340 204)">CLAP!</text>
     ${camera(1200, 300)}
     ${clappy({ x: 1326, y: 448, s: 0.34, angle: -9, armL: 104, armR: 40, mood: "grin", lookX: -0.7 })}
     ${caption({ x: 1120, y: 90, text: "TO BE CONTINUED…", width: 304, size: 28 })}`,
  );

const episode2 =
  panel(
    0,
    SUN,
    `${htmlCard(420, 312)}
     ${clappy({ x: 256, y: 448, s: 0.29, angle: -24, armL: 36, armR: 122, mood: "grin", lookX: 0.8, lookY: -0.4 })}
     <g transform="translate(312 300) rotate(-9)">
       <rect x="-46" y="-19" width="92" height="38" rx="10" fill="${PERI}" stroke="${INK}" stroke-width="6"/>
       <text y="9" class="lettering" font-size="25" text-anchor="middle" fill="#fff">&lt;h2&gt;</text>
     </g>
     ${caption({ x: 180, y: 92, text: "EPISODE 2", width: 186 })}`,
  ) +
  panel(
    1,
    ROSE,
    `${burst({ x: 722, y: 166, outer: 78, inner: 54 })}
     <text x="722" y="181" class="lettering" font-size="42" text-anchor="middle" fill="${PINK}" stroke="${INK}" stroke-width="2.5" transform="rotate(-6 722 166)">BOOP!</text>
     ${note(872, 176, -10)}${note(928, 214, 8)}${note(612, 252, -14)}
     ${synth(744, 322)}
     ${clappy({ x: 966, y: 448, s: 0.31, angle: -30, armL: 108, armR: 60, mood: "grin", lookX: -1, lookY: 0.1 })}`,
  ) +
  panel(
    2,
    LILAC,
    `${caption({ x: 1120, y: 90, text: "MEANWHILE…", width: 214, size: 28 })}
     ${phone(1206, 314)}
     ${strokes("M1292 300 H1308 M1290 336 H1304", 6)}
     ${walkingBottle({ x: 1366, y: 450, s: 0.88, sneak: true })}
     ${note(1424, 226, 10)}`,
  );

const episode3 =
  panel(
    0,
    MINT,
    `${screen(420, 312, 0.76)}
     ${clappy({ x: 258, y: 448, s: 0.29, angle: -22, armL: 28, armR: 118, mood: "proud" })}
     ${caption({ x: 180, y: 92, text: "EPISODE 3", width: 186 })}
     ${sheet({ x: 366, y: 428, r: -4, s: 0.7 })}${strokes("M392 432 l10 11 l20 -26", 9, GREEN)}`,
  ) +
  panel(
    1,
    LILAC,
    `${bottle({ x: 700, y: 322, s: 0.72, ghost: true })}
     ${prints([
       [868, 428, -4],
       [912, 452, 6],
       [960, 430, -4],
       [1006, 454, 6],
       [1050, 432, -4],
     ])}
     ${clappy({ x: 890, y: 420, s: 0.3, angle: -26, armL: 112, armR: 44, mood: "wow", lookX: -1, lookY: 0.5 })}
     ${magnifier(796, 306, 58)}
     ${balloon({ x: 822, y: 146, lines: ["WHERE DID IT GO?"], rx: 206, ry: 48, tail: [44, 108], size: 35 })}`,
  ) +
  panel(
    2,
    ROSE,
    `${strokes("M1146 200 V440", 15)}
     ${label({ x: 1240, y: 148, text: "", width: 256, size: 62, r: -2 })}
     <text transform="translate(1240 148) rotate(-2)" class="lettering" font-size="33" text-anchor="middle" fill="${DARK}"><tspan x="0" y="-7">WHAT DO</tspan><tspan x="0" y="31">WE BUILD?</tspan></text>
     ${robot({ x: 1194, y: 452, s: 0.82, color: "#F7B267", bored: true })}
     ${robot({ x: 1268, y: 458, s: 0.82, color: PERI, bored: true })}
     ${walkingBottle({ x: 1360, y: 446 })}`,
  );

const DEFS = `
  <defs>
    <linearGradient id="board" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${PINK_LIGHT}"/><stop offset="1" stop-color="${PINK}"/></linearGradient>
    <pattern id="stripes" width="96" height="96" patternUnits="userSpaceOnUse" patternTransform="rotate(-26)">
      <rect width="96" height="96" fill="${YELLOW}"/><rect x="48" width="48" height="96" fill="${PERI}"/>
    </pattern>
    <pattern id="dots-warm" width="17" height="17" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><circle cx="8" cy="8" r="2.7" fill="#F0A07F" opacity="0.32"/></pattern>
    <pattern id="dots-cool" width="17" height="17" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><circle cx="8" cy="8" r="2.7" fill="${PERI}" opacity="0.28"/></pattern>
    <filter id="hand" x="-20" y="-20" width="1640" height="640" filterUnits="userSpaceOnUse">
      <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="2" seed="7"/>
      <feDisplacementMap in="SourceGraphic" scale="4.5" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
  </defs>`;

const strip = (panels) => `<!doctype html><meta charset="utf-8">
<style>body{margin:0}.lettering{font-family:"Chalkboard SE","Comic Sans MS",cursive;font-weight:700}</style>
<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="600" viewBox="0 0 1600 600">${DEFS}
  <rect width="1600" height="600" fill="${PAPER}"/><g filter="url(#hand)">${panels}</g>
</svg>`;

const EPISODES = [
  {
    file: "2026-08-17-one-descriptor-three-ffmpeg-builds/clappy-episode-0-v2.webp",
    panels: episode0,
  },
  { file: "2026-09-06-every-failure-here-exits-zero/clappy-episode-1-v2.webp", panels: episode1 },
  { file: "2026-10-23-leclap-v3/clappy-episode-2-v2.webp", panels: episode2 },
  {
    file: "2026-12-22-review-is-no-longer-the-bottleneck/clappy-episode-3-v2.webp",
    panels: episode3,
  },
];

const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 1600, height: 600 },
  deviceScaleFactor: 1.5,
});

for (const { file, panels } of EPISODES) {
  const out = path.join(posts, file);
  await mkdir(path.dirname(out), { recursive: true });
  await page.setContent(strip(panels));
  await sharp(await page.screenshot())
    .webp({ quality: 88 })
    .toFile(out);
  console.log("wrote", out);
}

await browser.close();
