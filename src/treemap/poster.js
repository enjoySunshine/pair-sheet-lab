import hierarchy from "../hierarchy/index.js";
import treemap from "./index.js";
import fixedDirection from "./fixedDirection.js";
import sliceDice from "./sliceDice.js";

export var POSTER_WIDTH = 100;
export var POSTER_HEIGHT = 60;

// Four blocks in two groups. The split direction lives on every internal
// node, so it is part of the topology and survives weight changes:
//   root  -> dice  : the left group stands beside the right group;
//   left  -> slice : block 1 is stacked over block 2;
//   right -> dice  : block 3 always stands to the left of block 4 (two
//                    full-height columns), never one above the other.
export function posterData() {
  return {
    name: "poster",
    split: "dice",
    children: [
      {
        name: "left",
        split: "slice",
        children: [{name: "1"}, {name: "2"}]
      },
      {
        name: "right",
        split: "dice",
        children: [{name: "3"}, {name: "4"}]
      }
    ]
  };
}

function rootWithWeights(weights) {
  return hierarchy(posterData())
    .sum(function(d) {
      return +weights[d.name] || 0;
    })
    .sort(function(a, b) {
      return a.data.name < b.data.name ? -1 : a.data.name > b.data.name ? 1 : 0;
    });
}

function geometry(root) {
  return root.leaves().map(function(d) {
    return {
      id: d.data.name,
      x0: d.x0,
      y0: d.y0,
      x1: d.x1,
      y1: d.y1,
      width: d.x1 - d.x0,
      height: d.y1 - d.y0,
      area: (d.x1 - d.x0) * (d.y1 - d.y0)
    };
  });
}

// The kept draft: fixed split directions, so neighbors are identical to the
// previous draft even after weights change.
export function layoutPoster(weights) {
  var root = treemap()
    .tile(fixedDirection)
    .size([POSTER_WIDTH, POSTER_HEIGHT])(rootWithWeights(weights));
  return geometry(root);
}

// A from-scratch re-cut using depth-alternating sliceDice. With an even leaf
// depth this flips the right group from columns (dice) to rows (slice),
// moving block 4 underneath block 3. Returned only for comparison.
export function recutPoster(weights) {
  var root = treemap()
    .tile(sliceDice)
    .size([POSTER_WIDTH, POSTER_HEIGHT])(rootWithWeights(weights));
  return geometry(root);
}
