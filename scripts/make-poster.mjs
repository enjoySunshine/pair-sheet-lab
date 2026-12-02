// Renders the two poster drafts to a single labeled SVG using only the
// layout in src/treemap. Run: node scripts/make-poster.mjs > img/poster.svg
import {layoutPoster} from "../src/index.js";

const SCALE = 7; // 100 x 60 units -> 700 x 420 px per poster
const MARGIN = 70;
const GAP = 90;
const POSTER_W = 100 * SCALE;
const POSTER_H = 60 * SCALE;

const COLORS = {
  1: "#4e79a7",
  2: "#76b7b2",
  3: "#f28e2b",
  4: "#e15759"
};

const f = (x) => (Math.round(x * 10000) / 10000).toFixed(4);

const drafts = [
  {
    title: "初稿 · 权重 6 / 6 / 4 / 4（合计 20）",
    subtitle: "右组竖切：第三块在第四块左边，两块通高",
    weights: {1: 6, 2: 6, 3: 4, 4: 4},
    nodes: layoutPoster({1: 6, 2: 6, 3: 4, 4: 4})
  },
  {
    title: "第二稿（保留）· 权重 10 / 6 / 4 / 2（合计 22）",
    subtitle: "邻居不变：第四块收成通高窄条，宽 9.0909、左缘 90.9091",
    weights: {1: 10, 2: 6, 3: 4, 4: 2},
    nodes: layoutPoster({1: 10, 2: 6, 3: 4, 4: 2})
  }
];

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function rect(n, ox, oy) {
  const x = ox + n.x0 * SCALE;
  const y = oy + n.y0 * SCALE;
  const w = n.width * SCALE;
  const h = n.height * SCALE;
  const narrow = n.width < 14; // too thin for stacked horizontal labels

  const box = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${COLORS[n.id]}" stroke="#fff" stroke-width="2"/>`;

  if (narrow) {
    // Vertical block name inside; dimensions/coordinates outside via leaders.
    const cx = x + w / 2;
    const cy = y + h / 2;
    const labelX = cx + 26;
    return `
    <g>
      ${box}
      <text x="${cx}" y="${cy}" text-anchor="middle" class="block-id" transform="rotate(-90 ${cx} ${cy})">第${n.id}块</text>
      <line x1="${cx}" y1="${cy}" x2="${labelX - 6}" y2="${cy - 26}" class="leader"/>
      <text x="${labelX}" y="${cy - 40}" class="dim-out">宽 ${f(n.width)} · 高 ${f(n.height)}</text>
      <text x="${labelX}" y="${cy - 22}" class="coord-out">左上 (${f(n.x0)}, ${f(n.y0)})</text>
      <text x="${labelX}" y="${cy - 4}" class="coord-out">右下 (${f(n.x1)}, ${f(n.y1)})</text>
    </g>`;
  }

  return `
    <g>
      ${box}
      <text x="${x + w / 2}" y="${y + h / 2 - 8}" text-anchor="middle" class="block-id">第${n.id}块</text>
      <text x="${x + w / 2}" y="${y + h / 2 + 12}" text-anchor="middle" class="dim">宽 ${f(n.width)}</text>
      <text x="${x + w / 2}" y="${y + h / 2 + 30}" text-anchor="middle" class="dim">高 ${f(n.height)}</text>
      <text x="${x + 8}" y="${y + 18}" class="coord">(${f(n.x0)}, ${f(n.y0)})</text>
      <text x="${x + w - 8}" y="${y + h - 8}" text-anchor="end" class="coord">(${f(n.x1)}, ${f(n.y1)})</text>
    </g>`;
}

function axisLabels(ox, oy) {
  // overall canvas dimensions under the frame
  return `
    <text x="${ox + POSTER_W / 2}" y="${oy + POSTER_H + 26}" text-anchor="middle" class="axis">海报宽 100.0000</text>
    <text x="${ox - 40}" y="${oy + POSTER_H / 2}" text-anchor="middle" class="axis" transform="rotate(-90 ${ox - 40} ${oy + POSTER_H / 2})">海报高 60.0000</text>`;
}

const frames = drafts.map((draft, i) => {
  const ox = MARGIN + i * (POSTER_W + GAP);
  const oy = 80;
  const body = draft.nodes.map((n) => rect(n, ox, oy)).join("");
  return `
    <g>
      <text x="${ox}" y="${oy - 44}" class="title">${esc(draft.title)}</text>
      <text x="${ox}" y="${oy - 22}" class="subtitle">${esc(draft.subtitle)}</text>
      <rect x="${ox}" y="${oy}" width="${POSTER_W}" height="${POSTER_H}" fill="none" stroke="#333" stroke-width="1.5"/>
      ${body}
      ${axisLabels(ox, oy)}
    </g>`;
});

const widthTotal = MARGIN + POSTER_W * 2 + GAP + 170;
const heightTotal = 80 + POSTER_H + 70;

process.stdout.write(`<svg xmlns="http://www.w3.org/2000/svg" width="${widthTotal}" height="${heightTotal}" viewBox="0 0 ${widthTotal} ${heightTotal}" font-family="ui-sans-serif, system-ui, 'PingFang SC', 'Microsoft YaHei', sans-serif">
  <style>
    .title { font-size: 20px; font-weight: 700; fill: #1a1a1a; }
    .subtitle { font-size: 14px; fill: #555; }
    .block-id { font-size: 18px; font-weight: 700; fill: #fff; }
    .dim { font-size: 13px; fill: #fff; }
    .coord { font-size: 11px; fill: rgba(255,255,255,0.85); }
    .dim-out { font-size: 13px; font-weight: 700; fill: #1a1a1a; }
    .coord-out { font-size: 11px; fill: #555; }
    .leader { stroke: #333; stroke-width: 1; }
    .axis { font-size: 13px; fill: #333; font-weight: 600; }
  </style>
  <rect width="100%" height="100%" fill="#fafafa"/>
  ${frames.join("\n")}
</svg>
`);
