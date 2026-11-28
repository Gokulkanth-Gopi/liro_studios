/**
 * Generates src/app/theme-light.generated.css
 *
 * The site was designed dark. This script compiles the site's own stylesheets
 * and writes a mirrored copy of every colour declaration, scoped to
 * `html.liro-theme-light` (zero specificity), with neutral colours flipped (dark surfaces -> light,
 * light text -> dark). Saturated brand colours are kept as they are.
 *
 * Re-run after changing styles:  npm run theme:light
 * Hand-written fixes go in src/app/theme-light.scss (it loads after this file).
 */
import * as sass from "sass";
import postcss from "postcss";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "src/app/theme-light.generated.css");

// ---------- 1. Compile the site's stylesheets (not bootstrap / font-awesome) ----------
const compile = (file, transform) => {
  const abs = path.join(root, file);
  let src = fs.readFileSync(abs, "utf8");
  if (transform) src = transform(src);
  return sass.compileString(src, {
    loadPaths: [path.dirname(abs)],
    url: new URL("file:///" + abs.replace(/\\/g, "/")),
    silenceDeprecations: ["import", "global-builtin", "color-functions", "mixed-decls", "legacy-js-api"],
    quietDeps: true,
    logger: sass.Logger.silent,
  }).css;
};

const sources = [
  compile("public/assets/scss/main.scss"),
  compile("src/app/globals.scss", (s) => s.replace(/^@forward .*$/gm, "")),
  compile("src/components/map/global-map.scss"),
];

// ---------- 2. Colour helpers ----------
const NAMED = { white: [255, 255, 255, 1], black: [0, 0, 0, 1], grey: [128, 128, 128, 1], gray: [128, 128, 128, 1], silver: [192, 192, 192, 1] };

const parseColor = (tok) => {
  tok = tok.trim().toLowerCase();
  if (NAMED[tok]) return [...NAMED[tok]];
  let m = tok.match(/^#([0-9a-f]{3,8})$/);
  if (m) {
    let h = m[1];
    if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join("");
    const n = (i) => parseInt(h.slice(i, i + 2), 16);
    return [n(0), n(2), n(4), h.length === 8 ? n(6) / 255 : 1];
  }
  m = tok.match(/^rgba?\(([^)]+)\)$/);
  if (m) {
    const p = m[1].split(/[\s,/]+/).filter(Boolean);
    const v = (x, i) => (x.endsWith("%") ? (parseFloat(x) * (i < 3 ? 2.55 : 0.01)) : parseFloat(x));
    return [v(p[0], 0), v(p[1], 1), v(p[2], 2), p[3] === undefined ? 1 : v(p[3], 3)];
  }
  return null;
};

const rgbToHsl = ([r, g, b]) => {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
};

const hslToRgb = (h, s, l) => {
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [f(0), f(8), f(4)].map((x) => Math.round(x * 255));
};

