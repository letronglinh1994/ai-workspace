---
name: flows-figmadesign
description: "Dựng workflow / user flow trong file Figma Design. Hai chế độ: (A) BOARD BẰNG COMPONENT CÓ SẴN — dùng Task Card, Avatar AI/Human, Role chip, connector master của file, dựng board 5 phase có legend (style đã duyệt); (B) MERMAID AUTO-LAYOUT — sinh frame/text/vector từ Mermaid khi file chưa có kit. Use when the user asks to draw, wire up, connect, or update a user flow, screen flow, decision tree, state machine, architecture map, workflow board, or ERD inside a .figma DESIGN file, or wants arrows between existing screens. Triggers: 'vẽ flow', 'nối flow', 'flows', 'workflow board', 'sơ đồ màn hình', 'luồng từ màn A sang màn B', 'Mermaid to Figma Design'."
---

# flows-figmadesign

Dựng flow trong file Figma Design, **không dùng FigJam**.

## Chọn cách dựng (đọc trước)

| Chế độ | Dùng khi | File |
|---|---|---|
| **A — Board bằng component** (ưu tiên) | File đã có flow kit: Task Card, Avatar `Role=AI/Human`, Role chip, connector master | [`references/workflow-board-kit.md`](./references/workflow-board-kit.md) |
| **B — Mermaid auto-layout** | File chưa có kit, cần nhanh, hoặc diagram kỹ thuật (state machine, ERD) | phần dưới của file này |

Quy tắc: **có kit thì luôn dùng A.** Không vẽ lại card bằng rectangle khi file đã có component; không tự tạo connector khi đã có connector mẫu.

Chế độ A tóm tắt: 5 cột `Section/Phase` (584 rộng, cách 310) · header board 256 có legend · Container Task 444×476 / Checkpoint 444×78 / Gate 444×192 · Task Card 7 field · AI task ring **Blue `#4E8CE0`**, Human xám, PASS `#4ECB71`, FAIL `#CB4E4E`, optional `#8C8A88` nét đứt · connector clone từ master, label ngắn (`Gửi Brief`, `APPROVED`, `PASS`, `Fail`). Chi tiết + checklist: reference ở trên.

---

Mermaid in, **native Figma Design layers** out. No FigJam, no third-party renderer:
the script parses the Mermaid subset, lays the graph out, and executes `use_figma`
code that creates frames, applies the file's own text styles, and draws vector
edges with arrowheads.

This is the Design sibling of `figma-generate-diagram` (which only targets
FigJam through the hosted `generate_diagram` tool). Keep both installed:
use the FigJam skill for throwaway thinking diagrams, this one when the diagram
must live in a design file and follow the design system.

## Contract / preconditions

| Need | Why |
|---|---|
| `use_figma` MCP tool reachable (figma desktop bridge) | all drawing happens through it |
| a `sessionId` + `fileKey` | the bridge is stateful per session |
| a host **frame or section** node id | the diagram is built inside it, never at page root |
| the file's text styles | node titles use `Label/Label Medium 2`, codes `Label/Label Bold 2`, heading `Title text/Title 3 - Bold 18px` (override in style json) |

If text styles do not exist in the target file, pass a style json that maps to
ones that do — otherwise the script reports `missing text style` and falls back
to Inter.

## Quick start

```bash
cd <skill>/scripts

# 1. always dry-run first: validates parsing + geometry, writes nothing
python3 mermaid2figma.py flow.mmd --dry-run

# 2. render into a section/frame
python3 mermaid2figma.py flow.mmd \
  --file-key <FILE_KEY> --session <SESSION_ID> --section <NODE_ID> \
  --name "FLOW 1 — Login" --x 5400 --y 130 --replace --screenshot 0.6
```

`--replace` deletes a previously built board **with the same `--name`** before
drawing: re-running is idempotent. Omit `--x/--y` to auto-place to the right of
the host's existing children.

Useful flags: `--dir LR|TB` (override Mermaid direction), `--style style.json`,
`--out-js` (dump the generated plugin JS for review), `--screenshot 0.5`
(returns a signed PNG url you can `curl`).

## Supported Mermaid subset

See [references/flowchart.md](./references/flowchart.md) for the full grammar,
label conventions and layout knobs. Short version:

```mermaid
flowchart LR
  a["CODE|Title line"] --> b{"Decision?"}
  b -->|Yes| c(["terminal"])
  b -->|No| d
  subgraph grp [Group title]
    d --> e[(store)]
  end
```

* `flowchart` / `graph` with `LR RL TB TD BT`
* `stateDiagram-v2` (`A --> B : event` becomes a labelled edge)
* shapes: `[rect]` `(round)` `([stadium])` `[[subroutine]]` `[(cylinder)]` `{decision}` `((circle))`
* edges: `-->` `---` `-.->` `==>` `--x` `--o`, labels `|text|` or `-- text -->`, fan-out `A & B --> C`
* `subgraph … end` → dashed group frame
* `"CODE|Title"` label convention → small navy code line + title line

Ignored with a warning: `classDef`, `class`, `style`, `linkStyle`, `click`,
`direction`, `init/config`. Styling is the design system's job here, not Mermaid's.

## What you get in the file

```
board frame (named --name, radius 16, on-DS background)
├── heading text (Title 3)
├── group frames (dashed, behind nodes)
├── N:<id> node frames  — auto-layout, FIXED size, 1-2 text layers
├── edge vectors         — orthogonal polylines, local-space path + x/y
├── arrow vectors        — 11px triangles rotated by entry side
└── edge labels          — plain text nodes near the longest segment
```

