#!/usr/bin/env python3
"""Documentation-page tool for a Figma "Template" sheet (Design System docs).

Three subcommands:

  audit   read-only health report: placeholders, blocks vs Type count,
          variant matrix, size cells, AI-rule rows, image area
  plan    print the resolved slot IDs (role detection) — check BEFORE writing
  fill    apply a content JSON to the page (needs --content). --dry-run prints
          the operations only.

The page shape it understands is the Hải Vân / CGSI documentation template:
  header · 3 columns (Description | component image | Library) · Highlights ·
  variant library (1 block per Type, 2 rows x N state cells) · Sizes ·
  Usage Guidelines for AI.

Slots are located by STRUCTURE (child counts / frame shapes), never by text,
so it works for any component page that reuses the template.

Usage
  python3 doc_tool.py audit --file-key KEY --session SID --template FRAME_ID
  python3 doc_tool.py plan  --file-key KEY --session SID --template FRAME_ID
  python3 doc_tool.py fill  --file-key KEY --session SID --template FRAME_ID \
                            --content content.json [--dry-run]

Token resolution comes from figma_bridge.py (see its docstring).
"""

import argparse
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import figma_bridge as fb  # noqa: E402

TPL = "__TPL__"

# ---------------------------------------------------------------- role model

ROLES_JS = r"""
async function go(){
  const hex = function (f) { return f && f.color ? ('#' + [f.color.r, f.color.g, f.color.b].map(function (v) { return ('0' + Math.round(v*255).toString(16)).slice(-2); }).join('').toUpperCase()) : null; };
  const tpl = await figma.getNodeByIdAsync(__TPL__);
  if (!tpl) return { error: 'template not found' };
  const texts = function (n) { return n.findAll ? n.findAll(function (x) { return x.type === 'TEXT'; }) : []; };
  const isCell = function (c) { return c.type === 'FRAME' && c.width >= 120 && c.children && c.children.some(function (k) { return k.type === 'INSTANCE'; }); };
  const isGrid = function (k) { return k.type === 'FRAME' && k.children && k.children.some(function (c) { return c.type === 'FRAME' && isCell(c); }) && !k.children.some(function (c) { return c.type === 'INSTANCE'; }); };
  const gridsOf = function (b) { return b.children.filter(isGrid); };

  const isBlock = function (c) { return c.type === 'FRAME' && c.children && c.children.length >= 2 && c.children[0].type === 'FRAME' && texts(c.children[0]).length >= 2 && !isGrid(c) && gridsOf(c).length >= 1; };

  const frameKids = tpl.children.filter(function (c) { return c.type === 'FRAME'; });
  const threeCol = frameKids.filter(function (c) { return c.children.length === 3 && c.children.every(function (k) { return k.type === 'FRAME'; }); })[0] || null;

  const sections = [];
  for (const sec of frameKids) {
    if (!sec.children) continue;
    const blocks = sec.children.filter(isBlock);
    const cols = sec.children.filter(function (c) { return c.type === 'FRAME' && c.children && c.children.length >= 3 && c.children.every(function (k) { return k.type === 'FRAME'; }); });
    sections.push({
      id: sec.id, name: sec.name, y: Math.round(sec.y), h: Math.round(sec.height),
      kind: blocks.length >= 2 ? 'library' : (blocks.length === 1 ? 'sizes' : (cols.length && cols[0] && cols[0].children.every(function (c) { return c.children && c.children.length && c.children[0].type === 'FRAME' && Math.round(c.children[0].width) === 66; }) ? 'highlights' : 'rules')),
      blocks: blocks.map(function (b) {
        const g = gridsOf(b);
        return { id: b.id, title: (texts(b.children[0])[0] || {}).characters || '', rows: g.map(function (x) { return x.children.filter(isCell).length; }) };
      }),
      columns: cols.map(function (c) { return c.id; }),
      textCount: texts(sec).length
    });
  }
  sections.sort(function (a, b) { return a.y - b.y; });
  if (threeCol) for (const s of sections) if (s.id === threeCol.id) s.kind = 'header3col';

  const out = { template: { id: tpl.id, name: tpl.name, size: [Math.round(tpl.width), Math.round(tpl.height)] }, sections: [], threeCol: null };
  out.sections = sections.map(function (s) { return { id: s.id, name: s.name, kind: s.kind, y: s.y, h: s.h, blocks: s.blocks, textCount: s.textCount }; });
  if (threeCol) {
    out.threeCol = { id: threeCol.id, columns: threeCol.children.map(function (c) { return { id: c.id, name: c.name, w: Math.round(c.width) }; }) };
    const imgCol = threeCol.children[1];
    const rect = (imgCol.findAll ? imgCol.findAll(function (n) { return n.type === 'RECTANGLE' || (n.type === 'FRAME' && n.name === 'Rectangle 1'); }) : [])[0];
    out.threeCol.image = rect ? { id: rect.id, fills: (rect.fills || []).map(hex), r: rect.cornerRadius, size: [Math.round(rect.width), Math.round(rect.height)] } : null;
  }
  return out;
}
"""

