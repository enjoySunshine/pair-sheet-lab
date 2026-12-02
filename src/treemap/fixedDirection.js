import dice from "./dice.js";
import slice from "./slice.js";

// A topology-preserving tile: the split direction is read from each node's
// own data instead of alternating with depth (as treemapSliceDice does).
// Because the direction is attached to the node, editing a leaf's value only
// resizes rectangles; neighbors and split directions never change.
//
// node.data.split === "slice" splits horizontally into stacked rows,
// node.data.split === "dice"  splits vertically into side-by-side columns,
// anything else (including missing data) falls back to "dice".
export default function(parent, x0, y0, x1, y1) {
  var data = parent.data,
      split = data && data.split;
  (split === "slice" ? slice : dice)(parent, x0, y0, x1, y1);
}
