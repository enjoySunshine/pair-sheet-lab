import assert from "node:assert";
import {it} from "vitest";
import {treemapFixedDirection} from "d3-hierarchy";
import {round} from "./round.js";

it("treemapFixedDirection(parent, ...) slices when node.data.split is slice", () => {
  const tile = treemapFixedDirection;
  const root = {
    data: {split: "slice"},
    value: 24,
    children: [
      {value: 6, data: {}},
      {value: 6, data: {}},
      {value: 4, data: {}},
      {value: 3, data: {}},
      {value: 2, data: {}},
      {value: 2, data: {}},
      {value: 1, data: {}}
    ]
  };
  tile(root, 0, 0, 6, 4);
  assert.deepStrictEqual(root.children.map(round), [
    {x0: 0.00, x1: 6.00, y0: 0.00, y1: 1.00},
    {x0: 0.00, x1: 6.00, y0: 1.00, y1: 2.00},
    {x0: 0.00, x1: 6.00, y0: 2.00, y1: 2.67},
    {x0: 0.00, x1: 6.00, y0: 2.67, y1: 3.17},
    {x0: 0.00, x1: 6.00, y0: 3.17, y1: 3.50},
    {x0: 0.00, x1: 6.00, y0: 3.50, y1: 3.83},
    {x0: 0.00, x1: 6.00, y0: 3.83, y1: 4.00}
  ]);
});

it("treemapFixedDirection(parent, ...) dices when node.data.split is dice", () => {
  const tile = treemapFixedDirection;
  const root = {
    data: {split: "dice"},
    value: 24,
    children: [
      {value: 6, data: {}},
      {value: 6, data: {}},
      {value: 4, data: {}},
      {value: 3, data: {}},
      {value: 2, data: {}},
      {value: 2, data: {}},
      {value: 1, data: {}}
    ]
  };
  tile(root, 0, 0, 4, 6);
  assert.deepStrictEqual(root.children.map(round), [
    {x0: 0.00, x1: 1.00, y0: 0.00, y1: 6.00},
    {x0: 1.00, x1: 2.00, y0: 0.00, y1: 6.00},
    {x0: 2.00, x1: 2.67, y0: 0.00, y1: 6.00},
    {x0: 2.67, x1: 3.17, y0: 0.00, y1: 6.00},
    {x0: 3.17, x1: 3.50, y0: 0.00, y1: 6.00},
    {x0: 3.50, x1: 3.83, y0: 0.00, y1: 6.00},
    {x0: 3.83, x1: 4.00, y0: 0.00, y1: 6.00}
  ]);
});

it("treemapFixedDirection(parent, ...) falls back to dice when split is missing", () => {
  const tile = treemapFixedDirection;
  const root = {
    data: {},
    value: 12,
    children: [{value: 4, data: {}}, {value: 8, data: {}}]
  };
  tile(root, 0, 0, 12, 5);
  assert.deepStrictEqual(root.children.map(round), [
    {x0: 0.00, x1: 4.00, y0: 0.00, y1: 5.00},
    {x0: 4.00, x1: 12.00, y0: 0.00, y1: 5.00}
  ]);
});