MATRIX_JS = r"""
async function go(){
  const tpl = await figma.getNodeByIdAsync(__TPL__);
  const texts = function (n) { return n.findAll ? n.findAll(function (x) { return x.type === 'TEXT'; }) : []; };
  const isCell = function (c) { return c.type === 'FRAME' && c.width >= 120 && c.children && c.children.some(function (k) { return k.type === 'INSTANCE'; }); };
  const isGrid = function (k) { return k.type === 'FRAME' && k.children && k.children.some(function (c) { return c.type === 'FRAME' && isCell(c); }) && !k.children.some(function (c) { return c.type === 'INSTANCE'; }); };
  const gridsOf = function (b) { return b.children.filter(isGrid); };
  const isBlock = function (c) { return c.type === 'FRAME' && c.children && c.children.length >= 2 && c.children[0].type === 'FRAME' && texts(c.children[0]).length >= 2 && !isGrid(c) && gridsOf(c).length >= 1; };
  const blocks = [];
  for (const sec of tpl.children) { if (sec.children) for (const c of sec.children) if (isBlock(c)) blocks.push(c); }
  const out = [];
  for (const b of blocks) {
    const title = (texts(b.children[0])[0] || {}).characters || '';
    const rows = gridsOf(b).map(function (g) {
      return g.children.filter(isCell).map(function (cell) {
        const inst = cell.children.filter(function (c) { return c.type === 'INSTANCE'; })[0];
        return inst ? (inst.variantProperties || {}) : null;
      });
    });
    out.push({ id: b.id, title: title, rows: rows });
  }
  const placeholders = tpl.findAll(function (n) { return n.type === 'TEXT'; })
    .filter(function (n) { return /\[AI viết content\]|Mô tả các thuộc tính cực ngắn gọn|Mô tả cách dùng|Viết mô tả cho Library ở đây|Dissable/.test(n.characters); })
    .map(function (n) { return n.characters.slice(0, 80); });
  return { blocks: out, placeholders: placeholders, textCount: tpl.findAll(function (n) { return n.type === 'TEXT'; }).length };
}
"""

# ---------------------------------------------------------------- fill engine

