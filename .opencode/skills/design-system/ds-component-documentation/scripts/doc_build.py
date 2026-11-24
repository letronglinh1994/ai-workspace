#!/usr/bin/env python3
"""Clone the documentation template for another component and lay out its grid.

Only *geometry*: blocks (1 per axis value), grids (rows) per block, cells per
row, plus real instances of the target component set. All text and all variant
properties come afterwards from `doc_tool.py fill --content …`, so the same
content JSON stays the single source of truth.

Usage
  python3 doc_build.py --page 2035:2188 --name "Document · Tag" \
      --set 2062:96 --blocks 3 --grids 4 --cells 9 [--x 0 --y 1300] \
      [--sizing HUG] [--no-sizes] [--base 8253:597]

Notes
  --set       id of a COMPONENT_SET (instances are created from its default variant)
  --base      documentation frame to clone (default: Document · Multi Select)
  --no-sizes  delete the "Các kích thước" section (when size is a row axis instead)
"""

import argparse
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import figma_bridge as fb  # noqa: E402

JS = r"""
async function go(){
  const PAGE = __PAGE__, NAME = __NAME__, SET = __SET__;
  const BLOCKS = __BLOCKS__, GRIDS = __GRIDS__, CELLS = __CELLS__;
  const SIZING = __SIZING__, NO_SIZES = __NO_SIZES__, BASE = __BASE__, FRESH = __FRESH__;
  const X = __X__, Y = __Y__;
  const log = [];

  const page = await figma.getNodeByIdAsync(PAGE);
  const set = await figma.getNodeByIdAsync(SET);
  if (!page || !set) return { error: 'page or set not found' };

  const isCell = function (c) { return c.type === 'FRAME' && c.width >= 120 && c.children && c.children.some(function (k) { return k.type === 'INSTANCE'; }); };
  const isGrid = function (k) { return k.type === 'FRAME' && k.children && k.children.some(function (c) { return c.type === 'FRAME' && isCell(c); }) && !k.children.some(function (c) { return c.type === 'INSTANCE'; }); };
  const isBlock = function (c) { return c.type === 'FRAME' && c.children && c.children.length >= 2 && c.children[0].type === 'FRAME' && (c.children[0].findAll ? c.children[0].findAll(function (x) { return x.type === 'TEXT'; }).length >= 2 : false) && !isGrid(c) && c.children.filter(isGrid).length >= 1; };

  let doc = page.children.filter(function (c) { return c.type === 'FRAME' && c.name === NAME; })[0];
  if (doc && FRESH) { doc.remove(); doc = null; log.push('removed old ' + NAME); }
  const justCloned = !doc;
  if (!doc) {
    const src = await figma.getNodeByIdAsync(BASE);
    doc = src.clone();
    page.appendChild(doc);
    doc.name = NAME;
    doc.x = X; doc.y = Y;
    log.push('cloned from ' + BASE + ' -> ' + doc.id);
  } else {
    log.push('reuse ' + doc.id);
  }

  // drop the sizes section when size is already a row axis
  if (NO_SIZES && justCloned) {
    const sec = doc.children.filter(function (c) { return c.type === 'FRAME' && c.children && c.children.filter(isBlock).length === 1; })[0];
    if (sec) { sec.remove(); log.push('sizes section removed'); }
  }

  const lib = doc.children.filter(function (c) { return c.type === 'FRAME' && c.children && c.children.some(isBlock); })[0];
  let blocks = lib.children.filter(isBlock);
  while (blocks.length > BLOCKS) { blocks.pop().remove(); blocks = lib.children.filter(isBlock); }
  while (blocks.length < BLOCKS) { const c = blocks[blocks.length - 1].clone(); lib.appendChild(c); blocks = lib.children.filter(isBlock); }
  log.push('blocks=' + blocks.length);

  for (const bl of blocks) {
    let grids = bl.children.filter(isGrid);
    while (grids.length > GRIDS) { grids.pop().remove(); grids = bl.children.filter(isGrid); }
    while (grids.length < GRIDS) { const c = grids[grids.length - 1].clone(); bl.appendChild(c); grids = bl.children.filter(isGrid); }
    for (const grid of grids) {
      let cells = grid.children.filter(isCell);
      while (cells.length > CELLS) { cells.pop().remove(); cells = grid.children.filter(isCell); }
      // keep one divider fewer than the cells
      let dividers = grid.children.filter(function (c) { return c.name === 'Divider' || c.type === 'LINE'; });
      while (dividers.length > CELLS - 1) { dividers.pop().remove(); dividers = grid.children.filter(function (c) { return c.name === 'Divider' || c.type === 'LINE'; }); }
      while (grid.children.filter(isCell).length < CELLS) {
        const cs = grid.children.filter(isCell);
        const clone = cs[cs.length - 1].clone();
        grid.appendChild(clone);
        const dvs = grid.children.filter(function (c) { return c.name === 'Divider' || c.type === 'LINE'; });
        if (dvs.length) {
          const dv = dvs[dvs.length - 1].clone();
          grid.insertChild(Array.prototype.indexOf.call(grid.children, clone), dv);
        }
      }
      // swap every cell instance for one of the target set
      for (const cell of grid.children.filter(isCell)) {
        const old = cell.children.filter(function (c) { return c.type === 'INSTANCE'; })[0];
        const ni = set.children[0].createInstance();
        if (old) { cell.insertChild(Array.prototype.indexOf.call(cell.children, old), ni); old.remove(); }
        else cell.insertChild(0, ni);
        try { ni.layoutSizingHorizontal = SIZING; ni.layoutSizingVertical = 'HUG'; } catch (e) {}
      }
    }
  }
  const secs = doc.children.map(function (c) { const bl = c.children ? c.children.filter(isBlock).length : 0; return { id: c.id, name: c.name, blocks: bl, h: Math.round(c.height) }; });
  return { doc: doc.id, name: doc.name, size: [Math.round(doc.width), Math.round(doc.height)], blocks: blocks.length, grids: blocks.map(function (b) { return b.children.filter(isGrid).length; }), sections: secs, log: log };
}
"""


def js(value):
    return json.dumps(value, ensure_ascii=False)


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('--file-key', required=True)
    p.add_argument('--session', required=True)
    p.add_argument('--page', required=True)
    p.add_argument('--name', required=True)
    p.add_argument('--set', required=True)
    p.add_argument('--blocks', type=int, required=True)
    p.add_argument('--grids', type=int, required=True)
    p.add_argument('--cells', type=int, required=True)
    p.add_argument('--sizing', default='FILL')
    p.add_argument('--no-sizes', action='store_true')
    p.add_argument('--base', default='8253:597')
    p.add_argument('--fresh', action='store_true')
    p.add_argument('--x', type=float, default=0)
    p.add_argument('--y', type=float, default=1300)
    a = p.parse_args()

    code = (JS.replace('__PAGE__', js(a.page)).replace('__NAME__', js(a.name)).replace('__SET__', js(a.set))
              .replace('__BLOCKS__', str(a.blocks)).replace('__GRIDS__', str(a.grids)).replace('__CELLS__', str(a.cells))
              .replace('__SIZING__', js(a.sizing)).replace('__FRESH__', 'true' if a.fresh else 'false').replace('__NO_SIZES__', 'true' if a.no_sizes else 'false')
              .replace('__BASE__', js(a.base)).replace('__X__', str(a.x)).replace('__Y__', str(a.y)))
    ok, txt = fb.use_figma(a.session, a.file_key, code, 'doc_build ' + a.name)
    print((txt or '').strip()[:2000])


if __name__ == '__main__':
    main()
