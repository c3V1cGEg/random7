// Line jumps: where two arrows cross, one of them hops over the other with a small half-circle, so
// crossing lines can be told apart. Browser only: what is saved, sent to agents and exported to
// Visio is the arrow's own curve (`basePath`), never the hops.
//
// Every arrow publishes its curve here. Crossings are found on a flattened copy of each curve (short
// straight pieces, never drawn); the drawn path stays the original curve, cut exactly at the hops
// (a cubic Bézier split at any point is two Béziers that together are the same curve), with an arc
// in between. Which arrow hops: the one running more horizontally at the crossing (as in Visio), and
// if both run alike, the one whose id sorts later, so a crossing always gets exactly one hop.

import { useLayoutEffect, useSyncExternalStore } from "react";

interface XY {
  x: number;
  y: number;
}
/** A cubic piece from `p0` to `p3`. Straight lines are stored as cubics too. */
interface Cubic {
  p0: XY;
  p1: XY;
  p2: XY;
  p3: XY;
}
/** A point of the flattened curve: where it is, which piece and parameter, and its length along the curve. */
interface Sample {
  x: number;
  y: number;
  seg: number;
  t: number;
  s: number;
}
interface Entry {
  d: string;
  curve: Cubic[];
  samples: Sample[];
  box: { x0: number; y0: number; x1: number; y1: number };
}

/** Half the width of a hop. */
export const HOP_RADIUS = 6;
/** No hops this close to an arrow's ends (where arrows leave the same box, and the arrowhead). */
const END_CLEARANCE = 18;

const entries = new Map<string, Entry>();
const listeners = new Set<() => void>();
let version = 0;
const cache = new Map<string, { version: number; d: string }>();

function publish(id: string, d: string) {
  if (entries.get(id)?.d === d) return;
  const curve = parse(d);
  if (curve) entries.set(id, flatten(d, curve));
  else entries.delete(id);
  bump();
}

function withdraw(id: string) {
  if (entries.delete(id)) bump();
}

