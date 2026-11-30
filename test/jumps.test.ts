import { test } from "node:test";
import assert from "node:assert/strict";
import { hopsAmong } from "../client/src/jumps.ts";

const H = "M 0,100 L 200,100"; // horizontal
const V = "M 100,0 L 100,200"; // vertical

test("where two arrows cross, the more horizontal one hops over the other with a half-circle", () => {
  const h = hopsAmong({ h: H, v: V }, "h");
  assert.match(h, /^M 0,100 C .* 94,100 A 6,6 0 0 1 106,100 C .* 200,100$/, h);
  assert.equal(hopsAmong({ h: H, v: V }, "v"), "", "the other one is drawn as it is");
});

test("hops keep the rest of the curve exactly; ends, parallel lines and lone arrows get none", () => {
  const curve = "M 0,0 C 100,0 100,200 200,200";
  const across = "M 0,150 L 200,50";
  const d = hopsAmong({ curve, across }, "across") || hopsAmong({ curve, across }, "curve");
  assert.ok(d.includes(" A "), "one of them hops");
  assert.equal((d.match(/ A /g) ?? []).length, 1);
  assert.equal(hopsAmong({ a: "M 0,0 L 100,0", b: "M 0,0 L 0,100" }, "a"), "", "arrows leaving the same point");
  assert.equal(hopsAmong({ a: "M 0,0 L 100,0", b: "M 0,10 L 100,10" }, "a"), "");
  assert.equal(hopsAmong({ a: H }, "a"), "");
});

test("two crossings close together become one wider hop; far apart, two hops", () => {
  const near = hopsAmong({ h: H, v1: "M 100,0 L 100,200", v2: "M 105,0 L 105,200" }, "h");
  assert.equal((near.match(/ A /g) ?? []).length, 1, near);
  const far = hopsAmong({ h: H, v1: "M 60,0 L 60,200", v2: "M 140,0 L 140,200" }, "h");
  assert.equal((far.match(/ A /g) ?? []).length, 2, far);
});

test("an upright hop bulges left; S pieces are read like the canvas draws them", () => {
  const x = { a: "M 90,0 L 110,200", b: "M 110,0 L 90,200" };
  assert.equal(hopsAmong(x, "a"), "", "as upright as each other: the later id hops");
  assert.match(hopsAmong(x, "b"), / A 6,6 0 0 0 /, "sweep 0 going down = bulges left");
  const s = hopsAmong({ loop: "M 0,100 C 50,100 50,100 100,100 S 150,100 200,100", v: V }, "loop");
  assert.match(s, / A 6(\.\d)?,6(\.\d)? 0 0 1 10[56](\.\d)?,100 C/);
});