const fmt = ([r, g, b, a]) => {
  if (a >= 1) return "#" + [r, g, b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return `rgba(${r}, ${g}, ${b}, ${+a.toFixed(3)})`;
};

/** Flip lightness of neutral / very dark / very light colours; keep brand colours. */
const flip = (rgba) => {
  const [h, s, l] = rgbToHsl(rgba);
  const neutral = s < 0.2 || l < 0.2 || l > 0.85;
  if (!neutral || rgba[3] === 0) return null;
  let nl = 1 - l;
  if (nl > 0.85) nl = Math.min(0.99, 0.85 + (nl - 0.85) * 1.6); // dark surfaces -> near white
  nl = Math.max(0.07, nl); // white text -> near black, not pure black
  const res = [...hslToRgb(h, s, nl), rgba[3]];
  return fmt(res);
};

// ---------- 3. Resolve the template's colour variables ----------
const vars = {};
for (const css of sources) {
  postcss.parse(css).walkDecls(/^--/, (d) => {
    if (d.parent.selector === ":root" && parseColor(d.value)) vars[d.prop] = d.value.trim();
  });
}

const COLOR_TOKEN = /#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)|var\(--[\w-]+\)|\b(?:white|black|grey|gray|silver)\b/g;

const transformValue = (value) => {
  if (/url\(/i.test(value) && !/gradient/i.test(value)) {
    // keep image urls; still flip a plain colour in a `background` shorthand
  }
  let changed = false;
  const res = value.replace(COLOR_TOKEN, (tok) => {
    let lit = tok;
    if (tok.startsWith("var(")) {
      lit = vars[tok.slice(4, -1).trim()];
      if (!lit) return tok;
    }
    const c = parseColor(lit);
    if (!c) return tok;
    const f = flip(c);
    if (!f) return tok;
    changed = true;
    return f;
  });
  return changed ? res : null;
};

const COLOR_PROPS = /^(color|background|background-color|background-image|border|border-(top|right|bottom|left)|border(-(top|right|bottom|left))?-color|outline|outline-color|fill|stroke|caret-color|-webkit-text-fill-color|-webkit-text-stroke(-color)?|text-decoration-color|column-rule-color|--[\w-]+)$/;

// ---------- 4. Selector scoping ----------
const splitSelectors = (sel) => {
  const parts = []; let depth = 0, cur = "";
  for (const ch of sel) {
    if (ch === "(" || ch === "[") depth++;
    if (ch === ")" || ch === "]") depth--;
    if (ch === "," && depth === 0) { parts.push(cur.trim()); cur = ""; } else cur += ch;
  }
  if (cur.trim()) parts.push(cur.trim());
  return parts;
};

// Scoping adds no specificity (:where), so the light layer keeps the exact
// cascade of the dark design; .liro-dark maps 1:1 onto .liro-theme-light.
const scope = (sel) => {
  if (/^:root\b/.test(sel)) return null;
  // The template ships its own unused ".liro-light" layer; it never applies
  if (/\.liro-light\b/.test(sel)) return null;
  if (sel.includes(".liro-dark")) return sel.replace(/\.liro-dark/g, ".liro-theme-light");
  if (/^html\b/.test(sel)) return sel.replace(/^html/, "html:where(.liro-theme-light)");
  return `:where(html.liro-theme-light) ${sel}`;
};

// ---------- 5. Build output ----------
const output = postcss.root();
let ruleCount = 0;
let flipped = 0;

const wrapperFor = (rule) => {
  // Recreate @media / @supports ancestors
  const chain = [];
  for (let p = rule.parent; p && p.type !== "root"; p = p.parent) {
    if (p.type === "atrule") chain.unshift(p);
  }
  if (chain.some((a) => /keyframes|font-face/.test(a.name))) return undefined;
  let parent = output;
  for (const a of chain) {
    const clone = postcss.atRule({ name: a.name, params: a.params });
    parent.append(clone);
    parent = clone;
  }
  return parent;
};

for (const css of sources) {
  postcss.parse(css).walkRules((rule) => {
    if (rule.parent.type === "atrule" && /keyframes/.test(rule.parent.name)) return;
    const decls = [];
    rule.each((d) => {
      if (d.type !== "decl" || !COLOR_PROPS.test(d.prop)) return;
      // Copy every colour declaration (flipped or not) so source order is kept
      const v = transformValue(d.value) ?? d.value;
      decls.push(postcss.decl({ prop: d.prop, value: v, important: d.important }));
      if (v !== d.value) flipped++;
    });
    if (!decls.length) return;
    const sels = splitSelectors(rule.selector).map(scope).filter(Boolean);
    if (!sels.length) return;
    const parent = wrapperFor(rule);
    if (!parent) return;
    const r = postcss.rule({ selector: sels.join(",\n") });
    decls.forEach((d) => r.append(d));
    parent.append(r);
    ruleCount++;
  });
}

const header = `/* AUTO-GENERATED by scripts/generate-light-theme.mjs — do not edit by hand.\n   Hand-written light theme fixes live in theme-light.scss. */\n`;
fs.writeFileSync(out, header + output.toString());
console.log(`Wrote ${path.relative(root, out)}: ${ruleCount} rules, ${flipped} colours flipped, ${(fs.statSync(out).size / 1024).toFixed(0)} KB`);