function bump() {
  version++;
  for (const l of listeners) l();
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** An arrow's own curve, without hops (for exports that must not carry them). */
export const basePath = (id: string): string | undefined => entries.get(id)?.d;

/**
 * Publishes arrow `id`'s curve `d` and returns the path to draw: `d` with hops where it crosses
 * other arrows and is the one to hop, or `d` itself.
 */
export function useJumpedPath(id: string, d: string): string {
  useLayoutEffect(() => publish(id, d), [id, d]);
  useLayoutEffect(() => () => withdraw(id), [id]);
  const jumped = useSyncExternalStore(subscribe, () => jumpedPath(id));
  // Until our own latest curve is published (the first render after a change), draw it as is.
  return entries.get(id)?.d === d && jumped ? jumped : d;
}

/** The hopped path of a published arrow ("" if it has no hops); cached per registry version. */
function jumpedPath(id: string): string {
  const hit = cache.get(id);
  if (hit?.version === version) return hit.d;
  const me = entries.get(id);
  const d = me ? hopped(id, me) : "";
  cache.set(id, { version, d });
  return d;
}

function hopped(id: string, me: Entry): string {
  const at: number[] = [];
  const total = me.samples[me.samples.length - 1].s;
  for (const [otherId, other] of entries) {
    if (otherId === id || !overlaps(me.box, other.box)) continue;
    for (let i = 1; i < me.samples.length; i++) {
      const a = me.samples[i - 1];
      const b = me.samples[i];
      for (let j = 1; j < other.samples.length; j++) {
        const c = other.samples[j - 1];
        const e = other.samples[j];
        const hit = cross(a, b, c, e);
        if (!hit) continue;
        const s = a.s + (b.s - a.s) * hit.u;
        const so = c.s + (e.s - c.s) * hit.v;
        const otherTotal = other.samples[other.samples.length - 1].s;
        if (s < END_CLEARANCE || s > total - END_CLEARANCE || so < END_CLEARANCE || so > otherTotal - END_CLEARANCE) continue;
        // The more horizontal of the two hops; alike (within ~3°), the later id.
        const mine = Math.abs(b.x - a.x) / (Math.hypot(b.x - a.x, b.y - a.y) || 1);
        const theirs = Math.abs(e.x - c.x) / (Math.hypot(e.x - c.x, e.y - c.y) || 1);
        if (Math.abs(mine - theirs) > 0.05 ? mine > theirs : id > otherId) at.push(s);
      }
    }
  }
  if (!at.length) return "";
  // Hops that would overlap become one wider hop.
  at.sort((a, b) => a - b);
  const spans: Array<[number, number]> = [];
  for (const s of at) {
    const last = spans[spans.length - 1];
    if (last && s - HOP_RADIUS <= last[1] + 2) last[1] = Math.max(last[1], s + HOP_RADIUS);
    else spans.push([s - HOP_RADIUS, s + HOP_RADIUS]);
  }
  return build(me, spans.map(([a, b]) => [Math.max(a, 1), Math.min(b, total - 1)]));
}

/** The path with the stretches `spans` (lengths along the curve) replaced by half-circles. */
function build(me: Entry, spans: Array<[number, number]>): string {
  const cuts = spans.flatMap(([a, b]) => [locate(me.samples, a), locate(me.samples, b)]);
  const f = (v: number) => Math.round(v * 10) / 10;
  const pt = (p: XY) => `${f(p.x)},${f(p.y)}`;
  let out = `M ${pt(me.curve[0].p0)}`;
  let cut = 0;
  let inHop = false;
  let hopStart: XY = me.curve[0].p0;
  for (let seg = 0; seg < me.curve.length; seg++) {
    let piece = me.curve[seg];
    let from = 0; // parameter on the original piece where `piece` starts
    while (cut < cuts.length && cuts[cut].seg === seg) {
      const t = (cuts[cut].t - from) / (1 - from || 1);
      const [head, tail] = split(piece, Math.min(Math.max(t, 0), 1));
      if (inHop) {
        const end = head.p3;
        const dir = { x: end.x - hopStart.x, y: end.y - hopStart.y };
        const r = Math.hypot(dir.x, dir.y) / 2;
        // Bulge up; on an upright hop, to the left (a clockwise arc bulges to the left of its direction).
        const bulge = Math.abs(dir.x) > Math.abs(dir.y) * 0.2 ? { x: 0, y: -1 } : { x: -1, y: 0 };
        const sweep = bulge.x * dir.y - bulge.y * dir.x > 0 ? 1 : 0;
        out += ` A ${f(r)},${f(r)} 0 0 ${sweep} ${pt(end)}`;
      } else {
        out += ` C ${pt(head.p1)} ${pt(head.p2)} ${pt(head.p3)}`;
        hopStart = head.p3;
      }
      inHop = !inHop;
      piece = tail;
      from = cuts[cut].t;
      cut++;
    }
    if (!inHop) out += ` C ${pt(piece.p1)} ${pt(piece.p2)} ${pt(piece.p3)}`;
  }
  return out;
}

/** The piece and parameter at length `s` along the curve. */
function locate(samples: Sample[], s: number): { seg: number; t: number } {
  let i = 1;
  while (i < samples.length - 1 && samples[i].s < s) i++;
  const a = samples[i - 1];
  const b = samples[i];
  const k = b.s > a.s ? (s - a.s) / (b.s - a.s) : 0;
  // The first sample of a piece follows the previous piece's end, which is where this piece starts.
  const t0 = a.seg === b.seg ? a.t : 0;
  return { seg: b.seg, t: t0 + (b.t - t0) * k };
}

/** De Casteljau: the piece split at `t` into two pieces that together are the same curve. */
function split(c: Cubic, t: number): [Cubic, Cubic] {
  const l = (a: XY, b: XY) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
  const a = l(c.p0, c.p1);
  const b = l(c.p1, c.p2);
  const e = l(c.p2, c.p3);
  const ab = l(a, b);
  const be = l(b, e);
  const m = l(ab, be);
  return [
    { p0: c.p0, p1: a, p2: ab, p3: m },
    { p0: m, p1: be, p2: e, p3: c.p3 },
  ];
}

function point(c: Cubic, t: number): XY {
  const u = 1 - t;
  const a = u * u * u;
  const b = 3 * u * u * t;
  const e = 3 * u * t * t;
  const g = t * t * t;
  return { x: a * c.p0.x + b * c.p1.x + e * c.p2.x + g * c.p3.x, y: a * c.p0.y + b * c.p1.y + e * c.p2.y + g * c.p3.y };
}

function flatten(d: string, curve: Cubic[]): Entry {
  const samples: Sample[] = [{ ...curve[0].p0, seg: 0, t: 0, s: 0 }];
  curve.forEach((c, seg) => {
    // About one sample per 8px of the piece's control polygon, at least 4.
    const rough = Math.hypot(c.p1.x - c.p0.x, c.p1.y - c.p0.y) + Math.hypot(c.p2.x - c.p1.x, c.p2.y - c.p1.y) + Math.hypot(c.p3.x - c.p2.x, c.p3.y - c.p2.y);
    const n = Math.max(4, Math.min(64, Math.ceil(rough / 8)));
    for (let k = 1; k <= n; k++) {
      const t = k / n;
      const p = point(c, t);
      const prev = samples[samples.length - 1];
      samples.push({ ...p, seg, t, s: prev.s + Math.hypot(p.x - prev.x, p.y - prev.y) });
    }
  });
  const xs = samples.map((p) => p.x);
  const ys = samples.map((p) => p.y);
  return { d, curve, samples, box: { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) } };
}