FILL_JS = r"""
async function go(){
  const C = __CONTENT__;
  const DRY = __DRY__;
  const hex = function (h) { const n = parseInt(h.replace('#', ''), 16); return { r: ((n >> 16) & 255) / 255, g: ((n >> 8) & 255) / 255, b: (n & 255) / 255 }; };
  const paint = function (h) { return [{ type: 'SOLID', color: hex(h) }]; };
  for (const f of [{ family: 'Inter', style: 'Regular' }, { family: 'Inter', style: 'Semi Bold' }, { family: 'Be Vietnam', style: 'SemiBold' }]) {
    try { await figma.loadFontAsync(f); } catch (e) {}
  }
  const tpl = await figma.getNodeByIdAsync(__TPL__);
  const log = [];
  const texts = function (n) { return n.findAll ? n.findAll(function (x) { return x.type === 'TEXT'; }) : []; };
  const write = async function (node, s, w) {
    if (!node) { log.push('! missing text node'); return; }
    if (DRY) { log.push('set "' + (node.characters || '').slice(0, 28) + '" -> "' + String(s).slice(0, 48) + '"'); return; }
    const fonts = node.getRangeAllFontNames(0, Math.max(1, node.characters.length));
    if (fonts.length) { try { node.fontName = fonts[0]; } catch (e) {} }
    node.textAutoResize = 'HEIGHT';
    node.resize(w || node.width, node.height);
    node.characters = s;
  };
  const writeTitle = async function (node, s) {
    if (!node) return;
    if (DRY) { log.push('title -> "' + s + '"'); return; }
    node.characters = s;
  };
  const isCell = function (c) { return c.type === 'FRAME' && c.width >= 120 && c.children && c.children.some(function (k) { return k.type === 'INSTANCE'; }); };
  const isGrid = function (k) { return k.type === 'FRAME' && k.children && k.children.some(function (c) { return c.type === 'FRAME' && isCell(c); }) && !k.children.some(function (c) { return c.type === 'INSTANCE'; }); };
  const gridsOf = function (b) { return b.children.filter(isGrid); };
  const isBlock = function (c) { return c.type === 'FRAME' && c.children && c.children.length >= 2 && c.children[0].type === 'FRAME' && texts(c.children[0]).length >= 2 && !isGrid(c) && gridsOf(c).length >= 1; };
  const frameKids = tpl.children.filter(function (c) { return c.type === 'FRAME'; });
  const threeCol = frameKids.filter(function (c) { return c.children.length === 3 && c.children.every(function (k) { return k.type === 'FRAME'; }); })[0];

  const keyCache = {};
  const resolveKeys = function (inst) {
    try {
      const set = inst.mainComponent && inst.mainComponent.parent;
      if (!set || !set.componentPropertyDefinitions) return {};
      if (!keyCache[set.id]) {
        const m = {};
        for (const d of Object.keys(set.componentPropertyDefinitions)) m[d.split('#')[0]] = d;
        keyCache[set.id] = m;
      }
      return keyCache[set.id];
    } catch (e) { return {}; }
  };
  const applyProps = function (inst, props) {
    const m = resolveKeys(inst);
    const out = {};
    for (const k in props) out[m[k] || k] = props[k];
    inst.setProperties(out);
  };

  // 1. Description + Library (3-column block)
  if (threeCol && (C.description || C.library)) {
    if (C.description) {
      const col = threeCol.children[0];
      const t = texts(col);
      if (t[1]) await write(t[1], C.description, 382);
    }
    if (C.library) {
      const col = threeCol.children[2];
      const t = texts(col);
      if (t[1]) await write(t[1], C.library.intro, 382);
      const rows = col.children.filter(function (c) { return c.type === 'FRAME'; });
      const keys = ['style', 'state', 'size'];
      for (let i = 0; i < rows.length && i < 3; i++) {
        const rt = texts(rows[i]);
        const t = (C.library.titles || [])[i];
        if (rt[0] && t) await writeTitle(rt[0], t);
        if (rt[1] && C.library[keys[i]]) await write(rt[1], C.library[keys[i]], 382);
      }
    }
    if (!DRY) for (const c of threeCol.children) { try { c.layoutSizingVertical = 'HUG'; } catch (e) {} }
  }

  // 2. sections in reading order
  const sections = frameKids.filter(function (c) { return c !== threeCol; }).sort(function (a, b) { return a.y - b.y; });
  const blockCount = function (s) { return s.children.filter(isBlock).length; };
  const pick = function (kind) {
    return sections.filter(function (s) {
      const n = blockCount(s);
      if (kind === 'library') return n >= 2;
      if (kind === 'sizes') return n === 1;
      return false;
    })[0];
  };
  let librarySec = pick('library');
  let sizesSec = pick('sizes');
  let overrides = null;
  if (C.ids) {
    const byId = function (id) { return tpl.children.filter(function (c) { return c.id === id; })[0] || null; };
    if (C.ids.library) { const x = byId(C.ids.library); if (x) { librarySec = x; overrides = overrides || {}; } }
    if (C.ids.sizes) { const x = byId(C.ids.sizes); if (x) sizesSec = x; }
  }
  let rulesSec = sections.filter(function (s) { return s !== librarySec && s !== sizesSec; }).pop();
  let highlightsSec = sections.filter(function (s) { return s !== librarySec && s !== sizesSec && s !== rulesSec; }).pop();
  if (C.ids) {
    const byId2 = function (id) { return tpl.children.filter(function (c) { return c.id === id; })[0] || null; };
    if (C.ids.rules) { const x = byId2(C.ids.rules); if (x) rulesSec = x; }
    if (C.ids.highlights) { const x = byId2(C.ids.highlights); if (x) highlightsSec = x; }
  }

  // 3. Highlights
  if (highlightsSec && C.highlights) {
    const head = highlightsSec.children.filter(function (c) { return c.type === 'FRAME' && texts(c).length >= 2; })[0];
    if (head) {
      const t = texts(head);
      await writeTitle(t[0], C.highlights.title);
      await write(t[1], C.highlights.sub, 1750);
    }
    const colsFrame = highlightsSec.children.filter(function (c) { return c.type === 'FRAME' && c !== head && c.children && c.children.length >= 3; })[0];
    if (colsFrame) {
      const items = colsFrame.children.filter(function (c) { return c.type === 'FRAME'; });
      for (let i = 0; i < items.length && i < (C.highlights.items || []).length; i++) {
        const wrap = items[i].children.filter(function (c) { return c.type === 'FRAME'; }).pop();
        const t = texts(wrap);
        await writeTitle(t[0], C.highlights.items[i].title);
        await write(t[1], C.highlights.items[i].body, 509);
      }
    }
  }

  // 4. Library blocks — one per Type
  let cloneCount = 0, removed = 0;
  if (librarySec && C.blocks) {
    if (C.librarySection) {
      const head = librarySec.children.filter(function (c) { return c.type === 'FRAME' && texts(c).length >= 2; })[0];
      if (head) {
        const t = texts(head);
        await writeTitle(t[0], C.librarySection.title);
        await write(t[1], C.librarySection.sub, 1750);
      }
    }
    let blocks = librarySec.children.filter(isBlock);
    while (blocks.length < C.blocks.length) {
      const c = blocks[blocks.length - 1].clone();
      if (!DRY) librarySec.appendChild(c);
      blocks.push(c);
      cloneCount++;
    }
    while (blocks.length > C.blocks.length) {
      const last = blocks.pop();
      if (!DRY) last.remove();
      removed++;
    }
    for (let bi = 0; bi < blocks.length; bi++) {
      const b = blocks[bi];
      const cfg = C.blocks[bi];
      const head = b.children[0];
      const ht = texts(head);
      await writeTitle(ht[0], cfg.title);
      if (ht[1]) await write(ht[1], cfg.desc, 1750);
      const grids = gridsOf(b);
      const pick2 = function (v, key, idx) { if (v === undefined || v === null) return undefined; return Array.isArray(v) ? v[idx] : v[key]; };
      const coerce = function (o) { const r = {}; for (const k in o) { let v = o[k]; if (v === 'true') v = true; else if (v === 'false') v = false; r[k] = v; } return r; };
      for (let g = 0; g < grids.length; g++) {
        const cells = grids[g].children.filter(isCell);
        const rowStates = C.gridStates ? (C.gridStates[g] || []) : (C.states || []);
        for (let ci = 0; ci < cells.length; ci++) {
          const cell = cells[ci];
          const inst = cell.children.filter(function (c) { return c.type === 'INSTANCE'; })[0];
          const stateName = rowStates[ci];
          if (inst && !DRY) {
            const props = Object.assign({}, C.propsBase || {}, (C.rowProps || [])[g] || {}, cfg.props || {});
            if (C.typeKey !== false) props[C.typeKey || 'Type'] = cfg.type;
            if (stateName !== undefined) props[C.stateKey || 'State'] = stateName;
            try { applyProps(inst, coerce(props)); } catch (e) { log.push('! setProperties ' + JSON.stringify(props) + ': ' + e.message); }
            if (C.instanceSizing !== 'FIXED') {
              try { inst.layoutSizingHorizontal = C.instanceSizing || 'HUG'; inst.layoutSizingVertical = 'HUG'; } catch (e) {}
            }
          }
          const wrap = cell.children.filter(function (c) { return c.type === 'FRAME'; })[0];
          const ct = texts(wrap);
          if (ct[0]) await writeTitle(ct[0], pick2(C.stateLabels, stateName, ci) || stateName || '');
          const desc = pick2(cfg.stateDesc, stateName, ci) || pick2(C.stateDesc, stateName, ci);
          if (ct[1] && desc) await write(ct[1], desc);
        }
      }
    }
  }

  // 5. Sizes section
  if (sizesSec && C.sizes) {
    const head = sizesSec.children.filter(function (c) { return c.type === 'FRAME' && texts(c).length >= 2; })[0];
    if (head) {
      const t = texts(head);
      await writeTitle(t[0], C.sizes.sectionTitle);
      await write(t[1], C.sizes.sectionSub, 1750);
    }
    const block = sizesSec.children.filter(isBlock)[0];
    if (block) {
      const ht = texts(block.children[0]);
      await writeTitle(ht[0], C.sizes.blockTitle);
      if (ht[1]) await write(ht[1], C.sizes.blockSub, 1750);
      const grids = gridsOf(block);
      for (let g = 0; g < grids.length && g < 2; g++) {
        const cells = grids[g].children.filter(isCell);
        for (let i = 0; i < cells.length && i < 3; i++) {
          const cfg = C.sizes.rows[g][i];
          const inst = cells[i].children.filter(function (c) { return c.type === 'INSTANCE'; })[0];
          if (inst && !DRY) {
            const sp = Object.assign({}, C.sizes.propsBase || { 'Type': C.sizes.type || C.blocks[0].type, 'State': 'Default' }, (C.sizes.props || [])[g] || {});
            sp[C.sizes.sizeKey || 'Button Size'] = cfg.size;
            for (const k in sp) { if (sp[k] === 'true') sp[k] = true; else if (sp[k] === 'false') sp[k] = false; }
            try { applyProps(inst, sp); } catch (e) { log.push('! size props ' + JSON.stringify(sp) + ': ' + e.message); }
            try { inst.layoutSizingHorizontal = C.sizes.instanceSizing || 'HUG'; inst.layoutSizingVertical = 'HUG'; } catch (e) {}
            const lab = texts(inst)[0];
            if (lab && g === 0 && cfg.label) { lab.textAutoResize = 'WIDTH_AND_HEIGHT'; lab.characters = cfg.label; }
            try { inst.layoutSizingHorizontal = C.sizes.instanceSizing || 'HUG'; inst.layoutSizingVertical = 'HUG'; } catch (e) {}
          }
          const wrap = cells[i].children.filter(function (c) { return c.type === 'FRAME'; })[0];
          const ct = texts(wrap);
          if (ct[0]) await writeTitle(ct[0], cfg.name);
          if (ct[1]) await write(ct[1], cfg.desc);
        }
      }
    }
  }

  // 6. AI rules
  if (rulesSec && C.rules) {
    const head = rulesSec.children.filter(function (c) { return c.type === 'FRAME' && texts(c).length >= 2; })[0];
    if (head) {
      const t = texts(head);
      await writeTitle(t[0], C.rules.title);
      await write(t[1], C.rules.sub, 1750);
    }
    let rows = rulesSec.children.filter(function (c) { return c.type === 'FRAME' && c !== head && texts(c).length >= 2; });
    while (rows.length < C.rules.items.length) {
      const c = rows[rows.length - 1].clone();
      if (!DRY) rulesSec.appendChild(c);
      rows.push(c);
      cloneCount++;
    }
    while (rows.length > C.rules.items.length) {
      const last = rows.pop();
      if (!DRY) last.remove();
      removed++;
    }
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const num = texts(row)[0];
      if (num) await writeTitle(num, String(i + 1));
      const wrap = row.children.filter(function (c) { return c.type === 'FRAME' && texts(c).length >= 2; }).pop();
      const t = texts(wrap);
      await writeTitle(t[0], C.rules.items[i].title);
      await write(t[1], C.rules.items[i].body, 1580);
    }
  }

  // 6b. Layout hygiene: equal columns, fill-height cells, dividers that actually span the row
  if (C.layoutFix !== false && !DRY) {
    const three = tpl.children.filter(function (c) { return c.type === 'FRAME' && c.children && c.children.length === 3 && c.children.every(function (k) { return k.type === 'FRAME'; }); })[0];
    if (three) for (const c of three.children) { try { c.layoutSizingVertical = 'FILL'; } catch (e) {} }
    const lines = tpl.findAll(function (n) { return n.type === 'LINE'; });
    let fixed = 0;
    for (const l of lines) {
      let p = l.parent, inInst = false;
      while (p) { if (p.type === 'INSTANCE') { inInst = true; break; } p = p.parent; }
      if (inInst) continue;
      if (l.parent && l.parent.layoutMode === 'HORIZONTAL') {
        const paint = (l.strokes && l.strokes[0]) ? JSON.parse(JSON.stringify(l.strokes[0])) : { type: 'SOLID', color: { r: 0.85, g: 0.85, b: 0.85 } };
        const idx = Array.prototype.indexOf.call(l.parent.children, l);
        const r = figma.createRectangle();
        l.parent.insertChild(idx, r);
        r.name = 'Divider';
        r.resize(1, 40);
        r.fills = [paint];
        r.strokes = [];
        try { r.layoutSizingHorizontal = 'FIXED'; r.layoutSizingVertical = 'FILL'; } catch (e) {}
        l.remove();
        fixed++;
      }
    }
    if (fixed) log.push('dividers rebuilt: ' + fixed);
    for (const grid of tpl.findAll(isGrid)) {
      for (const c of grid.children) { if (c.type === 'FRAME') { try { c.layoutSizingVertical = 'FILL'; } catch (e) {} } }
    }
  }

  // 7. Icons — semantic swap (Phosphor sets on the icon page)
  if (C.icons && !DRY) {
    let iconMap = null;
    const loadMap = async function () {
      if (iconMap) return iconMap;
      iconMap = {};
      const page = await figma.getNodeByIdAsync(C.icons.page);
      if (page && page.findAll) {
        for (const st of page.findAll(function (n) { return n.type === 'COMPONENT_SET'; })) iconMap[st.name] = st;
      }
      return iconMap;
    };
    const swapIcon = async function (frame, name) {
      const map = await loadMap();
      const set = map[name];
      if (!set) { log.push('! icon set not found: ' + name); return; }
      const old = frame.children.filter(function (c) { return c.type === 'INSTANCE'; })[0];
      if (!old) { log.push('! no instance to swap in ' + frame.name); return; }
      const oldVec = old.findAll(function (n) { return n.type === 'VECTOR'; })[0];
      const oldPaint = oldVec && oldVec.fills && oldVec.fills[0];
      const w = Math.round(old.width), h = Math.round(old.height);
      const reg = (set.children || []).filter(function (c) { return c.type === 'COMPONENT' && (!c.variantProperties || c.variantProperties.Weight === 'Regular'); })[0];
      if (!reg) { log.push('! no Regular variant for ' + name); return; }
      const ni = reg.createInstance();
      frame.appendChild(ni);
      ni.resize(w, h);
      if (oldPaint && oldPaint.type === 'SOLID' && oldPaint.boundVariables && oldPaint.boundVariables.color) {
        const variable = await figma.variables.getVariableByIdAsync(oldPaint.boundVariables.color.id);
        if (variable) {
          const p = figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: oldPaint.color }, 'color', variable);
          for (const v of ni.findAll(function (n) { return n.type === 'VECTOR'; })) v.fills = [p];
        }
      }
      old.remove();
      log.push('icon ' + frame.name + ' -> ' + name + ' ' + w + 'x' + h);
    };
    if (C.icons.highlights && highlightsSec) {
      const cols = highlightsSec.children.filter(function (c) { return c.type === 'FRAME' && c.children && c.children.filter(function (k) { return k.type === 'FRAME'; }).length >= 3; })[0];
      const rows = cols ? cols.children.filter(function (c) { return c.type === 'FRAME' && c.children && c.children[0] && c.children[0].type === 'FRAME'; }) : [];
      for (let i = 0; i < rows.length && i < C.icons.highlights.length; i++) await swapIcon(rows[i].children[0], C.icons.highlights[i]);
    }
    if (C.icons.rules && rulesSec) {
      const rows = rulesSec.children.filter(function (c) { return c.type === 'FRAME' && c.children && c.children[0] && c.children[0].type === 'TEXT' && c.children[1] && c.children[1].type === 'FRAME' && c.children[1].children && c.children[1].children[0] && c.children[1].children[0].type === 'INSTANCE'; });
      for (let i = 0; i < rows.length && i < C.icons.rules.length; i++) await swapIcon(rows[i].children[1], C.icons.rules[i]);
    }
  }

  return { dry: DRY, cloned: cloneCount, removed: removed, ops: log.length, log: log.slice(0, 400) };
}
"""