Layout rules: rank = BFS depth (cycle-safe), one column per rank, nodes centred
per column, forward edges elbow at the mid-gap, back edges run in lanes under the
board (board grows to contain them). Nothing uses absolute x/y inside nodes, so
renaming a label and hitting "hug contents" still works.

## Quality bar before you report back

1. `--dry-run` shows `nodes/edges/backEdges` that match the Mermaid you wrote.
2. Real run prints `verify:` with `edges == arrows == <edge count in mermaid>`
   and `textOverflow: 0`.
3. Look at the screenshot. Reject if: arrows point into the wrong side, an edge
   crosses a node body, two labels overlap, or a label sits far from its line.
4. Only then summarise to the user with the flows written out as arrows
   (`A ──action──▶ B`, `◆condition` → Yes/No), because a diagram alone is not
   reviewable in a chat transcript.

## Known limits (v1)

* Routing is naive: forward elbows + back lanes. Dense graphs (>25 edges) need
  hand-tuned `--dir` or splitting into several diagrams.
* No `classDef` colours; use `style.json` for diagram-wide colours only.
* Sequence / ERD render as a flowchart of boxes + labelled edges (serviceable,
  not yet proper lifelines / entity tables). Do not promise Figma-native
  sequence lifelines from this skill.
* Board is `clipsContent = true`; content outside the computed size is cut, so
  if you see missing pieces the layout size is wrong — report it, do not patch
  the file by hand.

## Failure modes and fixes

See [references/troubleshooting.md](./references/troubleshooting.md). The three
that bite most often:

| Symptom | Cause | Fix |
|---|---|---|
| all edges pile up at the board origin | vector path set with absolute coords | already handled — path is rebased to local space and `v.x/v.y` set to bbox min |
| `Cannot write to node with unloaded font "Hero New Bold"` | heavy custom font not installed on this machine | set `characters` **before** `textStyleId` (the script does this); never mutate text after styling |
| `Too big: expected string to have <=50000 characters` | MCP payload cap | edges are chunked automatically (18 per call); huge diagrams still need splitting |

## v1.1 — hardenings found while drawing the CGSI passkey flows

* **Ranking is cycle-safe longest-path** (DFS marks back edges, DAG relaxed). BFS
  layering used to pull a shared sink (e.g. `Home`) to rank 2 and turn every
  arrow into a long back lane — that is what made the first render look like a
  spider web.
* **Column gap adapts to label width**: `gapX = max(gapX, longestLabel*6.4 + 26)`,
  so `|label|` text fits *between* columns instead of on top of a node.
* **Labels never overlap**: candidate positions per edge segment are filtered
  against node rects *and* already-placed labels, with a fallback ladder
  (right of source → above source → above target → right of target).
  Requires `DATA.nodes` in the **edge-chunk payload** — mermaid2figma now sends it.
* **Barycentre ordering** inside each rank, so children sit near their parents.

## Flow kit mode (files that ship their own flow components)

If the target file has a flow kit — a `Màn hình` component set (screen / start / end),
a diamond master and green/red connector masters — **use it instead of drawing boxes**:
clone the masters, override the text, attach connectors by node id.
Full inventory, colours, fonts, magnet rules and the two runtime traps
(`createConnector` / `createShapeWithText` are missing → clone a master;
`SHAPE_WITH_TEXT` text lives on `.text`, not `.children`) are in
[references/figma-flow-kit.md](./references/figma-flow-kit.md).
Reference implementation: `scripts/figma_flow_kit.py`.

## New project without a kit (bootstrap first)

Order is **audit → build kit → draw flows**. Never draw flows out of plain rects if the
file can own a component set.

```bash
# 1. create the components (screen set, condition diamond, connector masters)
python3 scripts/kit_bootstrap.py --file-key <KEY> --session <SID> --host <SECTION_ID> --out kit.json
# 2. draw, pointing at that kit
python3 scripts/figma_flow_kit.py 1 4200 130 --kit kit.json
```

Exact component specs (fills, radii, fonts, sizes), the `kit.json` format and the three
runtime limits (`createShapeWithText` / `createConnector` missing → diamond as a
component, connectors cloned from an existing one; `connector.clone()` drops the label
chip fill) are in [references/flow-kit-spec.md](./references/flow-kit-spec.md).
### Defining your own flows

`--flows file.json` replaces the built-in passkey data with your own:

```json
{ "T1": { "name": "FLOW 1 · ...", "nodes": [["id","screen","Title","Description"], ["d1","decision","Question?",""]],
          "edges": [["from","to","label","a|y|n"]],
          "pos":   {"id": [col, row]} } }
```

`kind` = `screen | start | end | decision`; edge `kind` = `a` action, `y` YES, `n` NO.
See [scripts/flows.example.json](./scripts/flows.example.json) for a full worked example
(trading order placement + amend/cancel, 2 boards, 36 nodes).

## Using a kit that already exists (user's own components)

Point the builder at their masters instead of bootstrapping:

```json
{ "set": "...", "diamond": "...", "green": "...", "red": "...", "host": "<section for the boards>" }
```
```bash
python3 scripts/figma_flow_kit.py T1 40 40 --kit their_kit.json --flows my_flows.json
```

Hard rules learned the hard way (details in [references/troubleshooting.md](./references/troubleshooting.md)):

- **Load every font before writing text into a `SHAPE_WITH_TEXT` diamond**, otherwise Figma
  caches a truncated layout and the label shows as `Điề…`.
- Force `HUG` on instances after changing their text, or pills/cards keep the old width and
  the label spills out.
- Force connector caps (`CIRCLE_FILLED → ARROW_EQUILATERAL`); a kit's green master is
  sometimes drawn right‑to‑left.
- Per‑edge magnet override: 5th element of an edge, e.g. `"R:B"` (leave right, enter bottom).
