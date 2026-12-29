#!/usr/bin/env node

// Run pnpm generate:footer to cut the reusable printing blocks for FooterScene.
// One seed per motif. No random geometry, texture filters or drawing code at runtime.
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { along, brush, createRng, lens, quad, sample } from "./brush.mjs";

// A windswept branch: irregular fans of needles with little gaps underneath.
// The same outline is printed at different scales and angles.
const pine = () => {
  const rand = createRng(31);
  const crowns = [
    [-49, 1],
    [-40, -5],
    [-34, -4],
    [-24, -12],
    [-17, -10],
    [-9, -15],
    [1, -14],
    [6, -11],
    [14, -13],
    [22, -9],
    [28, -10],
    [38, -5],
    [47, -3],
    [52, 1],
  ];
  const points = [];
  for (let i = 1; i < crowns.length; i++) {
    const [x, y] = crowns[i - 1];
    const [end, top] = crowns[i];
    for (let j = x; j < end; j += 3) {
      const h = Math.round(y + ((top - y) * (j - x)) / (end - x));
      points.push(j, h, j - Math.round(rand() * 4), h - Math.ceil(rand() * 4));
    }
  }
  return (
    "M" +
    points.join(" ") +
    " 53 1 43 2 45 4 33 3 35 5 26 3 20 5 9 4 11 6 0 5-7 7-14 4-25 5-22 3-37 4-33 2-49 2Z"
  );
};

// Each point gives x, elevation and optional tree height. Cut the trees into
// the ridge itself so there is no seam or strip of sky under the forest.
const ridge = (seed, profile) => {
  const rand = createRng(seed);
  const [start, base] = profile[0];
  const points = [start, base];
  for (let i = 1; i < profile.length; i++) {
    const [x0, y0, h0 = 0] = profile[i - 1];
    const [x1, y1, h1 = 0] = profile[i];
    if (h0 || h1) {
      for (let x = x0 + 2; x < x1 - 1; x += 3 + Math.floor(rand() * 3)) {
        const t = (x - x0) / (x1 - x0);
        const y = y0 + (y1 - y0) * t;
        const h = (h0 + (h1 - h0) * t) * (0.32 + rand() * 0.68);
        points.push(x, Math.round(y - h), x + 1, Math.round(y - h * 0.17));
      }
    }
    points.push(x1, y1);
  }
  return "M" + points.join(" ") + "Z";
};

const shores = () => ({
  westRange: ridge(42, [
    [0, 227],
    [41, 220],
    [80, 232],
    [97, 230],
    [119, 236],
    [133, 235],
    [178, 251],
    [210, 245],
    [244, 253, 6],
    [266, 251, 3],
    [291, 259, 8],
    [323, 265, 3],
    [339, 262],
    [374, 268],
    [422, 282],
    [439, 283],
    [533, 308],
    [0, 308],
  ]),
  eastRange: ridge(43, [
    [461, 308],
    [546, 295],
    [567, 297],
    [593, 290],
    [608, 291],
    [647, 280],
    [659, 281],
    [701, 265, 6],
    [714, 264, 3],
    [747, 252, 11],
    [761, 249, 5],
    [779, 241],
    [810, 230],
    [846, 241],
    [889, 247],
    [907, 254],
    [946, 257],
    [1200, 271],
    [1200, 308],
  ]),
  west: ridge(44, [
    [0, 242],
    [86, 259],
    [132, 258, 14],
    [175, 268, 6],
    [196, 276, 12],
    [232, 284, 4],
    [251, 291, 9],
    [277, 294, 6],
    [305, 303],
    [337, 308],
    [0, 308],
  ]),
  east: ridge(45, [
    [509, 308],
    [543, 305],
    [576, 301, 7],
    [595, 302, 4],
    [636, 293, 8],
    [660, 291, 4],
    [675, 285, 12],
    [715, 282, 10],
    [740, 270, 16],
    [782, 266, 3],
    [804, 259, 7],
    [828, 255],
    [906, 248],
    [946, 242],
    [1046, 250],
    [1200, 242],
    [1200, 308],
  ]),
});

const headland = () => {
  const rand = createRng(7);
  const ridge =
    "M720 358Q761 348 778 321L806 298L837 286Q858 262 889 258L923 242L987 233L1016 238Q1050 232 1076 216L1119 209L1148 194L1210 185";
  const line = sample(ridge);
  const cuts = [];
  for (const [x, length, width] of [
    [808, 38, 4],
    [821, 32, 2],
    [854, 48, 7],
    [863, 40, 4],
    [887, 34, 3],
    [944, 56, 6],
    [951, 43, 3],
    [1042, 64, 5],
  ]) {
    const [[, y]] = along(line, x, x + 2, 6);
    cuts.push(
      brush(
        rand,
        quad([x, y], [x - 5, y + length * 0.6], [x - length * 0.75, y + length], 6),
        width,
        { grain: 0.5 },
      ),
    );
  }
  return { ridge, cuts: cuts.join("") };
};

const water = () => {
  const rand = createRng(19);
  const ripples = [];
  for (let i = 0; i < 16; i++) {
    const x = Math.round(92 + rand() * 770);
    const y = Math.round(315 + rand() * 66);
    ripples.push(lens(x, y, Math.round(18 + rand() * 82), 1.5, 0));
  }
  // Alternate fragments of the sun's reflection, fading at different times.
  const glints = [[], []];
  for (let i = 0; i < 19; i++) {
    const x = Math.round(510 + (rand() - 0.5) * 55);
    const w = Math.round(10 + rand() * 42);
    glints[i % 2].push(lens(x - w / 2, 310 + i * 4, w, 1 + rand() * 2, 0));
  }
  return { ripples: ripples.join(""), glints: glints.map((lines) => lines.join("")) };
};

export const paintStrokes = () => ({
  pine: pine(),
  shores: shores(),
  cliff: headland(),
  water: water(),
});

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const output = new URL("../../src/components/footer-scene-strokes.json", import.meta.url);
  writeFileSync(output, JSON.stringify(paintStrokes(), null, 2) + "\n");
  console.log("footer-scene: wrote " + fileURLToPath(output));
}
