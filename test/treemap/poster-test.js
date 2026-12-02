import assert from "node:assert";
import {it} from "vitest";
import {
  POSTER_WIDTH,
  POSTER_HEIGHT,
  layoutPoster,
  recutPoster
} from "d3-hierarchy";

const f = (x) => Math.round(x * 10000) / 10000;
const byId = (nodes) => Object.fromEntries(nodes.map((d) => [d.id, d]));

// Assert every coordinate/dimension against the values in the narrative.
function expectRect(nodes, id, x0, y0, x1, y1, width, height) {
  const d = byId(nodes)[id];
  assert.ok(d, `block ${id} exists`);
  assert.strictEqual(f(d.x0), x0, `block ${id} x0`);
  assert.strictEqual(f(d.y0), y0, `block ${id} y0`);
  assert.strictEqual(f(d.x1), x1, `block ${id} x1`);
  assert.strictEqual(f(d.y1), y1, `block ${id} y1`);
  assert.strictEqual(f(d.width), width, `block ${id} width`);
  assert.strictEqual(f(d.height), height, `block ${id} height`);
}

function expectTotalArea(nodes, expected) {
  const total = nodes.reduce((sum, d) => sum + d.area, 0);
  assert.ok(Math.abs(total - expected) < 1e-9, `area total ${total} != ${expected}`);
}

it("poster is 100 x 60 (area 6000)", () => {
  assert.strictEqual(POSTER_WIDTH, 100);
  assert.strictEqual(POSTER_HEIGHT, 60);
});

it("draft 1 (weights 6,6,4,4): two stacked rows on the left, two full-height columns on the right", () => {
  const nodes = layoutPoster({1: 6, 2: 6, 3: 4, 4: 4});
  expectRect(nodes, "1", 0, 0, 60, 30, 60, 30);
  expectRect(nodes, "2", 0, 30, 60, 60, 60, 30);
  expectRect(nodes, "3", 60, 0, 80, 60, 20, 60);
  expectRect(nodes, "4", 80, 0, 100, 60, 20, 60);
  for (const d of nodes) assert.strictEqual(f(d.area), 1800 * (+d.id <= 2) + 1200 * (+d.id > 2));
  expectTotalArea(nodes, 6000);

  // block 3 stands left of block 4, not above it
  const n = byId(nodes);
  assert.strictEqual(n["3"].x1, n["4"].x0);
  assert.strictEqual(n["3"].y0, 0);
  assert.strictEqual(n["4"].y1, 60);
});

it("draft 2 KEPT (weights 10,6,4,2): neighbors are unchanged and block 4 stays a full-height strip", () => {
  const nodes = layoutPoster({1: 10, 2: 6, 3: 4, 4: 2});
  expectRect(nodes, "1", 0, 0, 72.7273, 37.5, 72.7273, 37.5);
  expectRect(nodes, "2", 0, 37.5, 72.7273, 60, 72.7273, 22.5);
  expectRect(nodes, "3", 72.7273, 0, 90.9091, 60, 18.1818, 60);
  expectRect(nodes, "4", 90.9091, 0, 100, 60, 9.0909, 60);

  const n = byId(nodes);
  // same neighbor relations as draft 1
  assert.strictEqual(n["1"].x1, n["2"].x1); // left column shares its right edge
  assert.strictEqual(n["1"].y1, n["2"].y0); // block 1 still over block 2
  assert.strictEqual(n["3"].x1, n["4"].x0); // block 3 still left of block 4
  assert.strictEqual(n["4"].y0, 0);
  assert.strictEqual(n["4"].y1, 60); // block 4 keeps full height
  assert.strictEqual(f(n["3"].width), 18.1818);
  assert.strictEqual(f(n["4"].width), 9.0909);
  assert.ok(Math.abs(n["3"].width - 2 * n["4"].width) < 1e-9); // widths are 2:1

  // areas follow weights over total 22
  assert.strictEqual(f(n["1"].area), 2727.2727);
  assert.strictEqual(f(n["2"].area), 1636.3636);
  assert.strictEqual(f(n["3"].area), 1090.9091);
  assert.strictEqual(f(n["4"].area), 545.4545);
  assert.ok(Math.abs(n["1"].area + n["2"].area - 4363.6364) < 0.001);
  assert.ok(Math.abs(n["3"].area + n["4"].area - 1636.3636) < 0.001);
  expectTotalArea(nodes, 6000);

  // width bookkeeping: block 4 width 20 -> 9.0909; right column 40 -> 27.2727
  // and left column 60 -> 72.7273, the 12.7273 removed on the right added to the left.
  assert.ok(Math.abs(n["4"].width - 9.0909) < 1e-4);
  assert.ok(Math.abs((n["3"].x1 - n["3"].x0) + (n["4"].x1 - n["4"].x0) - 27.2727) < 1e-3);
  assert.ok(Math.abs(n["1"].x1 - 72.7273) < 1e-4);
  assert.ok(Math.abs((72.7273 - 60) - (40 - 27.2727)) < 1e-3);
  // height bookkeeping: block 1 grows by 7.5 while block 2 shrinks by 7.5
  assert.ok(Math.abs((n["1"].height - 30) - 7.5) < 1e-9);
  assert.ok(Math.abs((30 - n["2"].height) - 7.5) < 1e-9);
});

it("draft 2 RECUT (depth-alternating sliceDice): block 4 instead moves under block 3", () => {
  const nodes = recutPoster({1: 10, 2: 6, 3: 4, 4: 2});
  expectRect(nodes, "1", 0, 0, 72.7273, 37.5, 72.7273, 37.5);
  expectRect(nodes, "2", 0, 37.5, 72.7273, 60, 72.7273, 22.5);
  expectRect(nodes, "3", 72.7273, 0, 100, 40, 27.2727, 40);
  expectRect(nodes, "4", 72.7273, 40, 100, 60, 27.2727, 20);

  const n = byId(nodes);
  // same area as the kept draft, but a different shape
  assert.strictEqual(f(n["4"].area), 545.4545);
  assert.strictEqual(f(n["4"].width), 27.2727);
  assert.strictEqual(f(n["4"].height), 20);
  assert.strictEqual(f(n["4"].x0), 72.7273);
  expectTotalArea(nodes, 6000);
});

it("kept and recut drafts give block 4 the same area but different geometry", () => {
  const weights = {1: 10, 2: 6, 3: 4, 4: 2};
  const kept = byId(layoutPoster(weights))["4"];
  const recut = byId(recutPoster(weights))["4"];
  assert.ok(Math.abs(kept.area - recut.area) < 1e-9);
  assert.notStrictEqual(f(kept.width), f(recut.width));
  assert.notStrictEqual(f(kept.height), f(recut.height));
  assert.strictEqual(f(kept.width * kept.height), f(545.4545));
  assert.strictEqual(f(recut.width * recut.height), f(545.4545));
});
