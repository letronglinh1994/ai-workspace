#!/usr/bin/env python3
"""Create (or re-sync) the DARK twin of a documentation page.

A dark doc is never re-drawn: it is a clone of the light frame with the
`Themes` variable mode pinned to `Dark` on the clone itself. Every paint in the
doc is token-bound, so the twin flips by itself; only the illustration area
(`#1E1E1E`, fixed) and the brand mark (image) stay as they are.

Usage
  python3 doc_dark.py --file-key KEY --session SID --doc 8231:149574
  python3 doc_dark.py --file-key KEY --session SID --page 2035:2186
  python3 doc_dark.py ... --page 2035:2186 --fresh      # rebuild every twin

Behaviour
  * twin name  = "<light name> · Dark"
  * twin pos   = right of the light frame, same y (gap 120)
  * idempotent = an existing twin is re-pinned to Dark and repositioned, never
    duplicated; `--fresh` deletes and re-clones it (use after re-filling the
    light doc, so the twin cannot drift)
  * `sync.ok` is false when instance / text counts differ from the light frame —
    that means the twin is stale, re-run with `--fresh`
"""

import argparse
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import figma_bridge as fb  # noqa: E402

JS = r"""
async function go(){
  const DOCS = __DOCS__, PAGE = __PAGE__, GAP = __GAP__, FRESH = __FRESH__;
  const THEMES = __THEMES__, DARK = __DARK__;
  const log = [], out = [];

  const targets = [];
  if (DOCS.length) {
    for (const id of DOCS) { const n = await figma.getNodeByIdAsync(id); if (n) targets.push(n); else log.push('missing doc ' + id); }
  } else if (PAGE) {
    const page = await figma.getNodeByIdAsync(PAGE);
    if (!page) return { error: 'page not found' };
    for (const c of page.children) {
      if (c.type === 'FRAME' && /^Document · /.test(c.name) && !/ · Dark$/.test(c.name)) targets.push(c);
    }
  }
  if (!targets.length) return { error: 'no docs resolved', log: log };

  const hex = function (f) { return f && f.color ? '#' + [f.color.r, f.color.g, f.color.b].map(function (x) { return ('0' + Math.round(x*255).toString(16)).slice(-2); }).join('') : (f ? f.type : 'none'); };
  const stats = function (n) {
    const all = n.findAll(function () { return true; });
    let paints = 0, bound = 0;
    for (const x of all) {
      const ps = [];
      (x.fills || []).forEach(function (f) { ps.push(f); });
      (x.strokes || []).forEach(function (f) { ps.push(f); });
      for (const f of ps) { if (!f || f.visible === false) continue; paints++; if ((f.boundVariables || {}).color) bound++; }
    }
    return {
      instances: n.findAll(function (x) { return x.type === 'INSTANCE'; }).length,
      texts: n.findAll(function (x) { return x.type === 'TEXT'; }).length,
      paints: paints, bound: bound
    };
  };

  for (const doc of targets) {
    const page = doc.parent;
    const name = doc.name + ' · Dark';
    let twin = page.children.filter(function (c) { return c.type === 'FRAME' && c.name === name; })[0];
    if (twin && FRESH) { twin.remove(); log.push('removed ' + name + ' ' + twin.id); twin = null; }
    if (!twin) {
      twin = doc.clone();
      page.appendChild(twin);
      twin.name = name;
      log.push('cloned ' + doc.id + ' -> ' + twin.id);
    } else {
      log.push('reuse ' + twin.id);
    }
    twin.x = Math.round(doc.x + doc.width + GAP);
    twin.y = doc.y;
    twin.setExplicitVariableModeForCollection(THEMES, DARK);

    const a = stats(doc), b = stats(twin);
    out.push({
      doc: doc.id, name: doc.name, size: [Math.round(doc.width), Math.round(doc.height)],
      twin: twin.id, twinName: twin.name, twinPos: [Math.round(twin.x), Math.round(twin.y)],
      mode: (twin.explicitVariableModes || {})[THEMES], root: hex((twin.fills || [])[0]),
      light: a, dark: b,
      sync: { ok: a.instances === b.instances && a.texts === b.texts && Math.round(doc.width) === Math.round(twin.width) && Math.round(doc.height) === Math.round(twin.height) }
    });
  }
  return { docs: out, log: log };
}
"""


def js(value):
    return json.dumps(value, ensure_ascii=False)


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('--file-key', required=True)
    p.add_argument('--session', required=True)
    p.add_argument('--doc', action='append', default=[], help='light doc frame id (repeatable)')
    p.add_argument('--page', help='process every "Document · …" frame on this page')
    p.add_argument('--gap', type=float, default=120)
    p.add_argument('--themes', default='VariableCollectionId:8024:1931')
    p.add_argument('--dark', default='8024:11')
    p.add_argument('--fresh', action='store_true')
    a = p.parse_args()

    code = (JS.replace('__DOCS__', js(a.doc)).replace('__PAGE__', js(a.page or ''))
              .replace('__GAP__', str(a.gap)).replace('__FRESH__', 'true' if a.fresh else 'false')
              .replace('__THEMES__', js(a.themes)).replace('__DARK__', js(a.dark)))
    ok, txt = fb.use_figma(a.session, a.file_key, code, 'doc_dark ' + (a.page or ','.join(a.doc)))
    try:
        data = json.loads(txt)
    except Exception:
        print((txt or '').strip()[:2000])
        sys.exit(1 if not ok else 0)

    for d in data.get('docs', []):
        print(f"{d['name']}  ->  {d['twinName']} {d['twin']}  at {d['twinPos'][0]},{d['twinPos'][1]}")
        print(f"   size {d['size'][0]}x{d['size'][1]} · mode {'Dark' if d['mode'] == a.dark else d['mode']} · root {d['root']}"
              f" · paints {d['dark']['bound']}/{d['dark']['paints']} bound")
        print(f"   sync {'OK' if d['sync']['ok'] else 'STALE — re-run with --fresh'}"
              f" (instances {d['light']['instances']}/{d['dark']['instances']}, texts {d['light']['texts']}/{d['dark']['texts']})")
    for line in data.get('log', []):
        print(' -', line)


if __name__ == '__main__':
    main()