# ---------------------------------------------------------------- helpers

def call(fk, sid, code, desc):
    ok, txt = fb.use_figma(sid, fk, code, desc)
    txt = (txt or "").strip()
    if txt.startswith('"') and txt.endswith('"'):
        txt = txt[1:-1]
    try:
        return json.loads(txt)
    except Exception:
        return {"raw": txt, "ok": ok}


def js(template_id, body, **kw):
    out = body.replace(TPL, json.dumps(template_id))
    for k, v in kw.items():
        out = out.replace('__%s__' % k.upper(), json.dumps(v, ensure_ascii=False))
    return out


def cmd_audit(a):
    roles = call(a.file_key, a.session, js(a.template, ROLES_JS), 'doc audit · roles')
    matrix = call(a.file_key, a.session, js(a.template, MATRIX_JS), 'doc audit · matrix')
    print(json.dumps({"roles": roles, "matrix": matrix}, ensure_ascii=False, indent=1))
    if "blocks" in matrix:
        print("\n--- summary", file=sys.stderr)
        print("placeholders:", len(matrix.get("placeholders", [])), file=sys.stderr)
        print("blocks:", len(matrix.get("blocks", [])), file=sys.stderr)
        for b in matrix.get("blocks", []):
            first = b["rows"][0][0] if b.get("rows") else None
            print("  %-42s rows=%s first=%s" % (b["title"][:42], [len(r) for r in b["rows"]], (first or {}).get("State")), file=sys.stderr)


def cmd_plan(a):
    roles = call(a.file_key, a.session, js(a.template, ROLES_JS), 'doc plan')
    print(json.dumps(roles, ensure_ascii=False, indent=1))


def cmd_fill(a):
    content = json.load(open(a.content))
    payload = js(a.template, FILL_JS, content=content, dry=bool(a.dry_run))
    res = call(a.file_key, a.session, payload, 'doc fill' + (' (dry)' if a.dry_run else ''))
    print(json.dumps(res, ensure_ascii=False, indent=1)[:12000])


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('cmd', choices=['audit', 'plan', 'fill'])
    p.add_argument('--file-key', required=True)
    p.add_argument('--session', required=True)
    p.add_argument('--template', required=True, help='id of the Template frame')
    p.add_argument('--content', help='content JSON (fill only)')
    p.add_argument('--dry-run', action='store_true')
    a = p.parse_args()
    {'audit': cmd_audit, 'plan': cmd_plan, 'fill': cmd_fill}[a.cmd](a)


if __name__ == '__main__':
    main()