const overlaps = (a: Entry["box"], b: Entry["box"]) => a.x0 <= b.x1 && b.x0 <= a.x1 && a.y0 <= b.y1 && b.y0 <= a.y1;

/** Where segments a–b and c–e cross, as fractions along each; null if they don't (or run parallel). */
function cross(a: XY, b: XY, c: XY, e: XY): { u: number; v: number } | null {
  const rx = b.x - a.x;
  const ry = b.y - a.y;
  const sx = e.x - c.x;
  const sy = e.y - c.y;
  const den = rx * sy - ry * sx;
  if (Math.abs(den) < 1e-9) return null;
  const qx = c.x - a.x;
  const qy = c.y - a.y;
  const u = (qx * sy - qy * sx) / den;
  const v = (qx * ry - qy * rx) / den;
  // Half-open, so a crossing exactly at a sample point counts once.
  return u >= 0 && u < 1 && v >= 0 && v < 1 ? { u, v } : null;
}

/** Reads the M / L / C / S paths the canvas draws into cubic pieces; null for anything else. */
function parse(d: string): Cubic[] | null {
  const tokens = d.match(/[A-Za-z]|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi) ?? [];
  const curve: Cubic[] = [];
  let at: XY | null = null;
  let i = 0;
  let command = "";
  const num = () => Number(tokens[i++]);
  const pt = (): XY => ({ x: num(), y: num() });
  while (i < tokens.length) {
    if (/^[A-Za-z]$/.test(tokens[i])) command = tokens[i++];
    if (command === "M") {
      if (at) return null; // one stroke only
      at = pt();
      command = "L"; // further pairs after M are lines
    } else if (!at) return null;
    else if (command === "L") {
      const to = pt();
      curve.push({ p0: at, p1: { x: at.x + (to.x - at.x) / 3, y: at.y + (to.y - at.y) / 3 }, p2: { x: at.x + ((to.x - at.x) * 2) / 3, y: at.y + ((to.y - at.y) * 2) / 3 }, p3: to });
      at = to;
    } else if (command === "C") {
      const c: Cubic = { p0: at, p1: pt(), p2: pt(), p3: pt() };
      curve.push(c);
      at = c.p3;
    } else if (command === "S") {
      const prev = curve[curve.length - 1];
      const p1 = prev ? { x: 2 * at.x - prev.p2.x, y: 2 * at.y - prev.p2.y } : at;
      const c: Cubic = { p0: at, p1, p2: pt(), p3: pt() };
      curve.push(c);
      at = c.p3;
    } else return null;
    if (curve.some((c) => !Number.isFinite(c.p3.x) || !Number.isFinite(c.p3.y))) return null;
  }
  return curve.length ? curve : null;
}

/** For tests: the hopped path of `id` among the given arrows. */
export function hopsAmong(paths: Record<string, string>, id: string): string {
  for (const k of [...entries.keys()]) entries.delete(k);
  for (const [k, d] of Object.entries(paths)) publish(k, d);
  return jumpedPath(id);
}
